const request = require('supertest');
const app = require('../src/app');
const userModel = require('../src/models/userModel');
const eventModel = require('../src/models/eventModel');

describe('Event Endpoints', () => {
  let organizerToken;
  let attendeeToken;
  let organizerId;
  let attendeeId;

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
    organizerId = organizerRes.body.data.user.id;

    // Create attendee
    const attendeeRes = await request(app)
      .post('/api/register')
      .send({
        email: 'attendee@example.com',
        password: 'password123',
        name: 'Event Attendee',
        role: 'attendee'
      });
    attendeeToken = attendeeRes.body.data.token;
    attendeeId = attendeeRes.body.data.user.id;
  });

  describe('POST /api/events', () => {
    it('should create event as organizer', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Test Event',
          description: 'This is a test event description',
          date: dateStr,
          time: '14:00',
          duration: 60,
          maxParticipants: 50
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event.title).toBe('Test Event');
      expect(response.body.data.event.organizerId).toBe(organizerId);
    });

    it('should fail to create event as attendee', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${attendeeToken}`)
        .send({
          title: 'Test Event',
          description: 'This is a test event',
          date: dateStr,
          time: '14:00'
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });

    it('should fail without authentication', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .send({
          title: 'Test Event',
          description: 'This is a test event',
          date: dateStr,
          time: '14:00'
        });

      expect(response.status).toBe(401);
    });

    it('should fail with past date', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const dateStr = yesterday.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Test Event',
          description: 'This is a test event',
          date: dateStr,
          time: '14:00'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should fail with invalid time format', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Test Event',
          description: 'This is a test event',
          date: dateStr,
          time: '25:00' // Invalid
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    beforeEach(async () => {
      // Create test events
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Event 1',
          description: 'First test event',
          date: dateStr,
          time: '10:00'
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Event 2',
          description: 'Second test event',
          date: dateStr,
          time: '14:00'
        });
    });

    it('should get all events', async () => {
      const response = await request(app)
        .get('/api/events');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data.events).toHaveLength(2);
      expect(response.body.data.events[0]).toHaveProperty('organizer');
    });

    it('should get upcoming events', async () => {
      const response = await request(app)
        .get('/api/events/upcoming');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.events).toBeInstanceOf(Array);
    });
  });

  describe('GET /api/events/:id', () => {
    let eventId;

    beforeEach(async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Test Event',
          description: 'Test event description',
          date: dateStr,
          time: '14:00'
        });
      eventId = response.body.data.event.id;
    });

    it('should get event by ID', async () => {
      const response = await request(app)
        .get(`/api/events/${eventId}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event.id).toBe(eventId);
      expect(response.body.data.event.title).toBe('Test Event');
    });

    it('should return 404 for non-existent event', async () => {
      const response = await request(app)
        .get('/api/events/9999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/events/:id', () => {
    let eventId;

    beforeEach(async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Test Event',
          description: 'Test description',
          date: dateStr,
          time: '14:00'
        });
      eventId = response.body.data.event.id;
    });

    it('should update own event as organizer', async () => {
      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Updated Event Title',
          description: 'Updated description'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.event.title).toBe('Updated Event Title');
    });

    it('should fail to update someone else\'s event', async () => {
      // Create another organizer
      const otherOrganizerRes = await request(app)
        .post('/api/register')
        .send({
          email: 'other@example.com',
          password: 'password123',
          name: 'Other Organizer',
          role: 'organizer'
        });

      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${otherOrganizerRes.body.data.token}`)
        .send({
          title: 'Hacked Title'
        });

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/events/:id', () => {
    let eventId;

    beforeEach(async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'Test Event',
          description: 'Test description',
          date: dateStr,
          time: '14:00'
        });
      eventId = response.body.data.event.id;
    });

    it('should delete own event as organizer', async () => {
      const response = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${organizerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify event is deleted
      const getResponse = await request(app)
        .get(`/api/events/${eventId}`);
      expect(getResponse.status).toBe(404);
    });

    it('should fail to delete someone else\'s event', async () => {
      const otherOrganizerRes = await request(app)
        .post('/api/register')
        .send({
          email: 'other@example.com',
          password: 'password123',
          name: 'Other Organizer',
          role: 'organizer'
        });

      const response = await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${otherOrganizerRes.body.data.token}`);

      expect(response.status).toBe(403);
    });
  });

  describe('GET /api/events/my-events', () => {
    beforeEach(async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'My Event 1',
          description: 'First event',
          date: dateStr,
          time: '10:00'
        });

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${organizerToken}`)
        .send({
          title: 'My Event 2',
          description: 'Second event',
          date: dateStr,
          time: '14:00'
        });
    });

    it('should get organizer\'s events', async () => {
      const response = await request(app)
        .get('/api/events/my-events')
        .set('Authorization', `Bearer ${organizerToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data.events).toHaveLength(2);
    });

    it('should fail for attendees', async () => {
      const response = await request(app)
        .get('/api/events/my-events')
        .set('Authorization', `Bearer ${attendeeToken}`);

      expect(response.status).toBe(403);
    });
  });
});
