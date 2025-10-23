const rateLimit = require('express-rate-limit');
const ApiResponse = require('../utils/response');

/**
 * General API rate limiter
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Çok fazla istek gönderildi, lütfen daha sonra tekrar deneyin',
  handler: (req, res) => {
    return ApiResponse.error(res, 'Çok fazla istek gönderildi', 429);
  },
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * Auth routes rate limiter (more strict)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Çok fazla giriş denemesi, lütfen 15 dakika sonra tekrar deneyin',
  handler: (req, res) => {
    return ApiResponse.error(res, 'Çok fazla giriş denemesi', 429);
  },
  skipSuccessfulRequests: true
});

/**
 * Payment routes rate limiter
 */
const paymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Limit each IP to 10 payment attempts per hour
  message: 'Çok fazla ödeme denemesi',
  handler: (req, res) => {
    return ApiResponse.error(res, 'Çok fazla ödeme denemesi', 429);
  }
});

module.exports = {
  apiLimiter,
  authLimiter,
  paymentLimiter
};

