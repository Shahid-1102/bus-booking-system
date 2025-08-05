const { sequelize } = require('../../config/db');
const { Op } = require('sequelize');
const Booking = require('../models/booking.model');
const Seat = require('../models/seat.model');
const Schedule = require('../models/schedule.model');
const Passenger = require('../models/passenger.model');
const axios = require('axios'); 

const initiateBooking = async (req, res) => {
  const t = await sequelize.transaction(); // Start a transaction
  try {
    const { schedule_id, seat_ids } = req.body;
    const user_id = req.user.id;

    if (!seat_ids || seat_ids.length === 0) {
      return res.status(400).json({ success: false, error: { message: 'At least one seat must be selected.' } });
    }

    // 1. Find schedule and selected seats within the transaction
    const schedule = await Schedule.findByPk(schedule_id, { transaction: t });
    const seats = await Seat.findAll({ where: { id: { [Op.in]: seat_ids }, schedule_id: schedule_id }, transaction: t });

    // 2. Validation checks
    if (!schedule) throw new Error('Schedule not found.');
    if (seats.length !== seat_ids.length) throw new Error('One or more selected seats are invalid for this schedule.');

    for (const seat of seats) {
      if (seat.is_booked || (seat.blocked_until && seat.blocked_until > new Date())) {
        throw new Error(`Seat ${seat.seat_number || seat.id} is already booked or blocked.`);
      }
    }

    // 3. Block seats for 10 minutes
    const blockUntil = new Date(Date.now() + 10 * 60 * 1000);
    await Seat.update({ blocked_until: blockUntil }, { where: { id: { [Op.in]: seat_ids } }, transaction: t });
    
    // 4. ***CORRECTED*** Calculate base and total amounts
    const baseAmount = seats.length * parseFloat(schedule.base_fare);
    
    const totalAmount = seats.reduce((total, seat) => {
        // Use the specific seat's fare if it exists, otherwise fall back to the schedule's base fare
        return total + parseFloat(seat.fare_override || schedule.base_fare);
    }, 0);

    console.log('Base Amount:', baseAmount);
    console.log('Total Amount:', totalAmount);


    // 5. Create a pending booking record with all required fields
    // const newBooking = await Booking.create({
    //   booking_reference: `BK-${Date.now()}`, // Simple reference generation
    //   user_id,
    //   schedule_id,
    //   total_seats: seat_ids.length,
    //   base_amount: baseAmount, // ***FIXED*** Added base_amount
    //   total_amount: totalAmount,
    //   status: 'PENDING',
    //   // Explicitly set other non-null fields with defaults if necessary
    //   service_charge: 0,
    //   taxes: 0,
    //   discount_amount: 0,
    // }, { transaction: t });

    const newBookingData = {
    booking_reference: `BK-${Date.now()}`,
    user_id,
    schedule_id,
    total_seats: seat_ids.length,
    base_amount: baseAmount,
    total_amount: totalAmount,
    status: 'PENDING',
    service_charge: 0,
    taxes: 0,
    discount_amount: 0,
    };

    console.log("Creating booking with data:", newBookingData);

    const newBooking = await Booking.create(newBookingData, { transaction: t });


    await t.commit(); // If all steps succeed, commit the transaction
    
    return res.status(201).json({ 
        success: true, 
        data: { 
            bookingId: newBooking.id,
            totalAmount: newBooking.total_amount,
            expires_at: blockUntil 
        },
        message: 'Booking initiated successfully. Seats are blocked for 10 minutes.'
    });

  } catch (error) {
    await t.rollback(); // If any step fails, roll back all changes
    console.error("Initiate Booking Error:", error);
    return res.status(400).json({ success: false, error: { message: error.message || 'Could not initiate booking.' }});
  }
};


const addPassengers = async (req, res) => {
  const { booking_id } = req.params;
  const { passengers } = req.body;
  const t = await sequelize.transaction();

  try {
    // 1. Find the booking, ensuring it belongs to the logged-in user and is pending
    const booking = await Booking.findOne({
      where: {
        id: booking_id,
        user_id: req.user.id,
        status: 'PENDING'
      },
      transaction: t
    });

    if (!booking) {
      throw new Error('Booking not found, is not pending, or you do not have permission to access it.');
    }

    // 2. Validate that the number of passengers matches the number of seats in the booking
    if (passengers.length !== booking.total_seats) {
      throw new Error(`This booking is for ${booking.total_seats} seat(s), but ${passengers.length} passenger(s) were provided.`);
    }

    // 3. Prepare passenger data for bulk insertion
    const passengerData = passengers.map(p => ({
      ...p,
      booking_id: booking.id,
    }));
    
    // 4. Create all passengers in a single database call
    await Passenger.bulkCreate(passengerData, { transaction: t });

    await t.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Passenger details added successfully.'
    });

  } catch (error) {
    await t.rollback();
    console.error("Add Passengers Error:", error);
    return res.status(400).json({ success: false, error: { message: error.message || 'Could not add passengers.' } });
  }
};

const getBookingSummary = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const booking = await Booking.findOne({
      where: { id: booking_id, user_id: req.user.id },
      include: [{ model: Passenger, required: false }]
    });

    if (!booking) return res.status(404).json({ success: false, error: { message: 'Booking not found.' } });
    
    // Inter-service call to get rich schedule details
    const scheduleResponse = await axios.get(`${process.env.SCHEDULES_SERVICE_URL}/api/schedules/${booking.schedule_id}`);
    if (!scheduleResponse.data || !scheduleResponse.data.success) {
        throw new Error('Could not retrieve schedule details for this booking.');
    }

    const summary = {
      booking_details: booking,
      schedule_details: scheduleResponse.data.data,
    };

    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    return res.status(500).json({ success: false, error: { message: error.message || 'Could not retrieve booking summary.' } });
  }
};


//MOCK
const confirmBooking = async (req, res) => {
  const { booking_id } = req.params;
  const t = await sequelize.transaction();
  try {
    //DEBUG
    console.log("✅ /confirm route hit with booking_id:", req.params.booking_id);
  
    // 1. Find the PENDING booking
    const booking = await Booking.findOne({ where: { id: booking_id, status: 'PENDING' }, transaction: t });
    if (!booking) throw new Error('Pending booking not found.');

    // 2. Find the associated passenger records to get the seat IDs
    const passengers = await Passenger.findAll({ where: { booking_id: booking.id }, attributes: ['seat_id'], transaction: t });
    const seatIds = passengers.map(p => p.seat_id);
    if (seatIds.length === 0) throw new Error('No seats associated with this booking.');

    // 3. Mark the seats as permanently booked and release the block
    await Seat.update(
      { is_booked: true, blocked_until: null },
      { where: { id: { [Op.in]: seatIds } }, transaction: t }
    );

    // 4. Update the booking status to CONFIRMED
    booking.status = 'CONFIRMED';
    booking.confirmation_time = new Date();
    await booking.save({ transaction: t });

    // NOTE: In a full system, we would also call the schedules-service here
    // to decrement its `total_available_seats` count.

    await t.commit();
    return res.status(200).json({ success: true, message: 'Booking confirmed successfully.' });

  } catch (error) {
    await t.rollback();
    console.error("Confirm Booking Error:", error);
    return res.status(500).json({ success: false, error: { message: error.message || 'Could not confirm booking.' } });
  }
};

const getBookingHistory = async (req, res) => {
  try {
    // Basic pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    const { count, rows } = await Booking.findAndCountAll({
      where: { user_id: req.user.id }, // Crucially, only fetch bookings for the logged-in user
      order: [['created_at', 'DESC']],
      limit,
      offset,
    });
    
    const pagination = {
        total: count,
        pages: Math.ceil(count / limit),
        page,
        limit,
    };

    // Note: This provides a simple history. For rich details (like route names),
    // the frontend would call the /summary endpoint for each booking.
    // This keeps the history endpoint fast.
    return res.status(200).json({ success: true, data: rows, pagination });

  } catch (error) {
    console.error("Get Booking History Error:", error);
    return res.status(500).json({ success: false, error: { message: 'Internal Server Error' } });
  }
};

// NEW: Add getBookingDetails
const getBookingDetails = async (req, res) => {
  try {
    const { booking_id } = req.params;
    const token = req.headers['authorization'];

    const booking = await Booking.findOne({
      where: { id: booking_id, user_id: req.user.id }, // Security check
      include: [{ model: Passenger, required: false }]
    });

    if (!booking) {
      return res.status(404).json({ success: false, error: { message: 'Booking not found or you do not have permission to view it.' } });
    }
    
    const scheduleResponse = await axios.get(`${process.env.SCHEDULES_SERVICE_URL}/api/schedules/${booking.schedule_id}`);
    if (!scheduleResponse.data || !scheduleResponse.data.success) {
      throw new Error('Could not retrieve schedule details for this booking.');
    }

    const details = {
      booking_details: booking,
      schedule_details: scheduleResponse.data.data,
    };

    return res.status(200).json({ success: true, data: details });
  } catch (error) {
    console.error("Get Booking Details Error:", error);
    return res.status(500).json({ success: false, error: { message: error.message || 'Could not retrieve booking details.' } });
  }
};

module.exports = { initiateBooking, addPassengers, getBookingSummary, confirmBooking };