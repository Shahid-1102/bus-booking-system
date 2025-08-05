const { Sequelize } = require('sequelize');
require('dotenv').config();

// --- 1. Import all necessary models for this service ---
// For now, this service only directly manages the Payment model.

// --- 2. Initialize Sequelize ---
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  protocol: 'postgres',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false // Required for Supabase
    }
  },
  logging: false, // Set to console.log to see SQL queries for debugging
});

// --- 3. Define Model Associations ---
// This service does not define any associations itself. It interacts with other services via API calls.

// --- 4. Database Connection Function ---
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Payments Service: PostgreSQL Database connected successfully...');
  } catch (error) {
    console.error('Payments Service: Unable to connect to the database:', error);
    process.exit(1); // Exit process with failure if DB connection fails
  }
};

// --- 5. Export sequelize instance and connection function ---
module.exports = { sequelize, connectDB };