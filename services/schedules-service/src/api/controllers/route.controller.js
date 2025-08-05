const Route = require('../models/route.model');
const Place = require('../models/place.model');
const RoutePopularity = require('../models/routePopularity.model'); // NEW
const { Op } = require('sequelize');

const getRoutes = async (req, res) => {
  try {
    // const { page, limit, from, to } = req.query;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const { from, to } = req.query;

    const offset = (page - 1) * limit;



    const whereClause = { is_active: true };
    if (from) {
      whereClause.start_place_id = from;
    }
    if (to) {
      whereClause.end_place_id = to;
    }

    const { count, rows } = await Route.findAndCountAll({
      where: whereClause,
      include: [
        { model: Place, as: 'startPlace', attributes: ['id', 'name', 'city_code'] },
        { model: Place, as: 'endPlace', attributes: ['id', 'name', 'city_code'] }
      ],
      limit,
      offset,
      order: [['id', 'ASC']]
    });
    
    const pagination = { /* ... pagination logic ... */ };
    
    return res.status(200).json({ success: true, data: rows, pagination });

  } catch (error) { 
    console.error('Get Routes Error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
 }
};


const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;
    const route = await Route.findOne({
      where: { id: id, is_active: true },
      include: [
        { model: Place, as: 'startPlace' },
        { model: Place, as: 'endPlace' },
        // Include the popularity statistics directly
        { model: RoutePopularity, required: false } // Use required: false for a LEFT JOIN
      ]
    });

    if (!route) {
      return res.status(404).json({ success: false, error: { message: 'Route not found.' } });
    }
    return res.status(200).json({ success: true, data: route });
  } catch (error) { /* ... */ }
};

// Add getPopularRoutes
const getPopularRoutes = async (req, res) => {
  try {
    const popularRoutes = await Route.findAll({
      where: { is_active: true },
      include: [
        // Join with popularity and order by booking count
        { model: RoutePopularity, required: true }, // Use required: true for an INNER JOIN
        { model: Place, as: 'startPlace', attributes: ['name'] },
        { model: Place, as: 'endPlace', attributes: ['name'] }
      ],
      order: [[RoutePopularity, 'booking_count', 'DESC']],
      limit: 10
    });
    return res.status(200).json({ success: true, data: popularRoutes });
  } catch (error) { /* ... */ }
};

module.exports = { getRoutes, getRouteById, getPopularRoutes };