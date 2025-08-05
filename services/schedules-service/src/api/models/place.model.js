const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Place = sequelize.define('Place', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  state: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  country: {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: 'India',
  },
  city_code: {
    type: DataTypes.TEXT,
    unique: true,
  },
  latitude: {
    type: DataTypes.DECIMAL,
  },
  longitude: {
    type: DataTypes.DECIMAL,
  },
  is_popular: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
}, {
  tableName: 'places',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Place;