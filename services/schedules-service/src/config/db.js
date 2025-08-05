const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  protocol: 'postgres',
  dialectOptions: { ssl: { require: true, rejectUnauthorized: false } },
//   logging: false,
  logging: console.log,
});


const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Schedules Service: PostgreSQL Database connected successfully...');
  } catch (error) {
    console.error('Schedules Service: Unable to connect to the database:', error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };