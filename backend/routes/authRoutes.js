/**
 * Authentication Routes
 * Handles user registration and login endpoints
 */

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, logout, getMe, getStatus } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validator');

/**
 * Validation rules for registration
 */
const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

/**
 * Validation rules for login
 */
const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', registerValidation, validate, register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginValidation, validate, login);

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, getMe);

// @route   GET /api/auth/status
// @desc    Check authentication status
// @access  Public
router.get('/status', getStatus);

// @route   POST /api/auth/logout
// @desc    Logout user by clearing auth cookie
// @access  Public
router.post('/logout', logout);

module.exports = router;

