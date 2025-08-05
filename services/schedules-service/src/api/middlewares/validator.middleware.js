const Joi = require('joi');

const getPlacesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().trim().allow(''),
});

// A generic query validator
const validateQuery = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({ success: false, error: { message: error.details[0].message } });
  }
  req.query = value; // Use validated and defaulted values
  next();
};

const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

// NEW: A generic middleware to validate URL parameters
const validateParams = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.params);
  if (error) {
    return res.status(400).json({ success: false, error: { message: 'Invalid ID provided.' } });
  }
  req.params = value; // Use validated values
  next();
};

const getRoutesSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  from: Joi.number().integer().positive(), // start_place_id
  to: Joi.number().integer().positive(),   // end_place_id
});

const searchBusesSchema = Joi.object({
  from: Joi.number().integer().positive().required(),
  to: Joi.number().integer().positive().required(),
  date: Joi.date().iso().required(), // Requires YYYY-MM-DD format
  // Optional filters will be added later
});


module.exports = { validateQuery, getPlacesSchema, validateParams, idParamSchema, getRoutesSchema, searchBusesSchema };