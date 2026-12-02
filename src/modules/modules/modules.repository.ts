
import { Module } from './modules.model.js'
import { Lesson } from '../lessons/lessons.model.js'
import { LessonProgress } from '../enrollment/lesson-progress.model.js'
import { sequelize } from '../../database/sequelize.js'
import { Op, type Transaction } from 'sequelize'

export interface CreateModuleRecord {
  titre: string
  description: string
  courseId: string
}

export interface UpdateModuleRecord {
  titre?: string
  description?: string
}

export interface ListModulesInput {
  courseId: string
  page: number
  perPage: number
}

export interface IModuleRepository {
  create(data: CreateModuleRecord): Promise<Module>
  findById(id: string): Promise<Module | null>
  list(input: ListModulesInput): Promise<{ rows: Module[]; count: number }>
  update(module: Module, data: UpdateModuleRecord): Promise<Module>
  deleteWithLessons(module: Module): Promise<void>
}

export class ModuleRepository implements IModuleRepository {
  create(data: CreateModuleRecord): Promise<Module> {
    return Module.create(data)
  }

  findById(id: string): Promise<Module | null> {
    return Module.findByPk(id)
  }

  update(module: Module, data: UpdateModuleRecord): Promise<Module> {
    return module.update(data)
  }

  async deleteWithLessons(module: Module): Promise<void> {
    await sequelize.transaction(async (transaction: Transaction) => {
      const lessons = await Lesson.findAll({ where: { moduleId: module.id }, transaction })
      if (lessons.length > 0) {
        await LessonProgress.destroy({
          where: { lessonId: { [Op.in]: lessons.map((lesson) => lesson.id) } },
          transaction,
        })
        await Lesson.destroy({ where: { moduleId: module.id }, transaction })
      }
      await module.destroy({ transaction })
    })
  }

  list(input: ListModulesInput): Promise<{ rows: Module[]; count: number }> {
    return Module.findAndCountAll({
      where: { courseId: input.courseId },
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    })
  }
}
