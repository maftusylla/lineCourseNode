
import { z } from 'zod'

export const createLessonSchema = z.object({
  titre: z
    .string()
    .min(1, 'Le titre de la leçon est obligatoire.')
    .max(120, 'Le titre ne doit pas dépasser 120 caractères.'),

  contenu: z
    .string()
    .min(1, 'Le contenu de la leçon est obligatoire.'),
})

export const updateLessonSchema = createLessonSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'Au moins un champ doit être modifié.' },
)

export const listLessonsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  per_page: z.coerce.number().int().min(1).max(100).default(10),
})

export const moduleIdSchema = z.object({
  moduleId: z.uuid({ error: 'Identifiant du module invalide.' }),
})

export const lessonResourceIdSchema = z.object({
  moduleId: z.uuid({ error: 'Identifiant du module invalide.' }),
  lessonId: z.uuid({ error: 'Identifiant de la leçon invalide.' }),
})
