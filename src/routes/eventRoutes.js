const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const participantController = require('../controllers/participantController');
const { 
  authenticate, 
  authorizeOrganizer, 
  authorizeEventOwner 
} = require('../middleware/authMiddleware');
const { 
  createEventValidation, 
  updateEventValidation, 
  handleValidationErrors 
} = require('../utils/validators');
const eventModel = require('../models/eventModel');

/**
 * @route   GET /api/events
 * @desc    Get all events
 * @access  Public
 */
router.get('/', eventController.getAllEvents);

/**
 * @route   GET /api/events/upcoming
 * @desc    Get upcoming events
 * @access  Public
 * Note: This must come before /:id to avoid matching "upcoming" as an ID
 */
router.get('/upcoming', eventController.getUpcomingEvents);

/**
 * @route   GET /api/events/my-events
 * @desc    Get events organized by current user
 * @access  Private (Organizers)
 */
router.get('/my-events', 
  authenticate, 
  authorizeOrganizer, 
  eventController.getMyEvents
);

/**
 * @route   GET /api/events/my-registrations
 * @desc    Get events user is registered for
 * @access  Private (Authenticated users)
 */
router.get('/my-registrations', 
  authenticate, 
  participantController.getMyRegistrations
);

/**
 * @route   GET /api/events/:id
 * @desc    Get single event by ID
 * @access  Public
 */
router.get('/:id', eventController.getEventById);

/**
 * @route   POST /api/events
 * @desc    Create a new event
 * @access  Private (Organizers only)
 */
router.post('/', 
  authenticate, 
  authorizeOrganizer, 
  createEventValidation, 
  handleValidationErrors, 
  eventController.createEvent
);

/**
 * @route   PUT /api/events/:id
 * @desc    Update an event
 * @access  Private (Event organizer only)
 */
router.put('/:id', 
  authenticate, 
  authorizeEventOwner(eventModel), 
  updateEventValidation, 
  handleValidationErrors, 
  eventController.updateEvent
);

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete an event
 * @access  Private (Event organizer only)
 */
router.delete('/:id', 
  authenticate, 
  authorizeEventOwner(eventModel), 
  eventController.deleteEvent
);

/**
 * @route   POST /api/events/:id/register
 * @desc    Register for an event
 * @access  Private (Authenticated users)
 */
router.post('/:id/register', 
  authenticate, 
  participantController.registerForEvent
);

/**
 * @route   DELETE /api/events/:id/register
 * @desc    Unregister from an event
 * @access  Private (Authenticated users)
 */
router.delete('/:id/register', 
  authenticate, 
  participantController.unregisterFromEvent
);

/**
 * @route   GET /api/events/:id/participants
 * @desc    Get participants of an event
 * @access  Public
 */
router.get('/:id/participants', 
  participantController.getEventParticipants
);

module.exports = router;
