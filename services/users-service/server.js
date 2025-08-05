require('dotenv').config();
const express = require('express');
const { connectDB, sequelize } = require('./src/config/db');
const { connectRedis } = require('./src/config/redis');
const authRoutes = require('./src/api/routes/auth.routes');
const userRoutes = require('./src/api/routes/user.routes');
require('./src/config/association');

const app = express();

// 1. Connect to Database
connectDB();
connectRedis(); // Connect to Redis


// 2. Middlewares
app.use(express.json()); // To parse JSON bodies

// 3. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Simple health check route
app.get('/', (req, res) => {
    res.send('Users service is running...');
});

const PORT = process.env.PORT || 3001;

// app.listen(PORT, () => {
//   console.log(`Users service listening on port ${PORT}`);
// });

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Users service listening on port ${PORT}`);
    });
}

// Export the app for testing
module.exports = app;