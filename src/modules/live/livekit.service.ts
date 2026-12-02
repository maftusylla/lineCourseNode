import {
  AccessToken,
  RoomServiceClient,
} from 'livekit-server-sdk'
import { env } from '../../config/env.js'
import { AppError } from '../../shared/errors.js'

interface CreateLiveKitTokenInput {
  identity: string
  name: string
  roomName: string
  canPublish: boolean
  canSubscribe: boolean
  canPublishData: boolean
}

function getLiveKitConfig() {
  const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = env

  if (!LIVEKIT_URL || !LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
    throw new AppError(
      503,
      'LIVEKIT_NOT_CONFIGURED',
      'Le service de visioconférence n’est pas encore configuré.',
    )
  }

  return {
    url: LIVEKIT_URL,
    apiKey: LIVEKIT_API_KEY,
    apiSecret: LIVEKIT_API_SECRET,
  }
}

export async function createLiveKitToken(
  input: CreateLiveKitTokenInput,
): Promise<string> {
  const config = getLiveKitConfig()

  const token = new AccessToken(
    config.apiKey,
    config.apiSecret,
    {
      identity: input.identity,
      name: input.name,
      ttl: '1h',
    },
  )

  token.addGrant({
    roomJoin: true,
    room: input.roomName,
    canPublish: input.canPublish,
    canSubscribe: input.canSubscribe,
    canPublishData: input.canPublishData,
  })

  return token.toJwt()
}

export function getLiveKitRoomService(): RoomServiceClient {
  const config = getLiveKitConfig()

  const httpUrl = config.url
    .replace(/^wss:\/\//, 'https://')
    .replace(/^ws:\/\//, 'http://')

  return new RoomServiceClient(
    httpUrl,
    config.apiKey,
    config.apiSecret,
  )
}
