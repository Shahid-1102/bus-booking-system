const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  booking_id: { type: DataTypes.UUID, allowNull: false, unique: true },
  amount: { type: DataTypes.DECIMAL, allowNull: false },
  provider: { type: DataTypes.ENUM('Razorpay'), defaultValue: 'Razorpay' },
  status: { type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED'), allowNull: false },
  order_id: { type: DataTypes.TEXT },
}, { tableName: 'payments', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' });

module.exports = Payment;