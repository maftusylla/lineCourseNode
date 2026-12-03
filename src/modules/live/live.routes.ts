
import { Router } from 'express'
import {
  authenticate,
  authorize,
} from '../../middlewares/authenticate.js'
import {
  validateBody,
  validateParams,
} from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'
import { LiveController } from './live.controller.js'
import {
  createLiveSchema,
  liveSessionIdSchema,
  guestTokenSchema,
  guestIdSchema,
  guestIdentitySchema,
  guestRequestStatusSchema,
  updateLiveSchema,
  courseIdSchema,
  participantIdentitySchema,
} from './live.schema.js'

export const liveRouter = Router()

liveRouter.post(
  '/guest/:token/join',
  validateParams(guestTokenSchema),
  validateBody(guestIdentitySchema),
  asyncHandler(LiveController.publicGuestJoin),
)

liveRouter.post(
  '/guest/:token/request',
  validateParams(guestTokenSchema),
  validateBody(guestIdentitySchema),
  asyncHandler(LiveController.requestGuestAccess),
)

liveRouter.post(
  '/guest/request/status',
  validateBody(guestRequestStatusSchema),
  asyncHandler(LiveController.guestRequestStatus),
)

liveRouter.use(authenticate)

liveRouter.post(
  '/',
  authorize('teacher'),
  validateBody(createLiveSchema),
  asyncHandler(LiveController.create),
)

liveRouter.get(
  '/teacher',
  authorize('teacher'),
  asyncHandler(LiveController.teacherSessions),
)

liveRouter.get(
  '/courses/:courseId',
  authorize('teacher'),
  validateParams(courseIdSchema),
  asyncHandler(LiveController.courseSessions),
)

liveRouter.get(
  '/courses/:courseId/learner',
  authorize('learner'),
  validateParams(courseIdSchema),
  asyncHandler(LiveController.learnerCourseSessions),
)

liveRouter.get(
  '/:sessionId',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.show),
)

liveRouter.post(
  '/:sessionId/start',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.start),
)

liveRouter.patch(
  '/:sessionId',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  validateBody(updateLiveSchema),
  asyncHandler(LiveController.update),
)

liveRouter.post(
  '/:sessionId/cancel',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.cancel),
)

liveRouter.post(
  '/:sessionId/guest-link/regenerate',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.regenerateGuestLink),
)

liveRouter.post(
  '/:sessionId/guest-link/revoke',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.revokeGuestLink),
)

liveRouter.post(
  '/:sessionId/join',
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.join),
)

liveRouter.post(
  '/:sessionId/end',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.end),
)

liveRouter.get(
  '/:sessionId/guests',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.guests),
)

liveRouter.get(
  '/:sessionId/participants',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.participants),
)

liveRouter.get(
  '/:sessionId/attendance',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  asyncHandler(LiveController.attendance),
)

liveRouter.delete(
  '/:sessionId/participants',
  authorize('teacher'),
  validateParams(liveSessionIdSchema),
  validateBody(participantIdentitySchema),
  asyncHandler(LiveController.removeParticipant),
)

liveRouter.post(
  '/guests/:guestId/accept',
  authorize('teacher'),
  validateParams(guestIdSchema),
  asyncHandler(LiveController.acceptGuest),
)

liveRouter.post(
  '/guests/:guestId/reject',
  authorize('teacher'),
  validateParams(guestIdSchema),
  asyncHandler(LiveController.rejectGuest),
)
