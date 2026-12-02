
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

import type { User } from '../users/user.model.js'

export const LIVE_GUEST_ACCESS = ['none', 'open', 'waiting'] as const
export type LiveGuestAccess = (typeof LIVE_GUEST_ACCESS)[number]

export const LIVE_STATUSES = ['scheduled', 'live', 'ended', 'cancelled'] as const
export type LiveStatus = (typeof LIVE_STATUSES)[number]

export class LiveSession extends Model<
  InferAttributes<LiveSession>,
  InferCreationAttributes<LiveSession>
> {
  declare id: CreationOptional<string>
  declare courseId: CreationOptional<string | null>
  declare teacherId: string
  declare teacher?: User
  declare roomName: string
  declare titre: string
  declare description: CreationOptional<string | null>
  declare scheduledStartAt: CreationOptional<Date | null>
  declare scheduledEndAt: CreationOptional<Date | null>
  declare maxParticipants: CreationOptional<number>
  declare guestAccess: CreationOptional<LiveGuestAccess>
  declare guestTokenHash: CreationOptional<string | null>
  declare status: CreationOptional<LiveStatus>
  declare startedAt: CreationOptional<Date | null>
  declare endedAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LiveSession {
    LiveSession.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        courseId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'course_id',
        },
        teacherId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'teacher_id',
        },
        roomName: {
          type: DataTypes.STRING(150),
          allowNull: false,
          unique: true,
          field: 'room_name',
        },
        titre: {
          type: DataTypes.STRING(150),
          allowNull: false,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        scheduledStartAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'scheduled_start_at',
        },
        scheduledEndAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'scheduled_end_at',
        },
        maxParticipants: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          defaultValue: 50,
          field: 'max_participants',
        },
        guestAccess: {
          type: DataTypes.ENUM(...LIVE_GUEST_ACCESS),
          allowNull: false,
          defaultValue: 'none',
          field: 'guest_access',
        },
        guestTokenHash: {
          type: DataTypes.STRING(64),
          allowNull: true,
          unique: true,
          field: 'guest_token_hash',
        },
        status: {
          type: DataTypes.ENUM(...LIVE_STATUSES),
          allowNull: false,
          defaultValue: 'scheduled',
        },
        startedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'started_at',
        },
        endedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'ended_at',
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'created_at',
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'updated_at',
        },
      },
      {
        sequelize,
        tableName: 'live_sessions',
        modelName: 'LiveSession',
        underscored: true,
      },
    )

    return LiveSession
  }
}
