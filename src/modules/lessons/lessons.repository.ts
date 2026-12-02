
import { Lesson } from './lessons.model.js'
import { LessonProgress } from '../enrollment/lesson-progress.model.js'
import { sequelize } from '../../database/sequelize.js'

export interface CreateLessonRecord {
  titre: string
  contenu: string
  moduleId: string
}

export interface UpdateLessonRecord {
  titre?: string
  contenu?: string
}

export interface ListLessonsInput {
  moduleId: string
  page: number
  perPage: number
}

export interface ILessonRepository {
  createLesson(data: CreateLessonRecord): Promise<Lesson>
  findById(id: string): Promise<Lesson | null>
  list(input: ListLessonsInput): Promise<{ rows: Lesson[]; count: number }>
  update(lesson: Lesson, data: UpdateLessonRecord): Promise<Lesson>
  remove(lesson: Lesson): Promise<void>
}

export class LessonRepository implements ILessonRepository {
  createLesson(data: CreateLessonRecord): Promise<Lesson> {
    return Lesson.create(data)
  }

  findById(id: string): Promise<Lesson | null> {
    return Lesson.findByPk(id)
  }

  update(lesson: Lesson, data: UpdateLessonRecord): Promise<Lesson> {
    return lesson.update(data)
  }

  async remove(lesson: Lesson): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      await LessonProgress.destroy({ where: { lessonId: lesson.id }, transaction })
      await lesson.destroy({ transaction })
    })
  }

  list(input: ListLessonsInput): Promise<{ rows: Lesson[]; count: number }> {
    return Lesson.findAndCountAll({
      where: { moduleId: input.moduleId },
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order: [['createdAt', 'DESC']],
    })
  }
}
