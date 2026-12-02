import { Router } from 'express'
import { ModuleController } from './modules.controller.js'
import {createModuleSchema,courseModuleIdSchema,listModulesSchema,updateModuleSchema,moduleResourceIdSchema,
} from './modules.schema.js'
import { authorize, authenticate } from '../../middlewares/authenticate.js'
import { validateBody, validateParams, validateQuery } from '../../middlewares/validate.js'
import { asyncHandler } from '../../shared/async-handler.js'

const router = Router()

router.post(
  '/courses/:id/modules',
  authenticate,
  authorize('admin', 'teacher'),
  validateParams(courseModuleIdSchema),
  validateBody(createModuleSchema),
  asyncHandler(ModuleController.create),
)

router.get(
   '/courses/:id/modules',
  authenticate,
  validateParams(courseModuleIdSchema),
  validateQuery(listModulesSchema),
  asyncHandler(ModuleController.index),
)

router.patch(
  '/courses/:id/modules/:moduleId',
  authenticate,
  authorize('admin', 'teacher'),
  validateParams(moduleResourceIdSchema),
  validateBody(updateModuleSchema),
  asyncHandler(ModuleController.update),
)

router.delete(
  '/courses/:id/modules/:moduleId',
  authenticate,
  authorize('admin', 'teacher'),
  validateParams(moduleResourceIdSchema),
  asyncHandler(ModuleController.remove),
)
export default router
