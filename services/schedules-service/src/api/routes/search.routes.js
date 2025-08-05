const express = require('express');
const { searchBuses } = require('../controllers/search.controller');
const { validateQuery, searchBusesSchema, validateParams, idParamSchema } = require('../middlewares/validator.middleware');
const { getSeatLayout } = require('../controllers/seat.controller');
const Joi = require('joi');

const router = express.Router();

router.get('/buses', validateQuery(searchBusesSchema), searchBuses);

const scheduleIdParamSchema = Joi.object({ schedule_id: Joi.number().integer().positive().required(), });
// router.get('/buses/:schedule_id/seats', validateParams(idParamSchema.keys({ schedule_id: Joi.number().required() })), getSeatLayout);
router.get('/buses/:schedule_id/seats', validateParams(scheduleIdParamSchema), getSeatLayout);

module.exports = router;