const axios = require('axios');
const razorpay = require('../../utils/razorpay');
const Payment = require('../models/payment.model');

const createOrder = async (req, res) => {
  try {
    const { booking_id } = req.body;
    const token = req.headers['authorization']; // Get token to pass to other service

    // 1. Get booking details from the bookings-service to get the correct amount
    const bookingResponse = await axios.get(
        `${process.env.BOOKINGS_SERVICE_URL}/api/bookings/${booking_id}/summary`,
        { headers: { 'Authorization': token } }
    );

    if (!bookingResponse.data || !bookingResponse.data.success) {
        throw new Error('Could not retrieve booking details.');
    }
    
    const booking = bookingResponse.data.data.booking_details;
    if (booking.status !== 'PENDING') {
        throw new Error('This booking is not pending and a payment cannot be initiated.');
    }
    
    const amount = parseFloat(booking.total_amount);

    // 2. Create a Razorpay order
    const options = {
      amount: Math.round(amount * 100), // Amount in the smallest currency unit (paise)
      currency: "INR",
      receipt: booking_id, // Use our booking ID as the receipt ID
    };
    
    const order = await razorpay.orders.create(options);

    // 3. Create a corresponding PENDING payment record in our database
    await Payment.create({
      booking_id: booking_id,
      amount: amount,
      status: 'PENDING',
      order_id: order.id
    });
    
    // 4. Return the order details to the frontend
    return res.status(200).json({
      success: true,
      data: {
        key_id: process.env.RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        booking_id: booking_id
      }
    });

  } catch (error) {
    console.error("Create Order Error:", error.response ? error.response.data : error.message);
    return res.status(400).json({ success: false, error: { message: error.message || 'Could not create payment order.' } });
  }
};

// MOCK
const verifyPayment = async (req, res) => {
  try {
    // In a real scenario, we'd receive razorpay_order_id, razorpay_payment_id, etc.
    // And we would verify a cryptographic signature.
    // For our mock, we just need the booking_id.
    const { booking_id, mock_payment_id } = req.body;

    // 1. Find the corresponding PENDING payment record
    const payment = await Payment.findOne({ where: { booking_id: booking_id, status: 'PENDING' } });
    if (!payment) {
      throw new Error('Pending payment record not found for this booking.');
    }

    // 2. MOCK SUCCESS: Update our payment status to SUCCESS
    payment.status = 'SUCCESS';
    payment.payment_id = mock_payment_id || `mock_pay_${Date.now()}`; // Store a mock payment ID
    await payment.save();

    //DEBUG
    console.log("Calling booking service confirm:", `${process.env.BOOKINGS_SERVICE_URL}/api/bookings/${booking_id}/confirm`);

    // 3. Make the internal API call to the bookings-service to finalize the booking
    await axios.post(`${process.env.BOOKINGS_SERVICE_URL}/api/bookings/${booking_id}/confirm`);

    // 4. Send final success response to the client
    return res.status(200).json({
      success: true,
      message: 'Payment verified and booking confirmed!',
      data: {
        booking_id: payment.booking_id,
        payment_id: payment.payment_id,
      }
    });

  } catch (error) {
    console.error("Verify Payment Error:", error.response ? error.response.data : error.message);
    // Optional: Implement logic to reverse payment status if booking confirmation fails
    return res.status(400).json({ success: false, error: { message: error.message || 'Could not verify payment.' } });
  }
};


module.exports = { createOrder, verifyPayment };