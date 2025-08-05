const express = require('express');
const { getPlaces, getPopularPlaces, getPlaceById } = require('../controllers/place.controller');
const { validateQuery, getPlacesSchema, validateParams, idParamSchema } = require('../middlewares/validator.middleware');

const router = express.Router();

router.get('/', validateQuery(getPlacesSchema), getPlaces);
router.get('/popular', getPopularPlaces);
router.get('/:id', validateParams(idParamSchema), getPlaceById)

module.exports = router;