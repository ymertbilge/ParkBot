const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return ApiResponse.unauthorized(res, 'Token bulunamadı');
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findByPk(decoded.userId);

    if (!user) {
      return ApiResponse.unauthorized(res, 'Kullanıcı bulunamadı');
    }

    if (!user.is_active) {
      return ApiResponse.forbidden(res, 'Hesabınız devre dışı bırakılmış');
    }

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Token süresi dolmuş');
    }
    
    if (error.name === 'JsonWebTokenError') {
      return ApiResponse.unauthorized(res, 'Geçersiz token');
    }

    return ApiResponse.unauthorized(res, 'Kimlik doğrulama başarısız');
  }
};

/**
 * Check if user has required role
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.unauthorized(res, 'Kimlik doğrulama gerekli');
    }

    if (!roles.includes(req.user.role)) {
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    next();
  };
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (token) {
      const decoded = jwt.verify(token, config.jwt.secret);
      const user = await User.findByPk(decoded.userId);

      if (user && user.is_active) {
        req.user = user;
        req.userId = user.id;
      }
    }
  } catch (error) {
    // Silently fail for optional auth
    logger.debug('Optional auth failed:', error.message);
  }

  next();
};

module.exports = {
  authenticate,
  authorize,
  optionalAuth
};

