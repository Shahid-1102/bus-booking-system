const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { redisClient } = require('../../config/redis');
const crypto = require('crypto');
require('dotenv').config();

    const register = async (req, res) => {
      try {
        const { full_name, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
          return res.status(409).json({
            success: false,
            error: { code: 'CONFLICT', message: 'User with this email already exists.' }
          });
        }

        // Create new user (password is hashed by the model hook)
        const newUser = await User.create({ full_name, email, password });

        return res.status(201).json({
          success: true,
          data: newUser,
          message: 'User registered successfully. Please check your email to verify your account.',
        });

      } catch (error) {
        console.error('Registration Error:', error);
        return res.status(500).json({
          success: false,
          error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' }
        });
      }
    };

    const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Find the user by email, explicitly including the password
        const user = await User.scope('withPassword').findOne({ where: { email } });

        // 2. If user not found or password doesn't match, send unauthorized error
        // We use a general message to prevent attackers from knowing if an email is registered
        if (!user || !(await user.isValidPassword(password))) {
        return res.status(401).json({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' }
        });
        }

        // // 3. Generate JWT with a unique ID (jti)
        // const jti = uuidv4();
        // const payload = { id: user.id, email: user.email, role: user.role, jti };
        // const token = jwt.sign(payload, process.env.JWT_SECRET, {
        // expiresIn: process.env.JWT_EXPIRES_IN,
        // });

        // // 4. Send the token to the client
        // return res.status(200).json({
        // success: true,
        // data: { token },
        // message: 'Login successful.'
        // });

        // --- Generate Tokens ---
        // 1. Create Access Token (short-lived)
        const accessToken = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        // 2. Create Refresh Token (long-lived)
        const refreshToken = jwt.sign(
        { id: user.id }, // Keep refresh token payload minimal
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN }
        );

        // 3. Save refresh token to the database
        user.refresh_token = refreshToken;
        await user.save();

        // 4. Send the tokens to the client
        return res.status(200).json({
        success: true,
        data: {
            accessToken,
            refreshToken
        },
        message: 'Login successful.'
        });

    } catch (error) {
        console.error('Login Error:', error);
        return res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' }
        });
    }
    };

    const refreshToken = async (req, res) => {
        const { token } = req.body;

        if (!token) {
            return res.status(401).json({ success: false, error: { message: 'Refresh token is required.' } });
        }

        try {
            // 1. Find the user by the provided refresh token
            const user = await User.findOne({ where: { refresh_token: token } });
            if (!user) {
                return res.status(403).json({ success: false, error: { message: 'Invalid refresh token.' } });
            }

            // 2. Verify the refresh token
            jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
                if (err || user.id !== decoded.id) {
                    return res.status(403).json({ success: false, error: { message: 'Invalid refresh token.' } });
                }

                // 3. Generate a new access token
                const newAccessToken = jwt.sign(
                    { id: user.id, role: user.role },
                    process.env.JWT_SECRET,
                    { expiresIn: process.env.JWT_EXPIRES_IN }
                );

                return res.json({
                    success: true,
                    data: { accessToken: newAccessToken }
                });
            });
        } catch (error) { /* ... */ }
    };

    const logout = async (req, res) => {
    try {
        // const { jti, exp } = req.user; // Get jti and expiration from the decoded token
        
        // // Calculate the remaining time until the token expires
        // const remainingTime = exp * 1000 - Date.now();
        
        // // Add the token's jti to the blocklist in Redis with an expiration
        // // We set the expiration so our Redis database doesn't fill up with old tokens
        // await redisClient.set(`bl_${jti}`, 'true', {
        // PX: remainingTime, // Set expiration in milliseconds
        // });

        // return res.status(200).json({
        // success: true,
        // message: 'You have been successfully logged out.'
        // });

        // req.user comes from the authenticateToken middleware
        const user = await User.findByPk(req.user.id);
        if (!user) {
        return res.sendStatus(204); // No content, user not found
        }

        // Clear the refresh token from the database
        user.refresh_token = null;
        await user.save();

        return res.status(200).json({
        success: true,
        message: 'You have been successfully logged out.'
        });

    } catch (error) {
        console.error('Logout Error:', error);
        return res.status(500).json({ /* ... */ });
    }
    };

    // forgotPassword function
    const forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ where: { email: req.body.email } });
        if (!user) {
        return res.status(404).json({ success: false, error: { message: 'No user found with that email address.' }});
        }
        
        // 1. Generate a random, unhashed token
        const resetToken = crypto.randomBytes(32).toString('hex');
        
        // 2. Hash the token before saving it to the database for security
        user.password_reset_token = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');
        
        // 3. Set an expiration time (e.g., 10 minutes)
        user.password_reset_expires = Date.now() + 10 * 60 * 1000;
        
        await user.save();
        
        // In a real app, you would email the 'resetToken' to the user here.
        // For testing, we'll return it in the response.
        res.status(200).json({
        success: true,
        message: 'Password reset token generated. Check your email (or the response data for testing).',
        data: { resetToken } // This is for our testing purposes only!
        });

    } catch (error) { /* ... */ }
    };

    //resetPassword function
    const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        
        // 1. Hash the incoming token so we can find it in the DB
        const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
        
        // 2. Find the user by the hashed token and check if it's expired
        const user = await User.findOne({
        where: {
            password_reset_token: hashedToken,
            password_reset_expires: { [require('sequelize').Op.gt]: Date.now() } // Op.gt means "greater than"
        }
        });
        
        if (!user) {
        return res.status(400).json({ success: false, error: { message: 'Password reset token is invalid or has expired.' }});
        }
        
        // 3. Set the new password
        user.password = password; // The 'beforeUpdate' hook will hash this automatically
        
        // 4. Clear the reset token fields so it cannot be used again
        user.password_reset_token = null;
        user.password_reset_expires = null;
        
        await user.save();
        
        res.status(200).json({ success: true, message: 'Password has been successfully reset.' });
        
    } catch (error) { /* ... */ }
    };

    // NEW: Add requestVerificationEmail
    const requestVerificationEmail = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id);
        
        if (user.is_verified) {
        return res.status(400).json({ success: false, error: { message: 'This account has already been verified.' }});
        }
        
        const verificationToken = crypto.randomBytes(32).toString('hex');
        
        user.email_verification_token = crypto
        .createHash('sha256')
        .update(verificationToken)
        .digest('hex');
        
        await user.save();
        
        // In a real app, email the 'verificationToken' to the user.
        console.log(`Verification token for ${user.email}: ${verificationToken}`);
        
        res.status(200).json({
        success: true,
        message: 'Verification token sent. Please check your email.',
        data: { verificationToken } // For testing purposes
        });

    } catch (error) { /* ... */ }
    };

    // NEW: Add verifyEmail
    const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;
        
        const hashedToken = crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
        
        const user = await User.findOne({ where: { email_verification_token: hashedToken } });
        
        if (!user) {
        return res.status(400).json({ success: false, error: { message: 'Invalid verification token.' }});
        }
        
        user.is_verified = true;
        user.email_verification_token = null; // Token can only be used once
        await user.save();
        
        res.status(200).json({ success: true, message: 'Email successfully verified.' });
        
    } catch (error) { /* ... */ }
    };


    module.exports = { register, login, logout, refreshToken, forgotPassword, resetPassword, requestVerificationEmail, verifyEmail  };