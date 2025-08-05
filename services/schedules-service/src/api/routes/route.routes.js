const express = require('express');
const { getRoutes, getRouteById, getPopularRoutes } = require('../controllers/route.controller');
const { validateQuery, getRoutesSchema, validateParams, idParamSchema } = require('../middlewares/validator.middleware');

const router = express.Router();

router.get('/', validateQuery(getRoutesSchema), getRoutes);
router.get('/popular', getPopularRoutes);
router.get('/:id', validateParams(idParamSchema), getRouteById);

module.exports = router;