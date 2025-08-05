const express = require('express');
    const { register, login, logout, refreshToken, forgotPassword, resetPassword, requestVerificationEmail, verifyEmail } = require('../controllers/auth.controller');
    const { validate, registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, verifyEmailSchema } = require('../middlewares/validator.middleware');
    const { authenticateToken } = require('../middlewares/auth.middleware');

    const router = express.Router();

    router.post('/register', validate(registerSchema), register);
    router.post('/login', validate(loginSchema), login);
    router.post('/logout', authenticateToken, logout);
    router.post('/refresh', refreshToken);
    router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
    router.post('/reset-password', validate(resetPasswordSchema), resetPassword);
    router.post('/request-verification-email', authenticateToken, requestVerificationEmail);
    router.post('/verify-email', validate(verifyEmailSchema), verifyEmail);
    

    module.exports = router;
