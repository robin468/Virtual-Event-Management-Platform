const request = require('supertest');
const app = require('../src/app');
const userModel = require('../src/models/userModel');
const eventModel = require('../src/models/eventModel');

describe('Participant Management Endpoints', () => {
  let organizerToken;
  let attendeeToken;
  let attendee2Token;
  let eventId;

  beforeEach(async () => {
    // Clear data
    userModel.clear();
    eventModel.clear();

    // Create organizer
    const organizerRes = await request(app)
      .post('/api/register')
      .send({
        email: 'organizer@example.com',
        password: 'password123',
        name: 'Event Organizer',
        role: 'organizer'
      });
    organizerToken = organizerRes.body.data.token;

    // Create attendees
    const attendeeRes = await request(app)
      .post('/api/register')
      .send({
        email: 'attendee@example.com',
        password: 'password123',
        name: 'Event Attendee',
        role: 'attendee'
      });
    attendeeToken = attendeeRes.body.data.token;

    const attendee2Res = await request(app)
      .post('/api/register')
      .send({
        email: 'attendee2@example.com',
        password: 'password123',
        name: 'Second Attendee',
        role: 'attendee'
      });
    attendee2Token = attendee2Res.body.data.token;

    // Create an event
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    const eventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${organizerToken}`)
      .send({
        title: 'Test Event',
        description: 'Test event description',
        date: dateStr,
        time: '14:00',
        maxParticipants: 2
      });
    eventId = eventRes.body.data.event.id;
  });

  describe('POST /api/events/:id/register', () => {
    it('should register attendee for event', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Successfully registered');
      expect(response.body.data.event.participants).toHaveLength(1);
      expect(response.body.data.event.participants.length).toBeGreaterThan(0);
    });

    it('should fail to register without authentication', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/register`);

      expect(response.status).toBe(401);
    });

    it('should fail to register twice for same event', async () => {
      // First registration
      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      // Second registration
      const response = await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Already registered');
    });

    it('should fail when event is full', async () => {
      // Fill the event (maxParticipants = 2)
      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendee2Token}`);

      // Create third attendee
      const attendee3Res = await request(app)
        .post('/api/register')
        .send({
          email: 'attendee3@example.com',
          password: 'password123',
          name: 'Third Attendee',
          role: 'attendee'
        });

      // Try to register when full
      const response = await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendee3Res.body.data.token}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('full');
    });

    it('should fail for organizer to register for own event', async () => {
      const response = await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${organizerToken}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('own events');
    });

    it('should fail for non-existent event', async () => {
      const response = await request(app)
        .post('/api/events/9999/register')
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id/register', () => {
    beforeEach(async () => {
      // Register attendee for event
      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    });

    it('should unregister from event', async () => {
      const response = await request(app)
        .delete(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('Successfully unregistered');
    });

    it('should fail to unregister if not registered', async () => {
      const response = await request(app)
        .delete(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendee2Token}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('not registered');
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .delete(`/api/events/${eventId}/register`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/events/my-registrations', () => {
    beforeEach(async () => {
      // Register for event
      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      // Create and register for another event
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 2);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const event2Res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Second Event',
          description: 'Another event',
          date: dateStr,
          time: '15:00'
        });

      await request(app)
        .post(`/api/events/${event2Res.body.data.event.id}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);
    });

    it('should get user\'s registered events', async () => {
      const response = await request(app)
        .get('/api/events/my-registrations')
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data.events).toHaveLength(2);
      expect(response.body.data.events[0]).toHaveProperty('organizer');
    });

    it('should return empty array if no registrations', async () => {
      const response = await request(app)
        .get('/api/events/my-registrations')
        .set('Authorization', `Bearer ${attendee2Token}`);

      expect(response.status).toBe(200);
      expect(response.body.count).toBe(0);
      expect(response.body.data.events).toHaveLength(0);
    });

    it('should fail without authentication', async () => {
      const response = await request(app)
        .get('/api/events/my-registrations');

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/events/:id/participants', () => {
    beforeEach(async () => {
      // Register two attendees
      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendeeToken}`);

      await request(app)
        .post(`/api/events/${eventId}/register`)
        .set('Authorization', `Bearer ${attendee2Token}`);
    });

    it('should get event participants', async () => {
      const response = await request(app)
        .get(`/api/events/${eventId}/participants`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data.participants).toHaveLength(2);
      expect(response.body.data.participants[0]).toHaveProperty('name');
      expect(response.body.data.participants[0]).toHaveProperty('email');
      expect(response.body.data).toHaveProperty('spotsAvailable');
    });

    it('should return empty array for event with no participants', async () => {
      // Create new event
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const newEventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Empty Event',
          description: 'No participants',
          date: dateStr,
          time: '10:00'
        });

      const response = await request(app)
        .get(`/api/events/${newEventRes.body.data.event.id}/participants`);

      expect(response.status).toBe(200);
      expect(response.body.count).toBe(0);
      expect(response.body.data.participants).toHaveLength(0);
    });

    it('should fail for non-existent event', async () => {
      const response = await request(app)
        .get('/api/events/9999/participants');

      expect(response.status).toBe(404);
    });
  });
});
