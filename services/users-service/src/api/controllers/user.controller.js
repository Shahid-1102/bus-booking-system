const User = require('../models/user.model');
const UserRecentSearch = require('../models/userRecentSearch.model');

const getProfile = async (req, res) => {
  try {
    // The user ID is available from the 'authenticateToken' middleware
    const userId = req.user.id;
    
    // Find user by ID. The password will be excluded by the default scope.
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' }
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
      message: 'User profile retrieved successfully.'
    });

  } catch (error) {
    console.error('Get Profile Error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' }
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find the user in the database
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' }
      });
    }
    
    // Update the user with the data from the request body
    // Sequelize's update method intelligently handles only the fields present
    await user.update(req.body);

    return res.status(200).json({
      success: true,
      data: user,
      message: 'User profile updated successfully.'
    });

  } catch (error) {
    console.error('Update Profile Error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' }
    });
  }
};

const getPreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    // We only need the preferences field, so we can make the query more efficient.
    const user = await User.findByPk(userId, {
      attributes: ['preferences']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' }
      });
    }
    
    return res.status(200).json({
      success: true,
      data: user.preferences, // Return the preferences object directly
      message: 'User preferences retrieved successfully.'
    });

  } catch (error) {
    console.error('Get Preferences Error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' }
    });
  }
};

const updatePreferences = async (req, res) => {
  try {
    const userId = req.user.id;
    const newPreferences = req.body;
    
    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' }
      });
    }
    
    // Merge new preferences with existing ones
    const updatedPreferences = { ...user.preferences, ...newPreferences };

    await user.update({ preferences: updatedPreferences });

    return res.status(200).json({
      success: true,
      data: user.preferences,
      message: 'User preferences updated successfully.'
    });

  } catch (error) {
    console.error('Update Preferences Error:', error);
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' }
    });
  }
};

// NEW: Add getRecentSearches
const getRecentSearches = async (req, res) => {
  try {
    const searches = await UserRecentSearch.findAll({
      where: { user_id: req.user.id },
      order: [['searched_at', 'DESC']],
      limit: 10, // Limit to the 10 most recent searches
    });
    return res.status(200).json({ success: true, data: searches });
  } catch (error) { /* ... */ }
};

// NEW: Add deleteRecentSearch
const deleteRecentSearch = async (req, res) => {
  try {
    const { id } = req.params;
    
    const search = await UserRecentSearch.findOne({
      where: {
        id: id,
        user_id: req.user.id // IMPORTANT: Ensure users can only delete their own searches
      }
    });

    if (!search) {
      return res.status(404).json({ success: false, error: { message: 'Search history not found or you do not have permission to delete it.' }});
    }
    
    await search.destroy();
    
    return res.status(204).send(); // 204 No Content is appropriate for a successful delete
  } catch (error) { /* ... */ }
};



module.exports = { 
    getProfile, 
    updateProfile, 
    getPreferences, 
    updatePreferences, 
    getRecentSearches, 
    deleteRecentSearch
};