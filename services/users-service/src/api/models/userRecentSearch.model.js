const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const UserRecentSearch = sequelize.define('UserRecentSearch', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  route_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  search_date: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  search_filters: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {},
  },
}, {
  tableName: 'user_recent_searches',
  timestamps: true,
  createdAt: 'searched_at',
  updatedAt: false, // This model doesn't have an `updated_at` field
});

module.exports = UserRecentSearch;