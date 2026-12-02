
import {
  DataTypes,
  Model,
  type CreationOptional,
  type InferAttributes,
  type InferCreationAttributes,
  type Sequelize,
} from 'sequelize'

export const LIVE_GUEST_STATUSES = [
  'pending',
  'accepted',
  'rejected',
  'joined',
  'left',
] as const

export type LiveGuestStatus = (typeof LIVE_GUEST_STATUSES)[number]

export class LiveGuest extends Model<
  InferAttributes<LiveGuest>,
  InferCreationAttributes<LiveGuest>
> {
  declare id: CreationOptional<string>
  declare liveSessionId: string
  declare name: string
  declare email: string
  declare status: CreationOptional<LiveGuestStatus>
  declare requestTokenHash: CreationOptional<string | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof LiveGuest {
    LiveGuest.init(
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
        name: {
          type: DataTypes.STRING(120),
          allowNull: false,
        },
        email: {
          type: DataTypes.STRING(190),
          allowNull: false,
        },
        status: {
          type: DataTypes.ENUM(...LIVE_GUEST_STATUSES),
          allowNull: false,
          defaultValue: 'pending',
        },
        requestTokenHash: {
          type: DataTypes.STRING(64),
          allowNull: true,
          unique: true,
          field: 'request_token_hash',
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
        tableName: 'live_guests',
        modelName: 'LiveGuest',
        underscored: true,
      },
    )

    return LiveGuest
  }
}
