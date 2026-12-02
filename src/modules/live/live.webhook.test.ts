import type { Request, Response } from 'express'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { initializeModels } from '../../database/models.js'

const receiverReceive = vi.hoisted(() => vi.fn())

vi.mock('livekit-server-sdk', () => ({
  WebhookReceiver: class {
    receive(...args: Parameters<typeof receiverReceive>) {
      return receiverReceive(...args)
    }
  },
}))

import { env } from '../../config/env.js'
import { LiveGuest } from './live-guest.model.js'
import { LivePresence } from './live-presence.model.js'
import { LiveSession } from './live-session.model.js'
import { handleLiveKitWebhook } from './live.webhook.js'

initializeModels()

function createResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    getHeader: vi.fn().mockReturnValue(undefined),
    locals: { requestIdGenerated: false },
  } as unknown as Response
}

function createRequest(body: Buffer): Request {
  return {
    body,
    headers: { authorization: 'Bearer test-signature' },
  } as unknown as Request
}

function createSession(status: 'live' | 'ended' = 'live') {
  const session = LiveSession.build({
    id: 'session-1',
    courseId: 'course-1',
    teacherId: 'teacher-1',
    roomName: 'linecourse-room-1',
    titre: 'Session de test',
    description: null,
    scheduledStartAt: null,
    scheduledEndAt: null,
    maxParticipants: 50,
    guestAccess: 'waiting',
    guestTokenHash: null,
    status,
    startedAt: null,
    endedAt: null,
  })
  vi.spyOn(session, 'update').mockResolvedValue(session)
  return session
}

function createGuest(status: 'accepted' | 'joined' | 'left' = 'accepted') {
  const guest = LiveGuest.build({
    id: 'guest-1',
    liveSessionId: 'session-1',
    name: 'Invité test',
    email: 'invite@example.test',
    status,
    requestTokenHash: null,
  })
  vi.spyOn(guest, 'update').mockResolvedValue(guest)
  return guest
}

function buildPresence(leftAt: Date | null = null) {
  const presence = LivePresence.build({
    id: 'presence-1',
    liveSessionId: 'session-1',
    userId: null,
    liveGuestId: 'guest-1',
    participantSid: 'PA_test',
    identity: 'guest-guest-1',
    participantName: 'Invité test',
    participantType: 'guest',
    joinedAt: new Date(),
    leftAt,
  })
  vi.spyOn(presence, 'update').mockResolvedValue(presence)
  return presence
}

describe('handleLiveKitWebhook', () => {
  const originalApiKey = env.LIVEKIT_API_KEY
  const originalApiSecret = env.LIVEKIT_API_SECRET

  beforeEach(() => {
    env.LIVEKIT_API_KEY = originalApiKey ?? 'test-api-key'
    env.LIVEKIT_API_SECRET = originalApiSecret ?? 'test-api-secret'
    receiverReceive.mockReset()
    vi.restoreAllMocks()
  })

  it('crée une présence et synchronise un invité accepté sur participant_joined', async () => {
    const session = createSession()
    const guest = createGuest('accepted')
    receiverReceive.mockResolvedValue({
      event: 'participant_joined',
      room: { name: session.roomName },
      participant: {
        sid: 'PA_test',
        identity: 'guest-guest-1',
        name: 'Invité test',
      },
    })
    vi.spyOn(LiveSession, 'findOne').mockResolvedValue(session)
    vi.spyOn(LivePresence, 'findOne').mockResolvedValue(null)
    const createPresence = vi
      .spyOn(LivePresence, 'create')
      .mockResolvedValue(buildPresence())
    vi.spyOn(LiveGuest, 'findOne').mockResolvedValue(guest)

    const response = createResponse()
    await handleLiveKitWebhook(
      createRequest(Buffer.from('{}')),
      response,
    )

    expect(createPresence).toHaveBeenCalledWith(expect.objectContaining({
      liveSessionId: session.id,
      liveGuestId: guest.id,
      participantType: 'guest',
    }))
    expect(guest.update).toHaveBeenCalledWith({ status: 'joined' })
  })

  it('ne crée pas de doublon lors de la répétition de participant_joined', async () => {
    const session = createSession()
    const guest = createGuest('joined')
    receiverReceive.mockResolvedValue({
      event: 'participant_joined',
      room: { name: session.roomName },
      participant: { sid: 'PA_test', identity: 'guest-guest-1' },
    })
    vi.spyOn(LiveSession, 'findOne').mockResolvedValue(session)
    vi.spyOn(LivePresence, 'findOne').mockResolvedValue(buildPresence())
    const createPresence = vi.spyOn(LivePresence, 'create')
    vi.spyOn(LiveGuest, 'findOne').mockResolvedValue(guest)

    await handleLiveKitWebhook(createRequest(Buffer.from('{}')), createResponse())

    expect(createPresence).not.toHaveBeenCalled()
  })

  it('ne synchronise pas un invité appartenant à une autre session', async () => {
    const session = createSession()
    receiverReceive.mockResolvedValue({
      event: 'participant_joined',
      room: { name: session.roomName },
      participant: { sid: 'PA_test', identity: 'guest-guest-1' },
    })
    vi.spyOn(LiveSession, 'findOne').mockResolvedValue(session)
    vi.spyOn(LivePresence, 'findOne').mockResolvedValue(null)
    vi.spyOn(LivePresence, 'create').mockResolvedValue(buildPresence())
    const findGuest = vi.spyOn(LiveGuest, 'findOne').mockResolvedValue(null)

    await handleLiveKitWebhook(createRequest(Buffer.from('{}')), createResponse())

    expect(findGuest).toHaveBeenCalledWith({
      where: { id: 'guest-1', liveSessionId: session.id },
    })
  })

  it('marque la présence et l’invité comme sortis sur participant_left', async () => {
    const session = createSession()
    const guest = createGuest('joined')
    const presence = buildPresence()
    receiverReceive.mockResolvedValue({
      event: 'participant_left',
      room: { name: session.roomName },
      participant: { sid: 'PA_test', identity: 'guest-guest-1' },
    })
    vi.spyOn(LiveSession, 'findOne').mockResolvedValue(session)
    vi.spyOn(LivePresence, 'findOne').mockResolvedValue(presence)
    vi.spyOn(LiveGuest, 'findOne').mockResolvedValue(guest)

    await handleLiveKitWebhook(createRequest(Buffer.from('{}')), createResponse())

    expect(presence.update).toHaveBeenCalledWith({ leftAt: expect.any(Date) })
    expect(guest.update).toHaveBeenCalledWith({ status: 'left' })
  })

  it('traite room_finished de façon idempotente', async () => {
    const session = createSession('live')
    receiverReceive.mockResolvedValue({
      event: 'room_finished',
      room: { name: session.roomName },
    })
    vi.spyOn(LiveSession, 'findOne').mockResolvedValue(session)

    const response = createResponse()
    await handleLiveKitWebhook(createRequest(Buffer.from('{}')), response)
    session.status = 'ended'
    await handleLiveKitWebhook(createRequest(Buffer.from('{}')), response)

    expect(session.update).toHaveBeenCalledTimes(1)
    expect(session.update).toHaveBeenCalledWith({
      status: 'ended',
      endedAt: expect.any(Date),
    })
  })
})
