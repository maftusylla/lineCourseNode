
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const LIVE_PARTICIPANT_TYPES = [
  'teacher',
  'learner',
  'guest',
] as const

export type LiveParticipantType =
  (typeof LIVE_PARTICIPANT_TYPES)[number]

export class LivePresence extends Model<
  InferAttributes<LivePresence>,
  InferCreationAttributes<LivePresence>
> {
  declare id: CreationOptional<string>
  declare liveSessionId: string
  declare userId: CreationOptional<string | null>
  declare liveGuestId: CreationOptional<string | null>
  declare participantSid: string
  declare identity: string
  declare participantName: string
  declare participantType: LiveParticipantType
  declare joinedAt: Date
  declare leftAt: CreationOptional<Date | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LivePresence {
    LivePresence.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        liveSessionId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: 'live_session_id',
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'user_id',
        },
        liveGuestId: {
          type: DataTypes.UUID,
          allowNull: true,
          field: 'live_guest_id',
        },
        participantSid: {
          type: DataTypes.STRING(100),
          allowNull: false,
          unique: true,
          field: 'participant_sid',
        },
        identity: {
          type: DataTypes.STRING(150),
          allowNull: false,
        },
        participantName: {
          type: DataTypes.STRING(120),
          allowNull: false,
          field: 'participant_name',
        },
        participantType: {
          type: DataTypes.ENUM(...LIVE_PARTICIPANT_TYPES),
          allowNull: false,
          field: 'participant_type',
        },
        joinedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: 'joined_at',
        },
        leftAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'left_at',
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
        tableName: 'live_presences',
        modelName: 'LivePresence',
        underscored: true,
      },
    )

    return LivePresence
  }
}
