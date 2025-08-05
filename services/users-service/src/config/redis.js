const { createClient } = require('redis');
require('dotenv').config();

const redisClient = createClient({
  url: process.env.REDIS_URL
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log('Redis connected successfully...');
  } catch (error) {
    console.error('Could not connect to Redis:', error);
    process.exit(1);
  }
};

module.exports = { redisClient, connectRedis };