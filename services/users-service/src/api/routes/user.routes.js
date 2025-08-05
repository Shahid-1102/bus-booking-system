const express = require('express');
const { getProfile, updateProfile, getPreferences, updatePreferences, getRecentSearches, deleteRecentSearch } = require('../controllers/user.controller');
const { authenticateToken } = require('../middlewares/auth.middleware');
const { validate, updateProfileSchema, updatePreferencesSchema } = require('../middlewares/validator.middleware');

const router = express.Router();

// This route is protected. The middleware will run before the controller function.
router.get('/profile', authenticateToken, getProfile);

// The request will first be authenticated, then validated, then processed.
router.put('/profile', authenticateToken, validate(updateProfileSchema), updateProfile);

router.get('/preferences', authenticateToken, getPreferences);
router.put('/preferences', authenticateToken, validate(updatePreferencesSchema), updatePreferences);

router.get('/recent-searches', authenticateToken, getRecentSearches);
router.delete('/recent-searches/:id', authenticateToken, deleteRecentSearch);

module.exports = router;