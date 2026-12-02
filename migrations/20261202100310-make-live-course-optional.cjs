'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('live_sessions', 'course_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'courses',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    })
  },

  async down(queryInterface, Sequelize) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM live_sessions WHERE course_id IS NULL',
    )
    const count = Number(rows[0]?.count ?? 0)

    if (count > 0) {
      throw new Error(
        'Impossible de rendre course_id obligatoire tant que des sessions sans formation existent.',
      )
    }

    await queryInterface.changeColumn('live_sessions', 'course_id', {
      type: Sequelize.UUID,
      allowNull: false,
      references: {
        model: 'courses',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    })
  },
}
