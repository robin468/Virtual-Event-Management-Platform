const eventModel = require('../models/eventModel');
const userModel = require('../models/userModel');

/**
 * Create a new event
 * POST /api/events
 * @access Private (Organizers only)
 */
const createEvent = async (req, res) => {
  try {
    const { title, description, date, time, duration, maxParticipants } = req.body;

    // Create event with organizer ID from authenticated user
    const event = eventModel.create({
      title,
      description,
      date,
      time,
      duration,
      maxParticipants,
      organizerId: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: { event }
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating event',
      error: error.message
    });
  }
};

/**
 * Get all events
 * GET /api/events
 * @access Public
 */
const getAllEvents = async (req, res) => {
  try {
    const events = eventModel.findAll();

    // Enrich events with organizer information
    const enrichedEvents = events.map(event => {
      const organizer = userModel.findById(event.organizerId);
      return {
        ...event,
        organizer: organizer ? {
          id: organizer.id,
          name: organizer.name,
          email: organizer.email
        } : null
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedEvents.length,
      data: { events: enrichedEvents }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message
    });
  }
};

/**
 * Get single event by ID
 * GET /api/events/:id
 * @access Public
 */
const getEventById = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }

    const event = eventModel.findById(eventId);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Add organizer information
    const organizer = userModel.findById(event.organizerId);
    const enrichedEvent = {
      ...event,
      organizer: organizer ? {
        id: organizer.id,
        name: organizer.name,
        email: organizer.email
      } : null,
      participantDetails: event.participants.map(participantId => {
        const participant = userModel.findById(participantId);
        return participant ? {
          id: participant.id,
          name: participant.name,
          email: participant.email
        } : null;
      }).filter(p => p !== null)
    };

    res.status(200).json({
      success: true,
      data: { event: enrichedEvent }
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching event',
      error: error.message
    });
  }
};

/**
 * Get upcoming events
 * GET /api/events/upcoming
 * @access Public
 */
const getUpcomingEvents = async (req, res) => {
  try {
    const events = eventModel.findUpcoming();

    const enrichedEvents = events.map(event => {
      const organizer = userModel.findById(event.organizerId);
      return {
        ...event,
        organizer: organizer ? {
          id: organizer.id,
          name: organizer.name,
          email: organizer.email
        } : null
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedEvents.length,
      data: { events: enrichedEvents }
    });
  } catch (error) {
    console.error('Get upcoming events error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming events',
      error: error.message
    });
  }
};

/**
 * Get events organized by current user
 * GET /api/events/my-events
 * @access Private (Organizers)
 */
const getMyEvents = async (req, res) => {
  try {
    const events = eventModel.findByOrganizer(req.user.id);

    res.status(200).json({
      success: true,
      count: events.length,
      data: { events }
    });
  } catch (error) {
    console.error('Get my events error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your events',
      error: error.message
    });
  }
};

/**
 * Update an event
 * PUT /api/events/:id
 * @access Private (Event organizer only)
 */
const updateEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }

    const { title, description, date, time, duration, maxParticipants, status } = req.body;

    // Update event
    const updatedEvent = eventModel.update(eventId, {
      title,
      description,
      date,
      time,
      duration,
      maxParticipants,
      status
    });

    if (!updatedEvent) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: { event: updatedEvent }
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating event',
      error: error.message
    });
  }
};

/**
 * Delete an event
 * DELETE /api/events/:id
 * @access Private (Event organizer only)
 */
const deleteEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID'
      });
    }

    const event = eventModel.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Remove event from all registered users
    event.participants.forEach(userId => {
      userModel.removeEventRegistration(userId, eventId);
    });

    // Delete event
    const deleted = eventModel.delete(eventId);

    if (!deleted) {
      return res.status(500).json({
        success: false,
        message: 'Error deleting event'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting event',
      error: error.message
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  getUpcomingEvents,
  getMyEvents,
  updateEvent,
  deleteEvent
};
