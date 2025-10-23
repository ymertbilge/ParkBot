const express = require('express');
const { body, param, query } = require('express-validator');
const parkingController = require('../controllers/parkingController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/parking
 * @desc    Create new parking spot
 * @access  Private (Owner/Admin)
 */
router.post(
  '/',
  authenticate,
  authorize('owner', 'admin'),
  [
    body('title').notEmpty().withMessage('Başlık gerekli'),
    body('address').notEmpty().withMessage('Adres gerekli'),
    body('city').notEmpty().withMessage('Şehir gerekli'),
    body('latitude')
      .isFloat({ min: -90, max: 90 })
      .withMessage('Geçerli enlem girin'),
    body('longitude')
      .isFloat({ min: -180, max: 180 })
      .withMessage('Geçerli boylam girin'),
    body('total_spots')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Toplam alan sayısı en az 1 olmalı')
  ],
  validate,
  parkingController.createParkingSpot
);

/**
 * @route   GET /api/parking
 * @desc    Get parking spots with filters
 * @access  Public
 */
router.get(
  '/',
  [
    query('latitude').optional().isFloat().withMessage('Geçersiz enlem'),
    query('longitude').optional().isFloat().withMessage('Geçersiz boylam'),
    query('radius').optional().isFloat({ min: 0 }).withMessage('Geçersiz yarıçap'),
    query('page').optional().isInt({ min: 1 }).withMessage('Geçersiz sayfa'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Geçersiz limit')
  ],
  validate,
  parkingController.getParkingSpots
);

/**
 * @route   GET /api/parking/my-spots
 * @desc    Get owner's parking spots
 * @access  Private (Owner/Admin)
 */
router.get(
  '/my-spots',
  authenticate,
  authorize('owner', 'admin'),
  parkingController.getMyParkingSpots
);

/**
 * @route   GET /api/parking/:id
 * @desc    Get single parking spot
 * @access  Public
 */
router.get(
  '/:id',
  [param('id').isUUID().withMessage('Geçersiz otopark ID')],
  validate,
  optionalAuth,
  parkingController.getParkingSpot
);

/**
 * @route   PUT /api/parking/:id
 * @desc    Update parking spot
 * @access  Private (Owner/Admin)
 */
router.put(
  '/:id',
  authenticate,
  [
    param('id').isUUID().withMessage('Geçersiz otopark ID'),
    body('latitude').optional().isFloat({ min: -90, max: 90 }),
    body('longitude').optional().isFloat({ min: -180, max: 180 })
  ],
  validate,
  parkingController.updateParkingSpot
);

/**
 * @route   DELETE /api/parking/:id
 * @desc    Delete parking spot
 * @access  Private (Owner/Admin)
 */
router.delete(
  '/:id',
  authenticate,
  [param('id').isUUID().withMessage('Geçersiz otopark ID')],
  validate,
  parkingController.deleteParkingSpot
);

/**
 * @route   GET /api/parking/:id/availability
 * @desc    Check parking availability
 * @access  Public
 */
router.get(
  '/:id/availability',
  [
    param('id').isUUID().withMessage('Geçersiz otopark ID'),
    query('start_time').isISO8601().withMessage('Geçersiz başlangıç zamanı'),
    query('end_time').isISO8601().withMessage('Geçersiz bitiş zamanı')
  ],
  validate,
  parkingController.checkAvailability
);

module.exports = router;

