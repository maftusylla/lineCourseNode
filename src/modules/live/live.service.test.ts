import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initializeModels } from '../../database/models.js'
import { env } from '../../config/env.js'
import { Course } from '../courses/courses.model.js'
import { LiveGuest } from './live-guest.model.js'
import { LiveRepository } from './live.repository.js'
import { LiveSession } from './live-session.model.js'
import { LiveService } from './live.service.js'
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
})
