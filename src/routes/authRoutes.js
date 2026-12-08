const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { registerValidation, loginValidation, handleValidationErrors } = require('../utils/validators');
const { authenticate } = require('../middleware/authMiddleware');

/**
 * @route   POST /api/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', 
  registerValidation, 
  handleValidationErrors, 
  authController.register
);

/**
 * @route   POST /api/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', 
  loginValidation, 
  handleValidationErrors, 
  authController.login
);

/**
 * @route   GET /api/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', 
  authenticate, 
  authController.getProfile
);

module.exports = router;
