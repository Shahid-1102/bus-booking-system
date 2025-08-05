const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

// This is a placeholder model. The full definition will live in the schedules-service.
const Route = sequelize.define('Route', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  // We'll add start_place_id and end_place_id later when we need them.
}, {
  tableName: 'routes',
  timestamps: false,
});

module.exports = Route;