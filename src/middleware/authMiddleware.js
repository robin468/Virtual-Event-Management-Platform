const { verifyToken } = require('../utils/authUtils');
const userModel = require('../models/userModel');

/**
 * Middleware to authenticate users using JWT token
 * Verifies token and attaches user info to request object
 */
const authenticate = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided or invalid format. Use Bearer token.'
      });
    }

    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }

    // Verify user still exists
    const user = userModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists'
      });
    }

    // Attach user info to request
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
};

/**
 * Middleware to authorize only organizers
 * Must be used after authenticate middleware
 */
const authorizeOrganizer = (req, res, next) => {
  if (req.user.role !== 'organizer') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. This action requires organizer role.'
    });
  }
  next();
};

/**
 * Middleware to authorize event owner or admin
 * Checks if the user is the organizer of a specific event
 * Must be used after authenticate middleware
 */
const authorizeEventOwner = (eventModel) => {
  return (req, res, next) => {
    try {
      const eventId = parseInt(req.params.id);
      const event = eventModel.findById(eventId);

      if (!event) {
        return res.status(404).json({
          success: false,
          message: 'Event not found'
        });
      }

      // Check if user is the event organizer
      if (event.organizerId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You are not the organizer of this event.'
        });
      }

      // Attach event to request for use in controller
      req.event = event;
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({
        success: false,
        message: 'Authorization failed',
        error: error.message
      });
    }
  };
};

/**
 * Middleware to check if user has specific role(s)
 * @param {string|Array} roles - Role or array of roles to check
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  authorizeOrganizer,
  authorizeEventOwner,
  authorizeRoles
};
