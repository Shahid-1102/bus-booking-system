const User = require('../api/models/user.model');
const UserRecentSearch = require('../api/models/userRecentSearch.model');
const Route = require('../api/models/route.model');

// --- Define Associations ---
User.hasMany(UserRecentSearch, { foreignKey: 'user_id' });
UserRecentSearch.belongsTo(User, { foreignKey: 'user_id' });

// A search belongs to a route
UserRecentSearch.belongsTo(Route, { foreignKey: 'route_id' });
// A route can have many searches
Route.hasMany(UserRecentSearch, { foreignKey: 'route_id' });

module.exports = {}; // Just to keep it clean and modular
