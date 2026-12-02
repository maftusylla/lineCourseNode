
'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('live_sessions', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
      },
      course_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'courses',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      teacher_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      room_name: {
        type: Sequelize.STRING(150),
        allowNull: false,
        unique: true,
      },
    guest_token_hash: {
        type: Sequelize.STRING(64),
        allowNull: true,
        unique: true,
    },
      titre: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      scheduled_start_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      scheduled_end_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      max_participants: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 50,
      },
      guest_access: {
        type: Sequelize.ENUM('none', 'open', 'waiting'),
        allowNull: false,
        defaultValue: 'none',
      },
      status: {
        type: Sequelize.ENUM('scheduled', 'live', 'ended'),
        allowNull: false,
        defaultValue: 'scheduled',
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      ended_at: {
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

    await queryInterface.addIndex('live_sessions', ['course_id'])
    await queryInterface.addIndex('live_sessions', ['teacher_id'])
    await queryInterface.addIndex('live_sessions', ['status'])
  },

  async down(queryInterface) {
    await queryInterface.dropTable('live_sessions')
  },
}
