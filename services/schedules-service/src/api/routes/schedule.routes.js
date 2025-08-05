const express = require('express');
const { getScheduleById } = require('../controllers/schedule.controller');
const { validateParams, idParamSchema } = require('../middlewares/validator.middleware');
const router = express.Router();
router.get('/:id', validateParams(idParamSchema), getScheduleById);
module.exports = router;