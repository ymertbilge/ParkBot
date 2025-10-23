const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post(
  '/register',
  authLimiter,
  [
    body('email').isEmail().withMessage('Geçerli bir e-posta adresi girin'),
    body('phone').notEmpty().withMessage('Telefon numarası gerekli'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Şifre en az 6 karakter olmalı'),
    body('first_name').notEmpty().withMessage('Ad gerekli'),
    body('last_name').notEmpty().withMessage('Soyad gerekli'),
    body('role').optional().isIn(['customer', 'owner']).withMessage('Geçersiz rol')
  ],
  validate,
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Geçerli bir e-posta adresi girin'),
    body('password').notEmpty().withMessage('Şifre gerekli')
  ],
  validate,
  authController.login
);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/profile', authenticate, authController.getProfile);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  '/profile',
  authenticate,
  [
    body('first_name').optional().notEmpty().withMessage('Ad boş olamaz'),
    body('last_name').optional().notEmpty().withMessage('Soyad boş olamaz')
  ],
  validate,
  authController.updateProfile
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post(
  '/change-password',
  authenticate,
  [
    body('current_password').notEmpty().withMessage('Mevcut şifre gerekli'),
    body('new_password')
      .isLength({ min: 6 })
      .withMessage('Yeni şifre en az 6 karakter olmalı')
  ],
  validate,
  authController.changePassword
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post(
  '/refresh',
  [body('refresh_token').notEmpty().withMessage('Refresh token gerekli')],
  validate,
  authController.refreshToken
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', authenticate, authController.logout);

module.exports = router;

