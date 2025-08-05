const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Route = sequelize.define('Route', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  start_place_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'places',
      key: 'id'
    }
  },
  end_place_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'places',
      key: 'id'
    }
  },
  distance_km: {
    type: DataTypes.DECIMAL,
  },
  estimated_duration_minutes: {
    type: DataTypes.INTEGER,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  route_type: {
    type: DataTypes.ENUM('REGULAR', 'SPECIAL', 'WEEKEND'), // Example types
    allowNull: false,
    defaultValue: 'REGULAR',
  },
}, {
  tableName: 'routes',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Route;