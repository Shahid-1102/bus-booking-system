require('dotenv').config();
const express = require('express');
const { connectDB } = require('./src/config/db');
const bookingRoutes = require('./src/api/routes/booking.routes');

require('./src/config/association');

// --- 1. Initialize Express App ---
const app = express();

// --- 2. Connect to Database ---
// It's crucial to call this early so the connection is ready for requests.
connectDB();

// --- 3. Middlewares ---
// This middleware is required to parse JSON request bodies.
app.use(express.json());

// --- 4. API Routes ---
// All routes related to booking will be prefixed with /api/bookings
app.use('/api/bookings', bookingRoutes);

// --- 5. Health Check Endpoint ---
// A simple route to verify that the service is running.
app.get('/', (req, res) => {
    res.send('Bookings service is running...');
});

// --- 6. Server Initialization ---
const PORT = process.env.PORT || 3003;

// app.listen(PORT, () => {
//   console.log(`Bookings service listening on port ${PORT}`);
// });

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Bookings service listening on port ${PORT}`);
    });
}

module.exports = app; // Export for testing