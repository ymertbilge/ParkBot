const express = require('express');
const { body, param, query } = require('express-validator');
const favoriteController = require('../controllers/favoriteController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

/**
 * @route   POST /api/favorites
 * @desc    Add to favorites
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  [body('parking_spot_id').isUUID().withMessage('Geçersiz otopark ID')],
  validate,
  favoriteController.addFavorite
);

/**
 * @route   GET /api/favorites
 * @desc    Get user's favorites
 * @access  Private
 */
router.get(
  '/',
  authenticate,
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Geçersiz sayfa'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Geçersiz limit')
  ],
  validate,
  favoriteController.getFavorites
);

/**
 * @route   GET /api/favorites/:parking_spot_id/check
 * @desc    Check if favorited
 * @access  Private
 */
router.get(
  '/:parking_spot_id/check',
  authenticate,
  [param('parking_spot_id').isUUID().withMessage('Geçersiz otopark ID')],
  validate,
  favoriteController.checkFavorite
);

/**
 * @route   DELETE /api/favorites/:parking_spot_id
 * @desc    Remove from favorites
 * @access  Private
 */
router.delete(
  '/:parking_spot_id',
  authenticate,
  [param('parking_spot_id').isUUID().withMessage('Geçersiz otopark ID')],
  validate,
  favoriteController.removeFavorite
);

module.exports = router;

