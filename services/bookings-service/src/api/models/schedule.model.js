const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');
const Schedule = sequelize.define('Schedule', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  base_fare: { type: DataTypes.DECIMAL, allowNull: false },
}, { tableName: 'schedules', timestamps: false });
module.exports = Schedule;