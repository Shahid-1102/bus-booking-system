require('dotenv').config();
const express = require('express');
const { connectDB } = require('./src/config/db');
const placeRoutes = require('./src/api/routes/place.routes');
const routeRoutes = require('./src/api/routes/route.routes');
const searchRoutes = require('./src/api/routes/search.routes');
const scheduleRoutes = require('./src/api/routes/schedule.routes')

require('./src/config/association'); // Import associations


const app = express();

// 1. Connect to Database
connectDB();

// 2. Middlewares
app.use(express.json());

// 3. API Routes
app.use('/api/places', placeRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/schedules', scheduleRoutes);

// Health check
app.get('/', (req, res) => {
    res.send('Schedules service is running...');
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Schedules service listening on port ${PORT}`);
});