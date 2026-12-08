/**
 * In-memory Event Data Store
 * Stores event information including details, participants, and organizer
 */

class EventModel {
  constructor() {
    this.events = [];
    this.currentId = 1;
  }

  /**
   * Create a new event
   * @param {Object} eventData - Event data
   * @returns {Object} Created event
   */
  create(eventData) {
    const event = {
      id: this.currentId++,
      title: eventData.title,
      description: eventData.description,
      date: eventData.date,
      time: eventData.time,
      duration: eventData.duration, // in minutes
      maxParticipants: eventData.maxParticipants || null,
      organizerId: eventData.organizerId,
      participants: [], // Array of user IDs
      status: 'upcoming', // upcoming, ongoing, completed, cancelled
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.events.push(event);
    return event;
  }

  /**
   * Find event by ID
   * @param {number} id - Event ID
   * @returns {Object|null} Event object or null
   */
  findById(id) {
    return this.events.find(event => event.id === id);
  }

  /**
   * Get all events
   * @returns {Array} Array of events
   */
  findAll() {
    return this.events;
  }

  /**
   * Get events by organizer ID
   * @param {number} organizerId - Organizer user ID
   * @returns {Array} Array of events
   */
  findByOrganizer(organizerId) {
    return this.events.filter(event => event.organizerId === organizerId);
  }

  /**
   * Get upcoming events
   * @returns {Array} Array of upcoming events
   */
  findUpcoming() {
    const now = new Date();
    return this.events.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= now && event.status === 'upcoming';
    });
  }

  /**
   * Update an event
   * @param {number} id - Event ID
   * @param {Object} updateData - Data to update
   * @returns {Object|null} Updated event or null
   */
  update(id, updateData) {
    const event = this.findById(id);
    if (!event) return null;

    // Update allowed fields
    const allowedFields = ['title', 'description', 'date', 'time', 'duration', 'maxParticipants', 'status'];
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        event[field] = updateData[field];
      }
    });

    event.updatedAt = new Date().toISOString();
    return event;
  }

  /**
   * Delete an event
   * @param {number} id - Event ID
   * @returns {boolean} Success status
   */
  delete(id) {
    const index = this.events.findIndex(event => event.id === id);
    if (index === -1) return false;
    
    this.events.splice(index, 1);
    return true;
  }

  /**
   * Add participant to event
   * @param {number} eventId - Event ID
   * @param {number} userId - User ID
   * @returns {Object} Result with success status and message
   */
  addParticipant(eventId, userId) {
    const event = this.findById(eventId);
    if (!event) {
      return { success: false, message: 'Event not found' };
    }

    // Check if already registered
    if (event.participants.includes(userId)) {
      return { success: false, message: 'Already registered for this event' };
    }

    // Check if event is full
    if (event.maxParticipants && event.participants.length >= event.maxParticipants) {
      return { success: false, message: 'Event is full' };
    }

    event.participants.push(userId);
    event.updatedAt = new Date().toISOString();
    return { success: true, message: 'Successfully registered', event };
  }

  /**
   * Remove participant from event
   * @param {number} eventId - Event ID
   * @param {number} userId - User ID
   * @returns {boolean} Success status
   */
  removeParticipant(eventId, userId) {
    const event = this.findById(eventId);
    if (!event) return false;

    const index = event.participants.indexOf(userId);
    if (index === -1) return false;

    event.participants.splice(index, 1);
    event.updatedAt = new Date().toISOString();
    return true;
  }

  /**
   * Get events by participant ID
   * @param {number} userId - User ID
   * @returns {Array} Array of events user is registered for
   */
  findByParticipant(userId) {
    return this.events.filter(event => event.participants.includes(userId));
  }

  /**
   * Check if user is participant
   * @param {number} eventId - Event ID
   * @param {number} userId - User ID
   * @returns {boolean} True if user is participant
   */
  isParticipant(eventId, userId) {
    const event = this.findById(eventId);
    return event ? event.participants.includes(userId) : false;
  }

  /**
   * Clear all events (useful for testing)
   */
  clear() {
    this.events = [];
    this.currentId = 1;
  }
}

// Export singleton instance
module.exports = new EventModel();
