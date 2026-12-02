import { Router } from 'express'
import { LessonController } from './lessons.controller.js'
import {
  createLessonSchema,
  moduleIdSchema,
  listLessonsSchema,
  updateLessonSchema,
  lessonResourceIdSchema,
} from './lessons.schema.js'
import { authorize, authenticate } from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'

const router = Router()

router.post(
  '/courses/modules/:moduleId/lessons',
  authenticate,
  authorize('admin', 'teacher'),
  validateParams(moduleIdSchema),
  validateBody(createLessonSchema),
  asyncHandler(LessonController.create),
)

router.get(
  '/courses/modules/:moduleId/lessons',
  authenticate,
  validateParams(moduleIdSchema),
  validateQuery(listLessonsSchema),
  asyncHandler(LessonController.index),
)

router.patch(
  '/courses/modules/:moduleId/lessons/:lessonId',
  authenticate,
  authorize('admin', 'teacher'),
  validateParams(lessonResourceIdSchema),
  validateBody(updateLessonSchema),
  asyncHandler(LessonController.update),
)

router.delete(
  '/courses/modules/:moduleId/lessons/:lessonId',
  authenticate,
  authorize('admin', 'teacher'),
  validateParams(lessonResourceIdSchema),
  asyncHandler(LessonController.remove),
)

export default router
