const express = require('express');
const { body, param, query } = require('express-validator');
const bookingController = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/bookings
 * @desc    Create new booking
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  [
    body('parking_spot_id').isUUID().withMessage('Geçersiz otopark ID'),
    body('start_time').isISO8601().withMessage('Geçersiz başlangıç zamanı'),
    body('end_time').isISO8601().withMessage('Geçersiz bitiş zamanı'),
    body('vehicle_id').optional().isUUID().withMessage('Geçersiz araç ID')
  ],
  validate,
  bookingController.createBooking
);

/**
 * @route   GET /api/bookings/my-bookings
 * @desc    Get user's bookings
 * @access  Private
 */
router.get(
  '/my-bookings',
  authenticate,
  [
    query('status')
      .optional()
      .isIn(['pending', 'confirmed', 'active', 'completed', 'cancelled', 'refunded'])
      .withMessage('Geçersiz durum'),
    query('page').optional().isInt({ min: 1 }).withMessage('Geçersiz sayfa'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Geçersiz limit')
  ],
  validate,
  bookingController.getMyBookings
);

/**
 * @route   GET /api/bookings/owner-bookings
 * @desc    Get bookings for parking owner
 * @access  Private (Owner/Admin)
 */
router.get(
  '/owner-bookings',
  authenticate,
  authorize('owner', 'admin'),
  [
    query('status')
      .optional()
      .isIn(['pending', 'confirmed', 'active', 'completed', 'cancelled', 'refunded'])
      .withMessage('Geçersiz durum'),
    query('parking_spot_id').optional().isUUID().withMessage('Geçersiz otopark ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Geçersiz sayfa'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Geçersiz limit')
  ],
  validate,
  bookingController.getOwnerBookings
);

/**
 * @route   GET /api/bookings/:id
 * @desc    Get booking details
 * @access  Private
 */
router.get(
  '/:id',
  authenticate,
  [param('id').isUUID().withMessage('Geçersiz rezervasyon ID')],
  validate,
  bookingController.getBooking
);

/**
 * @route   POST /api/bookings/:id/cancel
 * @desc    Cancel booking
 * @access  Private
 */
router.post(
  '/:id/cancel',
  authenticate,
  [
    param('id').isUUID().withMessage('Geçersiz rezervasyon ID'),
    body('cancellation_reason').optional().isString()
  ],
  validate,
  bookingController.cancelBooking
);

/**
 * @route   POST /api/bookings/:id/confirm
 * @desc    Confirm booking arrival
 * @access  Private (Owner/Admin)
 */
router.post(
  '/:id/confirm',
  authenticate,
  authorize('owner', 'admin'),
  [param('id').isUUID().withMessage('Geçersiz rezervasyon ID')],
  validate,
  bookingController.confirmBooking
);

/**
 * @route   POST /api/bookings/:id/complete
 * @desc    Complete booking
 * @access  Private (Owner/Admin)
 */
router.post(
  '/:id/complete',
  authenticate,
  authorize('owner', 'admin'),
  [param('id').isUUID().withMessage('Geçersiz rezervasyon ID')],
  validate,
  bookingController.completeBooking
);

module.exports = router;

