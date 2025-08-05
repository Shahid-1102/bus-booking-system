const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Bus = sequelize.define('Bus', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  operator_id: { type: DataTypes.INTEGER, allowNull: false },
  bus_number: { type: DataTypes.TEXT, allowNull: false, unique: true },
  bus_type: { type: DataTypes.ENUM('Sleeper', 'Seater', 'Semi-Sleeper'), allowNull: false },
  is_ac: { type: DataTypes.BOOLEAN, defaultValue: true },
  total_seats: { type: DataTypes.INTEGER, allowNull: false },
  average_rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0.00 },
}, { tableName: 'buses', timestamps: false });

module.exports = Bus;