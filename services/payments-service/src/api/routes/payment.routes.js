const express = require('express');
const Joi = require('joi');
const { createOrder, verifyPayment } = require('../controllers/payment.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');

const router = express.Router();

const validate = (req, res, next) => {
    const schema = Joi.object({ booking_id: Joi.string().uuid().required() });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ success: false, error: { message: error.details[0].message } });
    next();
};

//MOCK
const verifySchema = Joi.object({
    booking_id: Joi.string().uuid().required(),
    mock_payment_id: Joi.string() // Optional mock field
});

const validateVerify = (req, res, next) => {
  // ... (validation logic for verifySchema)
};

router.post('/create-order', authenticateToken, validate, createOrder);

// MOCK
router.post('/verify', authenticateToken, validateVerify, verifyPayment);

module.exports = router;