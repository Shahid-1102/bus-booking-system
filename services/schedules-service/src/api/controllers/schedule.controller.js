const { Schedule, Bus, Operator, Route, Place } = require('../models');

const getScheduleById = async (req, res) => {
    try {
        const schedule = await Schedule.findByPk(req.params.id, {
            include: [
                { model: Bus, include: [{ model: Operator, attributes: ['id', 'name'] }] },
                { model: Route, include: [
                    { model: Place, as: 'startPlace' }, { model: Place, as: 'endPlace' }
                ]}
            ]
        });
        if (!schedule) return res.status(404).json({ success: false, error: { message: 'Schedule not found.' } });
        return res.status(200).json({ success: true, data: schedule });
    } catch (error) {
        return res.status(500).json({ success: false, error: { message: 'Internal Server Error' } });
    }
};
module.exports = { getScheduleById };