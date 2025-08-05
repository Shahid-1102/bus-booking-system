require('dotenv').config();
const express = require('express');
const { connectDB } = require('./src/config/db');
const paymentRoutes = require('./src/api/routes/payment.routes');
require('./src/config/association');

// --- 1. Initialize Express App ---
const app = express();

// --- 2. Connect to Database ---
// Establishes the connection as the service starts up.
connectDB();

// --- 3. Middlewares ---
// This is essential for parsing the body of POST/PUT requests.
app.use(express.json());

// --- 4. API Routes ---
// All routes defined in payment.routes.js will be prefixed with /api/payments
app.use('/api/payments', paymentRoutes);

// --- 5. Health Check Endpoint ---
// A simple GET request to the root URL will confirm the service is online.
app.get('/', (req, res) => {
    res.send('Payments service is running...');
});

// --- 6. Server Initialization ---
// The service will listen on the port defined in the .env file, or 3004 as a fallback.
const PORT = process.env.PORT || 3004;

app.listen(PORT, () => {
  console.log(`Payments service listening on port ${PORT}`);
});