/**
 * In-memory User Data Store
 * Stores user information including authentication credentials and roles
 */

class UserModel {
  constructor() {
    this.users = [];
    this.currentId = 1;
  }

  /**
   * Create a new user
   * @param {Object} userData - User data containing email, password, name, role
   * @returns {Object} Created user (without password)
   */
  create(userData) {
    const user = {
      id: this.currentId++,
      email: userData.email,
      password: userData.password, // Should be hashed before storing
      name: userData.name,
      role: userData.role || 'attendee', // 'organizer' or 'attendee'
      createdAt: new Date().toISOString(),
      registeredEvents: [] // Array of event IDs
    };
    
    this.users.push(user);
    return this.sanitizeUser(user);
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Object|null} User object or null
   */
  findByEmail(email) {
    return this.users.find(user => user.email.toLowerCase() === email.toLowerCase());
  }

  /**
   * Find user by ID
   * @param {number} id - User ID
   * @returns {Object|null} User object or null
   */
  findById(id) {
    return this.users.find(user => user.id === id);
  }

  /**
   * Get all users (without passwords)
   * @returns {Array} Array of sanitized users
   */
  findAll() {
    return this.users.map(user => this.sanitizeUser(user));
  }

  /**
   * Update user's registered events
   * @param {number} userId - User ID
   * @param {number} eventId - Event ID to add
   * @returns {boolean} Success status
   */
  addEventRegistration(userId, eventId) {
    const user = this.findById(userId);
    if (!user) return false;
    
    if (!user.registeredEvents.includes(eventId)) {
      user.registeredEvents.push(eventId);
    }
    return true;
  }

  /**
   * Remove event registration
   * @param {number} userId - User ID
   * @param {number} eventId - Event ID to remove
   * @returns {boolean} Success status
   */
  removeEventRegistration(userId, eventId) {
    const user = this.findById(userId);
    if (!user) return false;
    
    user.registeredEvents = user.registeredEvents.filter(id => id !== eventId);
    return true;
  }

  /**
   * Check if email already exists
   * @param {string} email - Email to check
   * @returns {boolean} True if exists
   */
  emailExists(email) {
    return this.users.some(user => user.email.toLowerCase() === email.toLowerCase());
  }

  /**
   * Remove password from user object
   * @param {Object} user - User object
   * @returns {Object} User without password
   */
  sanitizeUser(user) {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Clear all users (useful for testing)
   */
  clear() {
    this.users = [];
    this.currentId = 1;
  }
}

// Export singleton instance
module.exports = new UserModel();
