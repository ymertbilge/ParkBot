const express = require('express');
const { body, param } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { paymentLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * @route   POST /api/payments/iyzico
 * @desc    Initialize Iyzico payment
 * @access  Private
 */
router.post(
  '/iyzico',
  authenticate,
  paymentLimiter,
  [
    body('booking_id').isUUID().withMessage('Geçersiz rezervasyon ID'),
    body('card_info.cardHolderName').notEmpty().withMessage('Kart sahibi adı gerekli'),
    body('card_info.cardNumber').notEmpty().withMessage('Kart numarası gerekli'),
    body('card_info.expireMonth').notEmpty().withMessage('Son kullanma ayı gerekli'),
    body('card_info.expireYear').notEmpty().withMessage('Son kullanma yılı gerekli'),
    body('card_info.cvc').notEmpty().withMessage('CVC gerekli'),
    body('installment').optional().isInt({ min: 1, max: 12 }).withMessage('Geçersiz taksit sayısı')
  ],
  validate,
  paymentController.initializeIyzicoPayment
);

/**
 * @route   POST /api/payments/paytr
 * @desc    Initialize PayTR payment
 * @access  Private
 */
router.post(
  '/paytr',
  authenticate,
  paymentLimiter,
  [
    body('booking_id').isUUID().withMessage('Geçersiz rezervasyon ID')
  ],
  validate,
  paymentController.initializePayTRPayment
);

/**
 * @route   POST /api/payments/paytr/callback
 * @desc    PayTR callback handler
 * @access  Public
 */
router.post('/paytr/callback', paymentController.handlePayTRCallback);

/**
 * @route   GET /api/payments/:id
 * @desc    Get payment details
 * @access  Private
 */
router.get(
  '/:id',
  authenticate,
  [param('id').isUUID().withMessage('Geçersiz ödeme ID')],
  validate,
  paymentController.getPayment
);

module.exports = router;

