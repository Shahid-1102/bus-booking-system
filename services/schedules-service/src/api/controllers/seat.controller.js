const Seat = require('../models/seat.model');
const Schedule = require('../models/schedule.model');

const getSeatLayout = async (req, res) => {
  try {
    const { schedule_id } = req.params;

    // Optional: First check if the schedule exists
    const scheduleExists = await Schedule.findByPk(schedule_id);
    if (!scheduleExists) {
        return res.status(404).json({ success: false, error: { message: 'Schedule not found.' } });
    }

    // Find all seats for the given schedule, ordered for proper layout
    const seats = await Seat.findAll({
        where: { schedule_id: schedule_id },
        order: [
            ['deck_level', 'ASC'],
            ['id', 'ASC'] // Assuming ID order reflects physical layout order
        ],
        attributes: [
            'id',
            'seat_number',
            'seat_type',
            'deck_level',
            'is_booked',
            'is_window',
            'fare_override'
        ]
    });

    return res.status(200).json({ success: true, data: seats });
    
  } catch (error) {
    console.error("Get Seat Layout Error:", error);
    return res.status(500).json({ success: false, error: { message: 'Internal Server Error' } });
  }
};

module.exports = { getSeatLayout };