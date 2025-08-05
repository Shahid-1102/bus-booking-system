const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');
const Booking = sequelize.define('Booking', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  booking_reference: { type: DataTypes.TEXT, allowNull: false, unique: true },
  user_id: { type: DataTypes.UUID, allowNull: false },
  schedule_id: { type: DataTypes.INTEGER, allowNull: false },
  total_seats: { type: DataTypes.INTEGER, allowNull: false },
  base_amount: { type: DataTypes.DECIMAL, allowNull: false },
  total_amount: { type: DataTypes.DECIMAL, allowNull: false },
  status: {
    type: DataTypes.ENUM('PENDING', 'CONFIRMED', 'CANCELLED'),
    defaultValue: 'PENDING',
  },
}, {
  tableName: 'bookings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});
module.exports = Booking;