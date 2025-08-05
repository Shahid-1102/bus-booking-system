const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');
const Seat = sequelize.define('Seat', {
  id: { type: DataTypes.INTEGER, primaryKey: true },
  schedule_id: { type: DataTypes.INTEGER, allowNull: false },
  fare_override: { type: DataTypes.DECIMAL },
  is_booked: { type: DataTypes.BOOLEAN },
  blocked_until: { type: DataTypes.DATE },
}, { tableName: 'seats', timestamps: false });
module.exports = Seat;