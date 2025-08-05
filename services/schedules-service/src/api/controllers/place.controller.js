const { Op } = require('sequelize');
const Place = require('../models/place.model');

const getPlaces = async (req, res) => {
  try {
    // const { page, limit, search } = req.query;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { search } = req.query;

    const offset = (page - 1) * limit;

    const whereClause = {
      is_active: true
    };

    if (search) {
      // Case-insensitive search on name and state
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { state: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Place.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['is_popular', 'DESC'], ['name', 'ASC']]
    });

    const pagination = {
      total: count,
      pages: Math.ceil(count / limit),
      page,
      limit,
    };
    
    return res.status(200).json({ success: true, data: rows, pagination });

  } catch (error) {
    console.error("Get Places Error:", error);
    return res.status(500).json({ success: false, error: { message: 'Internal Server Error' }});
  }
};


const getPopularPlaces = async (req, res) => {
  try {
    const popularPlaces = await Place.findAll({
      where: {
        is_popular: true,
        is_active: true
      },
      limit: 10, // Let's limit to a max of 10 popular places
      order: [['name', 'ASC']]
    });
    
    return res.status(200).json({ success: true, data: popularPlaces });

  } catch (error) {
    console.error("Get Popular Places Error:", error);
    return res.status(500).json({ success: false, error: { message: 'Internal Server Error' }});
  }
};

//getPlaceById
const getPlaceById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const place = await Place.findOne({
      where: {
        id: id,
        is_active: true
      }
    });

    if (!place) {
      return res.status(404).json({ success: false, error: { message: 'Place not found.' } });
    }
    
    return res.status(200).json({ success: true, data: place });

  } catch (error) {
    console.error("Get Place By ID Error:", error);
    return res.status(500).json({ success: false, error: { message: 'Internal Server Error' }});
  }
};

module.exports = { getPlaces, getPopularPlaces, getPlaceById };