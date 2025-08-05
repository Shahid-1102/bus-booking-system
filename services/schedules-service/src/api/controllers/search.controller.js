const { Op } = require('sequelize');
// const { Route, Bus, Operator, Schedule, Place } = require('../models'); // Assuming an index.js in models folder later
const Route = require('../models/route.model');
const Place = require('../models/place.model');
const Bus = require('../models/bus.model');
const Operator = require('../models/operator.model');
const Schedule = require('../models/schedule.model');

const searchBuses = async (req, res) => {
  try {
    const { from, to, date } = req.query;

    // 1. Find the specific route_id for the given from and to places
    const route = await Route.findOne({
      where: { start_place_id: from, end_place_id: to, is_active: true }
    });

    if (!route) {
      return res.status(200).json({ success: true, data: [] }); // No route found, return empty
    }

    // 2. Define the date range for the search (from start of day to end of day)
    const searchDate = new Date(date);
    const startDate = new Date(searchDate.setHours(0, 0, 0, 0));
    const endDate = new Date(searchDate.setHours(23, 59, 59, 999));

    // 3. Find all schedules for that route on that day
    const schedules = await Schedule.findAll({
      where: {
        route_id: route.id,
        is_active: true,
        departure_time: {
          [Op.between]: [startDate, endDate]
        }
      },
      include: [
        {
          model: Bus,
          required: true,
          include: [{ model: Operator, required: true }]
        },
        {
          model: Route,
          required: true,
          include: [
            { model: Place, as: 'startPlace' },
            { model: Place, as: 'endPlace' }
          ]
        }
      ],
      order: [['departure_time', 'ASC']]
    });
    
    return res.status(200).json({ success: true, data: schedules });

  } catch (error) {
    console.error("Search Buses Error:", error);
    return res.status(500).json({ success: false, error: { message: 'Internal Server Error' } });
  }
};

module.exports = { searchBuses };