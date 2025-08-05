const Joi = require('joi');

const registerSchema = Joi.object({
  full_name: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const updateProfileSchema = Joi.object({
  full_name: Joi.string().min(3),
  phone: Joi.string().allow(null, ''), // Allow phone to be nullable
  date_of_birth: Joi.date(),
  gender: Joi.string().valid('MALE', 'FEMALE', 'OTHER'),
}).min(1);

const updatePreferencesSchema = Joi.object({
    language: Joi.string().valid('en', 'hi', 'es'),
    theme: Joi.string().valid('light', 'dark'),
    receive_promotional_emails: Joi.boolean()
}).min(1); // Require at least one preference to update

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: error.details[0].message,
      },
    });
  }
  next();
};

const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(6).required(),
});

const verifyEmailSchema = Joi.object({
    token: Joi.string().required(),
});

module.exports = { validate, registerSchema, loginSchema, updateProfileSchema, updatePreferencesSchema, forgotPasswordSchema, resetPasswordSchema, verifyEmailSchema };