import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initializeModels } from '../../database/models.js'
import { env } from '../../config/env.js'
import { Course } from '../courses/courses.model.js'
import { Enrollment } from '../enrollment/enrollment.model.js'
import { LiveGuest } from './live-guest.model.js'
import { LiveRepository } from './live.repository.js'
import { LiveSession } from './live-session.model.js'
import { LiveService } from './live.service.js'
import { User } from '../users/user.model.js'
import { ServerError } from 'livekit-server-sdk'
import {
  createLiveKitToken,
  getLiveKitRoomService,
} from './livekit.service.js'

vi.mock('./livekit.service.js', () => ({
  createLiveKitToken: vi.fn(),
  getLiveKitRoomService: vi.fn(),
}))

initializeModels()

class TestLiveRepository extends LiveRepository {}

function createCourse(status: 'draft' | 'published' = 'published') {
  return Course.build({
    id: 'course-1',
    titre: 'Formation de démonstration',
    description: 'Description de test',
    userId: 'teacher-1',
    status,
    imageUrl: null,
  })
}

function createSession(status: 'scheduled' | 'live' | 'ended' = 'scheduled') {
  return LiveSession.build({
    id: 'session-1',
    courseId: 'course-1',
    teacherId: 'teacher-1',
    roomName: 'linecourse-test-room',
    titre: 'Session de test',
    description: null,
    scheduledStartAt: null,
    scheduledEndAt: null,
    maxParticipants: 50,
    guestAccess: 'waiting',
    guestTokenHash: null,
    status,
    startedAt: null,
    endedAt: null,
  })
}

describe('LiveService', () => {
  let repository: TestLiveRepository
  let service: LiveService
  const originalLiveKitUrl = env.LIVEKIT_URL

  beforeEach(() => {
    repository = new TestLiveRepository()
    service = new LiveService(repository)
    env.LIVEKIT_URL = originalLiveKitUrl
    vi.clearAllMocks()
  })

  it('refuse la création si la formation est introuvable', async () => {
    vi.spyOn(repository, 'findCourseById').mockResolvedValue(null)

    await expect(
      service.createSession('teacher-1', {
        courseId: 'course-1',
        titre: 'Session',
      }),
    ).rejects.toMatchObject({ status: 404 })
  })

  it('refuse la création pour un autre enseignant ou une formation non publiée', async () => {
    vi.spyOn(repository, 'findCourseById').mockResolvedValue(createCourse())

    await expect(
      service.createSession('teacher-2', {
        courseId: 'course-1',
        titre: 'Session',
      }),
    ).rejects.toMatchObject({ status: 403 })

    vi.spyOn(repository, 'findCourseById').mockResolvedValue(createCourse('draft'))

    await expect(
      service.createSession('teacher-1', {
        courseId: 'course-1',
        titre: 'Session',
      }),
    ).rejects.toMatchObject({ status: 400 })
  })

  it('crée un live avec des valeurs par défaut sans exposer le hash invité', async () => {
    vi.spyOn(repository, 'findCourseById').mockResolvedValue(createCourse())
    vi.spyOn(repository, 'findActiveSessionByCourse').mockResolvedValue(null)
    vi.spyOn(repository, 'createSession').mockImplementation(async (data) =>
      LiveSession.build({
        id: 'session-1',
        status: 'scheduled',
        startedAt: null,
        endedAt: null,
        ...data,
      }),
    )

    const result = await service.createSession('teacher-1', {
      courseId: 'course-1',
      titre: 'Session ouverte',
      guestAccess: 'open',
    })

    expect(result.session).not.toHaveProperty('guestTokenHash')
    expect(result.guestLinkToken).toMatch(/^[a-f0-9]{64}$/)
  })

  it('permet au professeur de programmer un live sans formation associée', async () => {
    const findCourse = vi.spyOn(repository, 'findCourseById')
    vi.spyOn(repository, 'createSession').mockImplementation(async (data) =>
      LiveSession.build({
        id: 'session-standalone',
        status: 'scheduled',
        startedAt: null,
        endedAt: null,
        ...data,
      }),
    )

    const result = await service.createSession('teacher-1', {
      titre: 'Session depuis le tableau de bord',
      guestAccess: 'open',
    })

    expect(result.session).toMatchObject({ courseId: null })
    expect(result.guestLinkToken).toMatch(/^[a-f0-9]{64}$/)
    expect(findCourse).not.toHaveBeenCalled()
  })

  it('active par défaut le lien public pour un live indépendant', async () => {
    vi.spyOn(repository, 'createSession').mockImplementation(async (data) =>
      LiveSession.build({ id: 'session-standalone', status: 'scheduled', ...data }),
    )

    const result = await service.createSession('teacher-1', {
      titre: 'Session indépendante',
    })

    expect(result.session).toMatchObject({ courseId: null, guestAccess: 'open' })
    expect(result.guestLinkToken).toMatch(/^[a-f0-9]{64}$/)
  })

  it('refuse un live indépendant sans accès invité', async () => {
    await expect(
      service.createSession('teacher-1', {
        titre: 'Session indépendante',
        guestAccess: 'none',
      }),
    ).rejects.toMatchObject({ status: 400 })
  })

  it('refuse une date de fin antérieure ou égale au début', async () => {
    vi.spyOn(repository, 'findCourseById').mockResolvedValue(createCourse())

    await expect(
      service.createSession('teacher-1', {
        courseId: 'course-1',
        titre: 'Session',
        scheduledStartAt: new Date('2026-12-02T10:00:00Z'),
        scheduledEndAt: new Date('2026-12-02T10:00:00Z'),
      }),
    ).rejects.toMatchObject({ status: 400 })
  })

  it('valide la configuration LiveKit avant de créer la salle', async () => {
    const session = createSession()
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'findActiveSessionByCourse').mockResolvedValue(null)
    env.LIVEKIT_URL = undefined

    await expect(service.startSession('teacher-1', session.id)).rejects.toMatchObject({
      status: 400,
    })
    expect(createLiveKitToken).not.toHaveBeenCalled()
    expect(getLiveKitRoomService).not.toHaveBeenCalled()
  })

  it('démarre puis termine une session avec une room LiveKit', async () => {
    const session = createSession()
    const roomService = {
      createRoom: vi.fn().mockResolvedValue(undefined),
      deleteRoom: vi.fn().mockResolvedValue(undefined),
    }
    env.LIVEKIT_URL = 'wss://livekit.example.test'
    vi.mocked(createLiveKitToken).mockResolvedValue('livekit-token')
    vi.mocked(getLiveKitRoomService).mockReturnValue(roomService as never)
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'findActiveSessionByCourse').mockResolvedValue(null)
    vi.spyOn(repository, 'updateSession').mockImplementation(async (_session, data) => {
      session.set(data)
      return session
    })
    const closePresences = vi.spyOn(repository, 'closeOpenPresences')
      .mockResolvedValue([1] as never)

    await expect(
      service.startSession('teacher-1', session.id),
    ).resolves.toMatchObject({ token: 'livekit-token' })
    expect(roomService.createRoom).toHaveBeenCalledWith(expect.objectContaining({
      name: session.roomName,
    }))

    await expect(
      service.endSession('teacher-1', session.id),
    ).resolves.toMatchObject({ session: { status: 'ended' } })
    expect(roomService.deleteRoom).toHaveBeenCalledWith(session.roomName)
    expect(closePresences).toHaveBeenCalledWith(session.id, expect.any(Date))

    await expect(
      service.endSession('teacher-1', session.id),
    ).resolves.toMatchObject({ message: 'Le live a déjà été terminé.' })
    expect(roomService.deleteRoom).toHaveBeenCalledTimes(1)
  })

  it('termine le live si la room a déjà été supprimée dans LiveKit', async () => {
    const session = createSession('live')
    const roomService = {
      deleteRoom: vi.fn().mockRejectedValue(
        new ServerError('not_found', 'Room does not exist', 404, 'not_found'),
      ),
    }
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'updateSession').mockImplementation(async (_session, data) => {
      session.set(data)
      return session
    })
    vi.spyOn(repository, 'closeOpenPresences').mockResolvedValue([1] as never)
    vi.mocked(getLiveKitRoomService).mockReturnValue(roomService as never)

    await expect(
      service.endSession('teacher-1', session.id),
    ).resolves.toMatchObject({ session: { status: 'ended' } })
    expect(repository.closeOpenPresences).toHaveBeenCalledWith(session.id, expect.any(Date))
  })

  it('ne marque pas le live terminé si LiveKit ne peut pas fermer la room', async () => {
    const session = createSession('live')
    const roomService = {
      deleteRoom: vi.fn().mockRejectedValue(new Error('LiveKit unreachable')),
    }
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    const updateSession = vi.spyOn(repository, 'updateSession')
    vi.mocked(getLiveKitRoomService).mockReturnValue(roomService as never)

    await expect(
      service.endSession('teacher-1', session.id),
    ).rejects.toMatchObject({
      status: 503,
      code: 'LIVEKIT_ROOM_CLOSE_FAILED',
    })
    expect(updateSession).not.toHaveBeenCalled()
  })

  it('récupère les participants LiveKit et répond explicitement si LiveKit échoue', async () => {
    const session = createSession('live')
    const participants = [{ identity: 'learner-1', name: 'Apprenant' }]
    const roomService = {
      listParticipants: vi.fn().mockResolvedValue(participants),
    }
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.mocked(getLiveKitRoomService).mockReturnValue(roomService as never)

    await expect(
      service.getParticipants('teacher-1', session.id),
    ).resolves.toEqual(participants)

    roomService.listParticipants.mockRejectedValue(new Error('LiveKit unreachable'))
    await expect(
      service.getParticipants('teacher-1', session.id),
    ).rejects.toMatchObject({
      status: 503,
      code: 'LIVEKIT_PARTICIPANTS_UNAVAILABLE',
    })
  })

  it('interdit au professeur non propriétaire de récupérer les participants', async () => {
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(createSession('live'))

    await expect(
      service.getParticipants('teacher-2', 'session-1'),
    ).rejects.toMatchObject({ status: 403 })
    expect(getLiveKitRoomService).not.toHaveBeenCalled()
  })

  it('interdit au professeur non propriétaire de terminer ou modifier le lien invité', async () => {
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(createSession('live'))

    await expect(
      service.endSession('teacher-2', 'session-1'),
    ).rejects.toMatchObject({ status: 403 })
    await expect(
      service.regenerateGuestLink('teacher-2', 'session-1'),
    ).rejects.toMatchObject({ status: 403 })
    expect(getLiveKitRoomService).not.toHaveBeenCalled()
  })

  it('accepte puis refuse uniquement une demande en attente du live du professeur', async () => {
    const session = createSession('live')
    const guest = LiveGuest.build({
      id: 'guest-1',
      liveSessionId: session.id,
      name: 'Invité test',
      email: 'invite@example.test',
      status: 'pending',
      requestTokenHash: 'hash',
    })
    vi.spyOn(repository, 'findGuestById').mockResolvedValue(guest)
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'updateGuest').mockImplementation(async (_guest, data) => {
      guest.set(data)
      return guest
    })

    await expect(service.acceptGuest('teacher-1', guest.id)).resolves.toMatchObject({
      status: 'accepted',
    })

    guest.set({ status: 'pending' })
    await expect(service.rejectGuest('teacher-1', guest.id)).resolves.toMatchObject({
      status: 'rejected',
    })
  })

  it('liste les sessions d’une formation uniquement pour son professeur', async () => {
    vi.spyOn(repository, 'findCourseById').mockResolvedValue(createCourse())
    const findSessions = vi.spyOn(repository, 'findSessionsByCourse')
      .mockResolvedValue([])

    await expect(
      service.listCourseSessions('teacher-1', 'course-1'),
    ).resolves.toEqual([])
    expect(findSessions).toHaveBeenCalledWith('course-1')

    await expect(
      service.listCourseSessions('teacher-2', 'course-1'),
    ).rejects.toMatchObject({ status: 403 })
  })

  it('ne liste les lives apprenant que si son inscription est vérifiée', async () => {
    vi.spyOn(repository, 'findEnrollment').mockResolvedValue(Enrollment.build({
      id: 'enrollment-1',
      userId: 'learner-1',
      courseId: 'course-1',
    }))
    const findSessions = vi.spyOn(repository, 'findLearnerSessionsByCourse')
      .mockResolvedValue([])

    await expect(
      service.listLearnerCourseSessions('learner-1', 'course-1'),
    ).resolves.toEqual([])
    expect(findSessions).toHaveBeenCalledWith('course-1')

    vi.spyOn(repository, 'findEnrollment').mockResolvedValue(null)
    await expect(
      service.listLearnerCourseSessions('learner-2', 'course-1'),
    ).rejects.toMatchObject({ status: 403 })
    expect(findSessions).toHaveBeenCalledTimes(1)
  })

  it('délivre le jeton LiveKit serveur à un apprenant inscrit', async () => {
    const session = createSession('live')
    env.LIVEKIT_URL = 'wss://livekit.example.test'
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'findEnrollment').mockResolvedValue(Enrollment.build({
      id: 'enrollment-1',
      userId: 'learner-1',
      courseId: 'course-1',
    }))
    vi.spyOn(repository, 'findUserById').mockResolvedValue(User.build({
      id: 'learner-1',
      name: 'Apprenant test',
      email: 'learner@example.test',
      passwordHash: 'test-hash',
      isActive: true,
    }))
    vi.mocked(createLiveKitToken).mockResolvedValue('livekit-learner-token')

    await expect(
      service.joinSession('learner-1', 'learner', session.id),
    ).resolves.toMatchObject({
      token: 'livekit-learner-token',
      serverUrl: 'wss://livekit.example.test',
      session: { id: session.id, status: 'live' },
    })
    expect(createLiveKitToken).toHaveBeenCalledWith(expect.objectContaining({
      identity: 'learner-learner-1',
      name: 'Apprenant test',
      roomName: session.roomName,
    }))
  })

  it('refuse le jeton LiveKit à un apprenant non inscrit', async () => {
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(createSession('live'))
    vi.spyOn(repository, 'findEnrollment').mockResolvedValue(null)

    await expect(
      service.joinSession('learner-2', 'learner', 'session-1'),
    ).rejects.toMatchObject({ status: 403 })
    expect(createLiveKitToken).not.toHaveBeenCalled()
  })

  it('modifie et régénère le lien d’un live programmé', async () => {
    const session = createSession()
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'updateSession').mockImplementation(async (_session, data) => {
      session.set(data)
      return session
    })

    const updated = await service.updateSession('teacher-1', session.id, {
      titre: 'Session mise à jour',
      guestAccess: 'open',
    })

    expect(updated.session).toMatchObject({ titre: 'Session mise à jour' })
    expect(updated.guestLinkToken).toMatch(/^[a-f0-9]{64}$/)

    const regenerated = await service.regenerateGuestLink(
      'teacher-1',
      session.id,
    )
    expect(regenerated.guestLinkToken).toMatch(/^[a-f0-9]{64}$/)
  })

  it('annule un live programmé et révoque son accès invité', async () => {
    const session = createSession()
    vi.spyOn(repository, 'findSessionById').mockResolvedValue(session)
    vi.spyOn(repository, 'updateSession').mockImplementation(async (_session, data) => {
      session.set(data)
      return session
    })

    const result = await service.cancelSession('teacher-1', session.id)

    expect(result.session).toMatchObject({
      status: 'cancelled',
      guestAccess: 'none',
    })
  })
})
