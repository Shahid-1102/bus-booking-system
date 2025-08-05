const Place = require('../api/models/place.model');
const Route = require('../api/models/route.model');
const RoutePopularity = require('../api/models/routePopularity.model');
const Operator = require('../api/models/operator.model');
const Bus = require('../api/models/bus.model');
const Schedule = require('../api/models/schedule.model');
const Seat = require('../api/models/seat.model');

// --- Define Associations ---
// A Route has a starting place and an ending place.
// We must use an alias because there are two associations to the same Place model.
Route.belongsTo(Place, { as: 'startPlace', foreignKey: 'start_place_id' });
Route.belongsTo(Place, { as: 'endPlace', foreignKey: 'end_place_id' });

// A Route has one set of popularity stats
Route.hasOne(RoutePopularity, { foreignKey: 'route_id' });
RoutePopularity.belongsTo(Route, { foreignKey: 'route_id' });

// A Bus belongs to an Operator
Bus.belongsTo(Operator, { foreignKey: 'operator_id' });
Operator.hasMany(Bus, { foreignKey: 'operator_id' });

// A Schedule belongs to a Bus
Schedule.belongsTo(Bus, { foreignKey: 'bus_id' });
Bus.hasMany(Schedule, { foreignKey: 'bus_id' });

// A Schedule belongs to a Route
Schedule.belongsTo(Route, { foreignKey: 'route_id' });
Route.hasMany(Schedule, { foreignKey: 'route_id' });

// A Schedule has many Seats
Schedule.hasMany(Seat, { foreignKey: 'schedule_id' });
Seat.belongsTo(Schedule, { foreignKey: 'schedule_id' });

module.exports = {}; // Just to keep it clean and modular
