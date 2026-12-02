
'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('live_presences', {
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
      user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      live_guest_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'live_guests',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      participant_sid: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },
      identity: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      participant_name: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      participant_type: {
        type: Sequelize.ENUM('teacher', 'learner', 'guest'),
        allowNull: false,
      },
      joined_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      left_at: {
        type: Sequelize.DATE,
        allowNull: true,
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
      'live_presences',
      ['live_session_id', 'joined_at'],
    )

    await queryInterface.addIndex(
      'live_presences',
      ['user_id'],
    )

    await queryInterface.addIndex(
      'live_presences',
      ['live_guest_id'],
    )
  },

  async down(queryInterface) {
    await queryInterface.dropTable('live_presences')
  },
}
