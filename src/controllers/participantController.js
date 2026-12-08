const eventModel = require('../models/eventModel');
const userModel = require('../models/userModel');
const { sendEventRegistrationEmail } = require('../utils/emailService');

/**
 * Register user for an event
 * POST /api/events/:id/register
 * @access Private (Authenticated users)
 */
const registerForEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const userId = req.user.id;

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

    // Check if user is the organizer
    if (event.organizerId === userId) {
      return res.status(400).json({
        success: false,
        message: 'Organizers cannot register for their own events'
      });
    }

    // Add participant to event
    const result = eventModel.addParticipant(eventId, userId);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    // Update user's registered events
    userModel.addEventRegistration(userId, eventId);

    // Get user details for email
    const user = userModel.findById(userId);

    // Send confirmation email (async operation)
    sendEventRegistrationEmail(user, event)
      .then(() => {
        console.log(`Registration email sent to ${user.email}`);
      })
      .catch(error => {
        console.error('Error sending email:', error.message);
        // Don't fail the registration if email fails
      });

    res.status(200).json({
      success: true,
      message: 'Successfully registered for event. Confirmation email sent.',
      data: { 
        event: result.event,
        registrationConfirmed: true
      }
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering for event',
      error: error.message
    });
  }
};

/**
 * Unregister user from an event
 * DELETE /api/events/:id/register
 * @access Private (Authenticated users)
 */
const unregisterFromEvent = async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const userId = req.user.id;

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

    // Check if user is registered
    if (!eventModel.isParticipant(eventId, userId)) {
      return res.status(400).json({
        success: false,
        message: 'You are not registered for this event'
      });
    }

    // Remove participant from event
    const removed = eventModel.removeParticipant(eventId, userId);

    if (!removed) {
      return res.status(500).json({
        success: false,
        message: 'Error unregistering from event'
      });
    }

    // Update user's registered events
    userModel.removeEventRegistration(userId, eventId);

    res.status(200).json({
      success: true,
      message: 'Successfully unregistered from event'
    });
  } catch (error) {
    console.error('Event unregistration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error unregistering from event',
      error: error.message
    });
  }
};

/**
 * Get user's registered events
 * GET /api/events/my-registrations
 * @access Private (Authenticated users)
 */
const getMyRegistrations = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = userModel.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get all events user is registered for
    const registeredEvents = eventModel.findByParticipant(userId);

    // Enrich with organizer information
    const enrichedEvents = registeredEvents.map(event => {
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
    console.error('Get registrations error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching registrations',
      error: error.message
    });
  }
};

/**
 * Get participants of an event
 * GET /api/events/:id/participants
 * @access Public
 */
const getEventParticipants = async (req, res) => {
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

    // Get participant details
    const participants = event.participants.map(participantId => {
      const participant = userModel.findById(participantId);
      return participant ? {
        id: participant.id,
        name: participant.name,
        email: participant.email
      } : null;
    }).filter(p => p !== null);

    res.status(200).json({
      success: true,
      count: participants.length,
      maxParticipants: event.maxParticipants,
      data: { 
        participants,
        spotsAvailable: event.maxParticipants 
          ? event.maxParticipants - participants.length 
          : 'unlimited'
      }
    });
  } catch (error) {
    console.error('Get participants error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching participants',
      error: error.message
    });
  }
};

module.exports = {
  registerForEvent,
  unregisterFromEvent,
  getMyRegistrations,
  getEventParticipants
};
