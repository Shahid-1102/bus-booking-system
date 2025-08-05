const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Passenger = sequelize.define('Passenger', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  booking_id: { type: DataTypes.UUID, allowNull: false },
  seat_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.TEXT, allowNull: false },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1, max: 120 }
  },
  gender: { type: DataTypes.ENUM('MALE', 'FEMALE', 'OTHER'), allowNull: false },
  is_primary: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'passengers',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Passenger;