
import type { UserRole } from '../users/user.model.js'
import { Course } from './courses.model.js'
import { Module } from '../modules/modules.model.js'
import { Lesson } from '../lessons/lessons.model.js'

import { Op, type Order, type WhereOptions } from 'sequelize'

export interface CreateCoursesRecord {
  titre: string
  description: string
  imageUrl?:string | null
  userId: string
}

export interface UpdateCourseRecord {
  titre?: string
  description?: string
  imageUrl?:string | null


}

export interface ListCoursesInput {
  page: number
  perPage: number
  role?: UserRole
  userId?: string
  search?: string
  sort?: 'newest' | 'oldest' | 'title_asc' | 'title_desc'
}

export interface ICourseRepository {
  findById(id: string): Promise<Course | null>
  findPublishability(courseId: string): Promise<{
    moduleCount: number
    lessonCount: number
    contentLessonCount: number
  }>
  create(data: CreateCoursesRecord): Promise<Course>
  update(course: Course, data: UpdateCourseRecord): Promise<Course>
  softDelete(course: Course): Promise<void>
  publish(course: Course): Promise<Course>
  list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number }>
  findPublishedById(id: string): Promise<Course | null>
}

export class CourseRepository implements ICourseRepository {
  findById(id: string): Promise<Course | null> {
    return Course.findByPk(id)
  }

  async findPublishability(courseId: string) {
    const [moduleCount, lessonCount, contentLessonCount] = await Promise.all([
      Module.count({ where: { courseId } }),
      Lesson.count({
        include: [{ model: Module, as: 'module', where: { courseId }, required: true }],
      }),
      Lesson.count({
        where: { contenu: { [Op.ne]: '' } },
        include: [{ model: Module, as: 'module', where: { courseId }, required: true }],
      }),
    ])

    return { moduleCount, lessonCount, contentLessonCount }
  }

  create(data: CreateCoursesRecord): Promise<Course> {
    return Course.create(data)
  }

  update(course: Course, data: UpdateCourseRecord): Promise<Course> {
    return course.update(data)
  }

  async softDelete(course: Course): Promise<void> {
    await course.destroy()
  }

  publish(course: Course): Promise<Course> {
    return course.update({ status: 'published' })
  }

  async list(input: ListCoursesInput): Promise<{ rows: Course[]; count: number }> {
    let where: WhereOptions = {status:'published'}

    if (input.role === 'admin') {
      where = {}
  }

    if (input.role === 'teacher') {
      where = {
        [Op.or]: [
          { status: 'published' },
          { userId: input.userId },
        ],
      }
    }

    const publicCatalogue = input.role === undefined || input.role === 'learner'
    const whereWithSearch: WhereOptions = input.search
      ? {
          [Op.and]: [
            where,
            {
              [Op.or]: [
                { titre: { [Op.like]: `%${input.search}%` } },
                { description: { [Op.like]: `%${input.search}%` } },
              ],
            },
          ],
        }
      : where
    const order: Order = input.sort === 'oldest'
      ? [['createdAt', 'ASC']]
      : input.sort === 'title_asc'
        ? [['titre', 'ASC']]
        : input.sort === 'title_desc'
          ? [['titre', 'DESC']]
          : [['createdAt', 'DESC']]

    return Course.findAndCountAll({
      where: whereWithSearch,
      limit: input.perPage,
      offset: (input.page - 1) * input.perPage,
      order,
      include: [
      {
        model: Module,
        as: 'modules',
        required: publicCatalogue,
        include: [
          {
            model: Lesson,
            as: 'lessons',
            required: publicCatalogue,
            ...(publicCatalogue ? { where: { contenu: { [Op.ne]: '' } } } : {}),
          },
        ],
      },
    ],
    distinct: true,
    })
  }
async findPublishedById(id: string): Promise<Course | null> {
  return Course.findOne({
    where: {
      id,
      status: 'published',
    },
    include: [
      {
        model: Module,
        as: 'modules',
        required: true,
        include: [
          {
            model: Lesson,
            as: 'lessons',
            required: true,
            where: { contenu: { [Op.ne]: '' } },
          },
        ],
      },
    ],
  })
}
}
