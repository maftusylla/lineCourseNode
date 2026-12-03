
import type { Request, Response } from 'express'
import { sendSuccess } from '../../shared/api-response.js'
import { LiveService } from './live.service.js'

const service = new LiveService()

export const LiveController = {
  async create(request: Request, response: Response) {
    const result = await service.createSession(
      request.auth!.userId,
      request.validated?.body as Parameters<LiveService['createSession']>[1],
    )

    return sendSuccess(response, result, 201)
  },

  async teacherSessions(request: Request, response: Response) {
    const result = await service.listTeacherSessions(
      request.auth!.userId,
    )

    return sendSuccess(response, result)
  },

  async courseSessions(request: Request, response: Response) {
    const params = request.validated?.params as { courseId: string }
    const result = await service.listCourseSessions(
      request.auth!.userId,
      params.courseId,
    )

    return sendSuccess(response, result)
  },

  async learnerCourseSessions(request: Request, response: Response) {
    const params = request.validated?.params as { courseId: string }
    const result = await service.listLearnerCourseSessions(
      request.auth!.userId,
      params.courseId,
    )

    return sendSuccess(response, result)
  },

  async show(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.getSessionForTeacher(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async start(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.startSession(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async update(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }
    const result = await service.updateSession(
      request.auth!.userId,
      params.sessionId,
      request.validated?.body as Parameters<LiveService['updateSession']>[2],
    )

    return sendSuccess(response, result)
  },

  async cancel(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }
    const result = await service.cancelSession(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async regenerateGuestLink(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }
    const result = await service.regenerateGuestLink(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async revokeGuestLink(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }
    const result = await service.revokeGuestLink(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async join(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.joinSession(
      request.auth!.userId,
      request.auth!.role,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async end(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.endSession(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async publicGuestJoin(request: Request, response: Response) {
    const params = request.validated?.params as { token: string }
    const input = request.validated?.body as {
      name: string
      email: string
    }

    const result = await service.joinPublicGuest(
      params.token,
      input,
    )

    return sendSuccess(response, result)
  },

  async requestGuestAccess(request: Request, response: Response) {
    const params = request.validated?.params as { token: string }
    const input = request.validated?.body as {
      name: string
      email: string
    }

    const result = await service.requestGuestAccess(
      params.token,
      input,
    )

    return sendSuccess(response, result, 201)
  },

  async guestRequestStatus(request: Request, response: Response) {
    const input = request.validated?.body as {
      requestToken: string
    }

    const result = await service.getGuestRequestStatus(
      input.requestToken,
    )

    return sendSuccess(response, result)
  },

  async guests(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.listGuests(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async acceptGuest(request: Request, response: Response) {
    const params = request.validated?.params as { guestId: string }

    const result = await service.acceptGuest(
      request.auth!.userId,
      params.guestId,
    )

    return sendSuccess(response, result)
  },

  async rejectGuest(request: Request, response: Response) {
    const params = request.validated?.params as { guestId: string }

    const result = await service.rejectGuest(
      request.auth!.userId,
      params.guestId,
    )

    return sendSuccess(response, result)
  },

  async participants(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.getParticipants(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async attendance(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }

    const result = await service.getAttendance(
      request.auth!.userId,
      params.sessionId,
    )

    return sendSuccess(response, result)
  },

  async removeParticipant(request: Request, response: Response) {
    const params = request.validated?.params as { sessionId: string }
    const input = request.validated?.body as { identity: string }
    const result = await service.removeParticipant(
      request.auth!.userId,
      params.sessionId,
      input.identity,
    )

    return sendSuccess(response, result)
  },
}
