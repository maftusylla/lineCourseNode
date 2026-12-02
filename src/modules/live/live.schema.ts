
import { z } from 'zod'

export const createLiveSchema = z.object({
  courseId: z.uuid({ error: 'Identifiant de formation invalide.' }).optional(),

  titre: z.string()
    .trim()
    .min(3, { error: 'Le titre doit contenir au moins 3 caractères.' })
    .max(150, { error: 'Le titre ne peut pas dépasser 150 caractères.' }),

  description: z.string()
    .trim()
    .max(5000, { error: 'La description est trop longue.' })
    .nullable()
    .optional(),

  scheduledStartAt: z.coerce.date().nullable().optional(),
  scheduledEndAt: z.coerce.date().nullable().optional(),

  maxParticipants: z.number()
    .int()
    .min(2)
    .max(100)
    .optional(),

  guestAccess: z.enum(['none', 'open', 'waiting']).optional(),
}).superRefine((data, context) => {
  if (
    data.scheduledStartAt &&
    data.scheduledEndAt &&
    data.scheduledEndAt <= data.scheduledStartAt
  ) {
    context.addIssue({
      code: 'custom',
      path: ['scheduledEndAt'],
      message: 'La fin du live doit être postérieure à son début.',
    })
  }
})

export const updateLiveSchema = z.object({
  titre: z.string().trim().min(3).max(150).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  scheduledStartAt: z.coerce.date().nullable().optional(),
  scheduledEndAt: z.coerce.date().nullable().optional(),
  maxParticipants: z.number().int().min(2).max(100).optional(),
  guestAccess: z.enum(['none', 'open', 'waiting']).optional(),
}).superRefine((data, context) => {
  if (
    data.scheduledStartAt &&
    data.scheduledEndAt &&
    data.scheduledEndAt <= data.scheduledStartAt
  ) {
    context.addIssue({
      code: 'custom',
      path: ['scheduledEndAt'],
      message: 'La fin du live doit être postérieure à son début.',
    })
  }
})

export const liveSessionIdSchema = z.object({
  sessionId: z.uuid({ error: 'Identifiant du live invalide.' }),
})

export const courseIdSchema = z.object({
  courseId: z.uuid({ error: 'Identifiant de formation invalide.' }),
})

export const guestTokenSchema = z.object({
  token: z.string()
    .regex(/^[a-f0-9]{64}$/i, { error: 'Lien invité invalide.' }),
})

export const guestIdSchema = z.object({
  guestId: z.uuid({ error: 'Identifiant invité invalide.' }),
})

export const guestIdentitySchema = z.object({
  name: z.string()
    .trim()
    .min(2, { error: 'Le nom doit contenir au moins 2 caractères.' })
    .max(120),

  email: z.string()
    .trim()
    .email({ error: 'Adresse e-mail invalide.' })
    .max(190),
})

export const guestRequestStatusSchema = z.object({
  requestToken: z.string()
    .regex(/^[a-f0-9]{64}$/i, { error: 'Jeton de demande invalide.' }),
})

export const participantIdentitySchema = z.object({
  identity: z.string()
    .trim()
    .min(1)
    .max(150),
})

export const participantPermissionsSchema = z.object({
  identity: z.string()
    .trim()
    .min(1)
    .max(150),

  canPublish: z.boolean().optional(),
  canPublishData: z.boolean().optional(),
  canShareScreen: z.boolean().optional(),
})
