
import type { Request, Response } from 'express'
import { WebhookReceiver } from 'livekit-server-sdk'
import { env } from '../../config/env.js'
import { AppError } from '../../shared/errors.js'
import { sendSuccess } from '../../shared/api-response.js'
import { LiveSession } from './live-session.model.js'
import { LiveGuest } from './live-guest.model.js'
import { LivePresence } from './live-presence.model.js'

export async function handleLiveKitWebhook(
  request: Request,
  response: Response,
) {
  if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET) {
    throw new AppError(
      503,
      'LIVEKIT_NOT_CONFIGURED',
      'Le service LiveKit n’est pas configuré.',
    )
  }

  if (!Buffer.isBuffer(request.body)) {
    throw new AppError(
      400,
      'INVALID_WEBHOOK_BODY',
      'Le corps du webhook est invalide.',
    )
  }

  const receiver = new WebhookReceiver(
    env.LIVEKIT_API_KEY,
    env.LIVEKIT_API_SECRET,
  )

  let event

  try {
    event = await receiver.receive(
      request.body.toString('utf8'),
      request.headers.authorization,
    )
  } catch {
    throw new AppError(
      401,
      'INVALID_LIVEKIT_SIGNATURE',
      'La signature du webhook LiveKit est invalide.',
    )
  }

  const roomName = event.room?.name

  if (!roomName) {
    return sendSuccess(response, { received: true })
  }

  const session = await LiveSession.findOne({
    where: { roomName },
  })

  if (!session) {
    return sendSuccess(response, { received: true })
  }

  if (event.event === 'room_finished') {
    if (session.status === 'live') {
      await session.update({
        status: 'ended',
        endedAt: new Date(),
      })
    }

    return sendSuccess(response, { received: true })
  }

  if (
    event.event !== 'participant_joined' &&
    event.event !== 'participant_left'
  ) {
    return sendSuccess(response, { received: true })
  }

  const participant = event.participant

  if (!participant?.sid || !participant.identity) {
    return sendSuccess(response, { received: true })
  }

  const identity = participant.identity
  const participantSid = participant.sid

  if (event.event === 'participant_joined') {
    let participantType: 'teacher' | 'learner' | 'guest'
    let userId: string | null = null
    let liveGuestId: string | null = null

    if (identity.startsWith('teacher-')) {
      participantType = 'teacher'
      userId = identity.slice('teacher-'.length)
    } else if (identity.startsWith('learner-')) {
      participantType = 'learner'
      userId = identity.slice('learner-'.length)
    } else if (identity.startsWith('guest-')) {
      participantType = 'guest'
      liveGuestId = identity.slice('guest-'.length)
    } else {
      return sendSuccess(response, { received: true })
    }

    const existing = await LivePresence.findOne({
      where: { participantSid },
    })

    if (!existing) {
      await LivePresence.create({
        liveSessionId: session.id,
        userId,
        liveGuestId,
        participantSid,
        identity,
        participantName: participant.name || identity,
        participantType,
        joinedAt: new Date(),
        leftAt: null,
      })
    }

    if (participantType === 'guest' && liveGuestId) {
      const guest = await LiveGuest.findOne({
        where: {
          id: liveGuestId,
          liveSessionId: session.id,
        },
      })

      if (guest && ['accepted', 'joined'].includes(guest.status)) {
        await guest.update({ status: 'joined' })
      }
    }
  }

  if (event.event === 'participant_left') {
    const presence = await LivePresence.findOne({
      where: { participantSid },
    })

    if (presence && !presence.leftAt) {
      await presence.update({
        leftAt: new Date(),
      })
    }

    if (identity.startsWith('guest-')) {
      const liveGuestId = identity.slice('guest-'.length)
      const guest = await LiveGuest.findOne({
        where: {
          id: liveGuestId,
          liveSessionId: session.id,
        },
      })

      if (guest && guest.status === 'joined') {
        await guest.update({ status: 'left' })
      }
    }
  }

  return sendSuccess(response, { received: true })
}
