
import { randomUUID } from 'node:crypto'
import { ServerError } from 'livekit-server-sdk'
import { env } from '../../config/env.js'
import { logger } from '../../config/logger.js'
import {
  AppError,
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors.js'
import type { UserRole } from '../users/user.model.js'
import { LiveRepository } from './live.repository.js'
import { generateLiveToken, hashLiveToken } from './live-token.utils.js'
import {
  createLiveKitToken,
  getLiveKitRoomService,
} from './livekit.service.js'

interface CreateLiveInput {
  courseId?: string
  titre: string
  description?: string | null
  scheduledStartAt?: Date | null
  scheduledEndAt?: Date | null
  maxParticipants?: number
  guestAccess?: 'none' | 'open' | 'waiting'
}

type UpdateLiveInput = Partial<Omit<CreateLiveInput, 'courseId'>>

interface GuestIdentityInput {
  name: string
  email: string
}

function safeSession(session: { toJSON(): Record<string, unknown> }) {
  const data = session.toJSON()
  delete data.guestTokenHash
  return data
}

export class LiveService {
  constructor(
    private readonly repository = new LiveRepository(),
  ) {}

  private getServerUrl(): string {
    if (!env.LIVEKIT_URL) {
      throw new BadRequestError(
        'L’adresse du serveur LiveKit est manquante.',
      )
    }

    return env.LIVEKIT_URL
  }

  private async getSession(sessionId: string) {
    const session = await this.repository.findSessionById(sessionId)

    if (!session) {
      throw new NotFoundError('Live introuvable.')
    }

    return session
  }

  private async assertTeacherOwner(teacherId: string, sessionId: string) {
    const session = await this.getSession(sessionId)

    if (session.teacherId !== teacherId) {
      throw new ForbiddenError(
        'Vous ne pouvez pas gérer le live d’un autre professeur.',
      )
    }

    return session
  }

  private async assertGuestSession(token: string) {
    const session = await this.repository.findSessionByGuestTokenHash(
      hashLiveToken(token),
    )

    if (!session) {
      throw new NotFoundError('Lien de visioconférence invalide.')
    }

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est pas en cours.')
    }

    return session
  }

  async createSession(teacherId: string, input: CreateLiveInput) {
    const course = input.courseId
      ? await this.repository.findCourseById(input.courseId)
      : null

    if (input.courseId && !course) {
      throw new NotFoundError('Formation introuvable.')
    }

    if (course && course.userId !== teacherId) {
      throw new ForbiddenError(
        'Vous ne pouvez créer un live que pour votre propre formation.',
      )
    }

    if (course && course.status !== 'published') {
      throw new BadRequestError(
        'La formation doit être publiée pour créer un live.',
      )
    }

    if (!input.courseId && input.guestAccess === 'none') {
      throw new BadRequestError(
        'Un live indépendant doit utiliser un accès public ouvert ou avec salle d’attente.',
      )
    }

    if (
      input.scheduledStartAt &&
      input.scheduledEndAt &&
      input.scheduledEndAt <= input.scheduledStartAt
    ) {
      throw new BadRequestError(
        'La fin du live doit être postérieure à son début.',
      )
    }

    const activeSession = input.courseId
      ? await this.repository.findActiveSessionByCourse(input.courseId)
      : null

    if (activeSession) {
      throw new ConflictError(
        'Cette formation possède déjà un live en cours.',
      )
    }

    // Un live sans formation n'a pas de membres inscrits : il doit donc
    // toujours être accessible via un lien public.
    const guestAccess = input.guestAccess ?? (input.courseId ? 'none' : 'open')
    const guestLinkToken =
      guestAccess === 'none' ? null : generateLiveToken()

    const session = await this.repository.createSession({
      courseId: input.courseId ?? null,
      teacherId,
      roomName: `linecourse-${randomUUID()}`,
      titre: input.titre,
      description: input.description ?? null,
      scheduledStartAt: input.scheduledStartAt ?? null,
      scheduledEndAt: input.scheduledEndAt ?? null,
      maxParticipants: input.maxParticipants ?? 50,
      guestAccess,
      guestTokenHash: guestLinkToken
        ? hashLiveToken(guestLinkToken)
        : null,
    })

    return {
      session: safeSession(session),
      guestLinkToken,
    }
  }

  async listTeacherSessions(teacherId: string) {
    return this.repository.findSessionsByTeacher(teacherId)
  }

  async listCourseSessions(teacherId: string, courseId: string) {
    const course = await this.repository.findCourseById(courseId)

    if (!course) {
      throw new NotFoundError('Formation introuvable.')
    }

    if (course.userId !== teacherId) {
      throw new ForbiddenError(
        'Vous ne pouvez consulter que les lives de vos formations.',
      )
    }

    return this.repository.findSessionsByCourse(courseId)
  }

  async listLearnerCourseSessions(userId: string, courseId: string) {
    const enrollment = await this.repository.findEnrollment(userId, courseId)

    if (!enrollment) {
      throw new ForbiddenError(
        'Vous devez être inscrit à cette formation pour consulter ses lives.',
      )
    }

    return this.repository.findLearnerSessionsByCourse(courseId)
  }

  async getSessionForTeacher(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)
    return safeSession(session)
  }

  async startSession(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status !== 'scheduled') {
      throw new ConflictError(
        'Ce live ne peut pas être démarré dans son état actuel.',
      )
    }

    const activeSession = session.courseId
      ? await this.repository.findActiveSessionByCourse(session.courseId)
      : null

    if (activeSession) {
      throw new ConflictError(
        'Un live est déjà en cours pour cette formation.',
      )
    }

    const serverUrl = this.getServerUrl()

    const token = await createLiveKitToken({
      identity: `teacher-${teacherId}`,
      name: session.teacher?.name ?? 'Professeur',
      roomName: session.roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    })

    const roomService = getLiveKitRoomService()

    await roomService.createRoom({
      name: session.roomName,
      emptyTimeout: 300,
      maxParticipants: session.maxParticipants,
    })

    try {
      await this.repository.updateSession(session, {
        status: 'live',
        startedAt: new Date(),
      })

      return {
        session: safeSession(session),
        token,
        serverUrl,
      }
    } catch (error) {
      await roomService.deleteRoom(session.roomName).catch(() => undefined)
      throw error
    }
  }

  async updateSession(
    teacherId: string,
    sessionId: string,
    input: UpdateLiveInput,
  ) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status !== 'scheduled') {
      throw new ConflictError(
        'Seul un live programmé peut être modifié.',
      )
    }

    const start = input.scheduledStartAt === undefined
      ? session.scheduledStartAt
      : input.scheduledStartAt
    const end = input.scheduledEndAt === undefined
      ? session.scheduledEndAt
      : input.scheduledEndAt

    if (start && end && end <= start) {
      throw new BadRequestError(
        'La fin du live doit être postérieure à son début.',
      )
    }

    let guestTokenHash: string | null | undefined
    let guestLinkToken: string | null = null

    if (input.guestAccess === 'none') {
      guestTokenHash = null
    } else if (
      input.guestAccess &&
      input.guestAccess !== session.guestAccess
    ) {
      guestLinkToken = generateLiveToken()
      guestTokenHash = hashLiveToken(guestLinkToken)
    }

    await this.repository.updateSession(session, {
      titre: input.titre ?? session.titre,
      description: input.description === undefined
        ? session.description
        : input.description,
      scheduledStartAt: start,
      scheduledEndAt: end,
      maxParticipants: input.maxParticipants ?? session.maxParticipants,
      guestAccess: input.guestAccess ?? session.guestAccess,
      ...(guestTokenHash !== undefined ? { guestTokenHash } : {}),
    })

    return {
      session: safeSession(session),
      guestLinkToken,
    }
  }

  async cancelSession(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status !== 'scheduled') {
      throw new ConflictError(
        'Seul un live programmé peut être annulé.',
      )
    }

    await this.repository.updateSession(session, {
      status: 'cancelled',
      guestAccess: 'none',
      guestTokenHash: null,
    })

    return {
      message: 'Le live a été annulé.',
      session: safeSession(session),
    }
  }

  async regenerateGuestLink(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status === 'ended' || session.status === 'cancelled') {
      throw new ConflictError('Ce live ne peut plus recevoir de lien invité.')
    }

    if (session.guestAccess === 'none') {
      throw new BadRequestError(
        'Activez un mode d’accès invité avant de générer un lien.',
      )
    }

    const guestLinkToken = generateLiveToken()
    await this.repository.updateSession(session, {
      guestTokenHash: hashLiveToken(guestLinkToken),
    })

    return { guestLinkToken }
  }

  async revokeGuestLink(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status === 'ended' || session.status === 'cancelled') {
      throw new ConflictError('Ce live ne peut plus être modifié.')
    }

    await this.repository.updateSession(session, {
      guestAccess: 'none',
      guestTokenHash: null,
    })

    return { message: 'Le lien invité a été révoqué.' }
  }
  async joinSession(
    userId: string,
    role: UserRole,
    sessionId: string,
  ) {
    const session = await this.getSession(sessionId)

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est pas en cours.')
    }

    if (role === 'teacher') {
      if (session.teacherId !== userId) {
        throw new ForbiddenError(
          'Vous ne pouvez pas rejoindre le live d’un autre professeur.',
        )
      }
    } else if (role === 'learner') {
      const enrollment = session.courseId
        ? await this.repository.findEnrollment(
          userId,
          session.courseId,
        )
        : null

      if (!enrollment) {
        throw new ForbiddenError(
          'Vous devez être inscrit à cette formation pour rejoindre ce live.',
        )
      }
    } else {
      throw new ForbiddenError(
        'Votre rôle ne permet pas de rejoindre ce live.',
      )
    }

    const user = await this.repository.findUserById(userId)

    if (!user || !user.isActive) {
      throw new NotFoundError('Utilisateur introuvable ou désactivé.')
    }

    const token = await createLiveKitToken({
      identity: role === 'teacher'
        ? `teacher-${userId}`
        : `learner-${userId}`,
      name: user.name,
      roomName: session.roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    })

    return {
      session: safeSession(session),
      token,
      serverUrl: this.getServerUrl(),
    }
  }

  // Mode public direct : aucune authentification ni salle d'attente.
  async joinPublicGuest(token: string, input: GuestIdentityInput) {
    const session = await this.assertGuestSession(token)

    if (session.guestAccess !== 'open') {
      throw new ForbiddenError(
        'Ce lien ne permet pas un accès direct.',
      )
    }

    const guest = await this.repository.createGuest({
      liveSessionId: session.id,
      name: input.name,
      email: input.email.toLowerCase(),
      requestTokenHash: null,
      status: 'accepted',
    })

    const liveKitToken = await createLiveKitToken({
      identity: `guest-${guest.id}`,
      name: guest.name,
      roomName: session.roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    })

    return {
      guest: {
        id: guest.id,
        name: guest.name,
        status: guest.status,
      },
      token: liveKitToken,
      serverUrl: this.getServerUrl(),
    }
  }

  // Mode public avec attente : crée une demande, sans donner de token LiveKit.
  async requestGuestAccess(token: string, input: GuestIdentityInput) {
    const session = await this.assertGuestSession(token)

    if (session.guestAccess !== 'waiting') {
      throw new ForbiddenError(
        'Ce lien ne fonctionne pas en mode salle d’attente.',
      )
    }

    const requestToken = generateLiveToken()

    const guest = await this.repository.createGuest({
      liveSessionId: session.id,
      name: input.name,
      email: input.email.toLowerCase(),
      requestTokenHash: hashLiveToken(requestToken),
      status: 'pending',
    })

    return {
      guestId: guest.id,
      requestToken,
      status: 'pending' as const,
      message: 'Votre demande a été transmise au professeur.',
    }
  }

  // L'invité vérifie sa demande avec le jeton reçu lors de la demande.
  async getGuestRequestStatus(requestToken: string) {
    const guest = await this.repository.findGuestByRequestTokenHash(
      hashLiveToken(requestToken),
    )

    if (!guest) {
      throw new NotFoundError('Demande d’accès introuvable.')
    }

    const session = await this.getSession(guest.liveSessionId)

    if (guest.status === 'rejected') {
      return { status: 'rejected' as const }
    }

    if (guest.status === 'pending') {
      return { status: 'pending' as const }
    }

    if (session.status !== 'live') {
      throw new ConflictError('Ce live est terminé.')
    }

    if (guest.status === 'accepted' || guest.status === 'joined') {
      const token = await createLiveKitToken({
        identity: `guest-${guest.id}`,
        name: guest.name,
        roomName: session.roomName,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
      })

      return {
        status: 'accepted' as const,
        token,
        serverUrl: this.getServerUrl(),
      }
    }

    return { status: guest.status }
  }

  async listGuests(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)
    return this.repository.findGuestsBySession(session.id)
  }

  async acceptGuest(teacherId: string, guestId: string) {
    const guest = await this.repository.findGuestById(guestId)

    if (!guest) {
      throw new NotFoundError('Invité introuvable.')
    }

    const session = await this.assertTeacherOwner(
      teacherId,
      guest.liveSessionId,
    )

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est plus en cours.')
    }

    if (session.guestAccess !== 'waiting') {
      throw new ForbiddenError(
        'Ce live ne possède pas de salle d’attente.',
      )
    }

    if (guest.status !== 'pending') {
      throw new ConflictError(
        'Cette demande a déjà été traitée.',
      )
    }

    await this.repository.updateGuest(guest, { status: 'accepted' })

    return {
      guestId: guest.id,
      status: 'accepted',
      message: 'L’invité a été accepté.',
    }
  }

  async rejectGuest(teacherId: string, guestId: string) {
    const guest = await this.repository.findGuestById(guestId)

    if (!guest) {
      throw new NotFoundError('Invité introuvable.')
    }

    const session = await this.assertTeacherOwner(
      teacherId,
      guest.liveSessionId,
    )

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est plus en cours.')
    }

    if (session.guestAccess !== 'waiting') {
      throw new ForbiddenError(
        'Ce live ne possède pas de salle d’attente.',
      )
    }

    if (guest.status !== 'pending') {
      throw new ConflictError(
        'Cette demande a déjà été traitée.',
      )
    }

    await this.repository.updateGuest(guest, { status: 'rejected' })

    return {
      guestId: guest.id,
      status: 'rejected',
      message: 'La demande a été refusée.',
    }
  }

  async getAttendance(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)
    return this.repository.findPresencesBySession(session.id)
  }

  async getParticipants(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est pas en cours.')
    }

    try {
      return await getLiveKitRoomService().listParticipants(session.roomName)
    } catch (error) {
      logger.warn(
        { error, sessionId: session.id, roomName: session.roomName },
        'Impossible de récupérer les participants LiveKit.',
      )

      if (error instanceof AppError) throw error

      throw new AppError(
        503,
        'LIVEKIT_PARTICIPANTS_UNAVAILABLE',
        'Les participants sont momentanément indisponibles. Réessayez dans quelques instants.',
      )
    }
  }

  async removeParticipant(
    teacherId: string,
    sessionId: string,
    identity: string,
  ) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est pas en cours.')
    }

    await getLiveKitRoomService().removeParticipant(
      session.roomName,
      identity,
    )

    return { message: 'Le participant a été déconnecté.' }
  }

  async endSession(teacherId: string, sessionId: string) {
    const session = await this.assertTeacherOwner(teacherId, sessionId)

    if (session.status === 'ended') {
      await this.repository.closeOpenPresences(session.id, new Date())
      return {
        message: 'Le live a déjà été terminé.',
        session: safeSession(session),
      }
    }

    if (session.status !== 'live') {
      throw new ConflictError('Ce live n’est pas en cours.')
    }

    try {
      await getLiveKitRoomService().deleteRoom(session.roomName)
    } catch (error) {
      if (!(error instanceof ServerError) || error.status !== 404) {
        logger.error(
          { error, sessionId: session.id, roomName: session.roomName },
          'Impossible de fermer la salle LiveKit.',
        )

        if (error instanceof AppError) throw error

        throw new AppError(
          503,
          'LIVEKIT_ROOM_CLOSE_FAILED',
          'Impossible de fermer la salle LiveKit pour le moment. Le live reste actif; réessayez.',
        )
      }
    }

    await this.repository.closeOpenPresences(session.id, new Date())

    await this.repository.updateSession(session, {
      status: 'ended',
      endedAt: new Date(),
    })

    return {
      message: 'Le live a été terminé.',
      session: safeSession(session),
    }
  }
}
