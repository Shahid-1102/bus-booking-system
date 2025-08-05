const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Operator = sequelize.define('Operator', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.TEXT, allowNull: false, unique: true },
  rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0.00 },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'operators', timestamps: false });

module.exports = Operator;