const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Seat = sequelize.define('Seat', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  schedule_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  seat_number: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  seat_type: {
    type: DataTypes.ENUM('Sleeper', 'Seater'),
    allowNull: false,
  },
  deck_level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  is_booked: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  // Add other relevant fields for display
  is_window: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  fare_override: {
    type: DataTypes.DECIMAL,
  }
}, {
  tableName: 'seats',
  timestamps: false,
});

module.exports = Seat;