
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
