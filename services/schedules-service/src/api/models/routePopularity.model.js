const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const RoutePopularity = sequelize.define('RoutePopularity', {
  route_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    references: {
      model: 'routes',
      key: 'id'
    }
  },
  booking_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  revenue_generated: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0.00,
  },
  average_rating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00,
  },
  last_updated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  monthly_stats: {
    type: DataTypes.JSONB,
    defaultValue: {},
  }
}, {
  tableName: 'route_popularity',
  timestamps: false, // The table has its own `last_updated` field
});

module.exports = RoutePopularity;