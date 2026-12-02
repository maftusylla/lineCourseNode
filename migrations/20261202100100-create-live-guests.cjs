'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('live_guests', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
      },
      live_session_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'live_sessions',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING(190),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'pending',
          'accepted',
          'rejected',
          'joined',
          'left',
        ),
        allowNull: false,
        defaultValue: 'pending',
      },
      request_token_hash: {
        type: Sequelize.STRING(64),
        allowNull: true,
        unique: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    })

    await queryInterface.addIndex(
      'live_guests',
      ['live_session_id', 'status'],
    )
  },

  async down(queryInterface) {
    await queryInterface.dropTable('live_guests')
  },
}
