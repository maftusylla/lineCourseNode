'use strict'

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      'ALTER TABLE `live_sessions` MODIFY COLUMN `course_id` CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL',
    )
  },

  async down(queryInterface) {
    const [rows] = await queryInterface.sequelize.query(
      'SELECT COUNT(*) AS count FROM `live_sessions` WHERE `course_id` IS NULL',
    )
    const count = Number(rows[0]?.count ?? 0)

    if (count > 0) {
      throw new Error(
        'Impossible de rendre course_id obligatoire tant que des lives indépendants existent.',
      )
    }

    await queryInterface.sequelize.query(
      'ALTER TABLE `live_sessions` MODIFY COLUMN `course_id` CHAR(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL',
    )
  },
}
