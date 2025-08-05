const request = require('supertest');
const app = require('../server');
const jwt = require('jsonwebtoken');
const { sequelize } = require('../src/config/db');

// Mock the database models to prevent actual DB calls
jest.mock('../src/api/models/booking.model');
jest.mock('../src/api/models/schedule.model');
jest.mock('../src/api/models/seat.model');
const Booking = require('../src/api/models/booking.model');
const Schedule = require('../src/api/models/schedule.model');
const Seat = require('../src/api/models/seat.model');

describe('Booking Endpoints', () => {
  let token;
  
  // Before tests run, create a mock token
  beforeAll(() => {
    token = jwt.sign({ id: 'a1b2c3d4-e5f6-7890-1234-567890abcdef', role: 'USER' }, process.env.JWT_SECRET);
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe('POST /api/bookings/initiate', () => {
    
    it('should initiate a booking successfully', async () => {
      // --- Mocking Setup ---
      // Define what the mocked DB functions should return for this test
      Schedule.findByPk.mockResolvedValue({ id: 1, base_fare: '500.00' });
      Seat.findAll.mockResolvedValue([
        { id: 10, is_booked: false, fare_override: null },
        { id: 11, is_booked: false, fare_override: '550.00' }
      ]);
      Seat.update.mockResolvedValue([1]); // Mock successful update
      Booking.create.mockResolvedValue({
        id: 'mock-booking-id-123',
        total_amount: '1050.00',
        // ... other fields
      });
      // Mock the transaction
      sequelize.transaction = jest.fn().mockImplementation(async (callback) => {
        const t = { commit: jest.fn(), rollback: jest.fn() };
        if (callback) {
          return callback(t);
        }
        return t;
      });

      // --- Test Execution ---
      const res = await request(app)
        .post('/api/bookings/initiate')
        .set('Authorization', `Bearer ${token}`)
        .send({
          schedule_id: 1,
          seat_ids: [10, 11]
        });
      
      // --- Assertions ---
      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('bookingId', 'mock-booking-id-123');
      expect(Booking.create).toHaveBeenCalledWith(expect.objectContaining({
        total_amount: 1050 // Check if calculation is correct
      }), expect.any(Object));
    });
  });
});