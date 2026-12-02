'use strict'

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('live_sessions', 'status', {
      type: Sequelize.ENUM('scheduled', 'live', 'ended', 'cancelled'),
      allowNull: false,
      defaultValue: 'scheduled',
    })
  },

  async down(queryInterface, Sequelize) {
    const [rows] = await queryInterface.sequelize.query(
      "SELECT COUNT(*) AS count FROM live_sessions WHERE status = 'cancelled'",
    )
    const count = Number(rows[0]?.count ?? 0)

    if (count > 0) {
      throw new Error(
        'Impossible de retirer le statut cancelled tant que des sessions l’utilisent.',
      )
    }

    await queryInterface.changeColumn('live_sessions', 'status', {
      type: Sequelize.ENUM('scheduled', 'live', 'ended'),
      allowNull: false,
      defaultValue: 'scheduled',
    })
  },
}
