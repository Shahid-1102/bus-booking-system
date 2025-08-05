const express = require('express');
const Joi = require('joi');
const { initiateBooking, addPassengers, getBookingSummary, confirmBooking } = require('../controllers/booking.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

const passengerSchema = Joi.object({
    name: Joi.string().required(),
    age: Joi.number().integer().min(1).max(120).required(),
    gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER').required(),
    seat_id: Joi.number().integer().positive().required(),
}).unknown(true);;

const addPassengersSchema = Joi.object({
    passengers: Joi.array().items(passengerSchema).min(1).required()
});

// // Simple inline validator for the request body
// const validate = (req, res, next) => {
//     const schema = Joi.object({
//         schedule_id: Joi.number().integer().positive().required(),
//         seat_ids: Joi.array().items(Joi.number().integer().positive()).min(1).required(),
//     });
//     const { error } = schema.validate(req.body);
//     if (error) return res.status(400).json({ success: false, error: { message: error.details[0].message } });
//     next();
// };

const initiateBookingSchema = Joi.object({
    schedule_id: Joi.number().integer().positive().required(),
    seat_ids: Joi.array().items(Joi.number().integer().positive()).min(1).required(),
});

// Simple inline validator middleware
const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, error: { message: error.details[0].message }});
    next();
};

// router.post('/initiate', authenticateToken, validate, initiateBooking);
router.post('/initiate', authenticateToken, validate(initiateBookingSchema), initiateBooking);
router.post('/:booking_id/passengers', authenticateToken, validate(addPassengersSchema), addPassengers);
router.get('/:booking_id/summary', authenticateToken, getBookingSummary);

//MOCK
// This is an internal route called by the payments-service.
// It does not need the authenticateToken middleware.
// router.post('/:booking_id/confirm', confirmBooking);
router.post('/:booking_id/confirm', (req, res, next) => {
  console.log(`➡️  /confirm route entered for booking_id: ${req.params.booking_id}`);
  next();
}, confirmBooking);

module.exports = router;