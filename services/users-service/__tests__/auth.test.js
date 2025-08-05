const request = require('supertest');
const app = require('../server'); // Import the exported app
const { sequelize } = require('../src/config/db');
const User = require('../src/api/models/user.model');

// This block runs before any tests in this file
beforeAll(async () => {
  // Make sure the DB is connected before tests run
  await sequelize.authenticate();
});

// This block runs after all tests in this file complete
afterAll(async () => {
  // Clean up created test data
  await User.destroy({ where: { email: 'test.user@example.com' } });
  await sequelize.close(); // Close the database connection
});

describe('Auth Endpoints', () => {
  describe('POST /api/auth/register', () => {
    
    it('should register a new user successfully with valid data', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          full_name: 'Test User',
          email: 'test.user@example.com',
          password: 'password123',
        });
      
      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.email).toBe('test.user@example.com');
      expect(res.body.data.password).toBeUndefined(); // Ensure password is not returned
    });

    it('should fail to register a user with an already existing email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          full_name: 'Another User',
          email: 'test.user@example.com', // Same email as the test above
          password: 'password123',
        });

      expect(res.statusCode).toEqual(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('CONFLICT');
    });

    it('should fail with a validation error for missing password', async () => {
        const res = await request(app)
          .post('/api/auth/register')
          .send({
            full_name: 'Test User No Pass',
            email: 'nopass@example.com',
          });

        expect(res.statusCode).toEqual(400);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});