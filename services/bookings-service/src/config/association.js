const Booking = require('../api/models/booking.model');
const Schedule = require('../api/models/schedule.model');
const Seat = require('../api/models/seat.model');
const Passenger = require('../api/models/passenger.model');

// --- 3. Define Model Associations ---
// A Booking is for one Schedule
Booking.belongsTo(Schedule, { foreignKey: 'schedule_id' });
Schedule.hasMany(Booking, { foreignKey: 'schedule_id' });

// A Schedule has many Seats
Schedule.hasMany(Seat, { foreignKey: 'schedule_id' });
Seat.belongsTo(Schedule, { foreignKey: 'schedule_id' });

// A Booking has many Passengers
Booking.hasMany(Passenger, { foreignKey: 'booking_id' });
Passenger.belongsTo(Booking, { foreignKey: 'booking_id' });

module.exports = {};