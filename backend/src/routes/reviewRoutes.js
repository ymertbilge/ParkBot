const express = require('express');
const { body, param, query } = require('express-validator');
const reviewController = require('../controllers/reviewController');
const { authenticate, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/reviews
 * @desc    Create review
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  [
    body('booking_id').isUUID().withMessage('Geçersiz rezervasyon ID'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Puan 1-5 arasında olmalı'),
    body('cleanliness_rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Temizlik puanı 1-5 arasında olmalı'),
    body('security_rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Güvenlik puanı 1-5 arasında olmalı'),
    body('accessibility_rating')
      .optional()
      .isInt({ min: 1, max: 5 })
      .withMessage('Erişilebilirlik puanı 1-5 arasında olmalı')
  ],
  validate,
  reviewController.createReview
);

/**
 * @route   GET /api/reviews/parking/:parking_spot_id
 * @desc    Get reviews for parking spot
 * @access  Public
 */
router.get(
  '/parking/:parking_spot_id',
  [
    param('parking_spot_id').isUUID().withMessage('Geçersiz otopark ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Geçersiz sayfa'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Geçersiz limit')
  ],
  validate,
  reviewController.getParkingReviews
);

/**
 * @route   GET /api/reviews/my-reviews
 * @desc    Get user's reviews
 * @access  Private
 */
router.get(
  '/my-reviews',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Geçersiz sayfa'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Geçersiz limit')
  ],
  validate,
  reviewController.getMyReviews
);

/**
 * @route   POST /api/reviews/:id/reply
 * @desc    Reply to review (owner only)
 * @access  Private (Owner/Admin)
 */
router.post(
  '/:id/reply',
  authenticate,
  authorize('owner', 'admin'),
  [
    param('id').isUUID().withMessage('Geçersiz yorum ID'),
    body('owner_reply').notEmpty().withMessage('Yanıt gerekli')
  ],
  validate,
  reviewController.replyToReview
);

module.exports = router;

