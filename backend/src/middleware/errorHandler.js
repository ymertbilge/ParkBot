const logger = require('../utils/logger');
const ApiResponse = require('../utils/response');

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.userId
  });

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
    return ApiResponse.validationError(res, errors, 'Doğrulama hatası');
  }

  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    return ApiResponse.conflict(res, 'Bu kayıt zaten mevcut');
  }

  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return ApiResponse.badRequest(res, 'İlişkili kayıt bulunamadı');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return ApiResponse.unauthorized(res, 'Geçersiz token');
  }

  if (err.name === 'TokenExpiredError') {
    return ApiResponse.unauthorized(res, 'Token süresi dolmuş');
  }

  // Multer file upload errors
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return ApiResponse.badRequest(res, 'Dosya boyutu çok büyük');
    }
    return ApiResponse.badRequest(res, 'Dosya yükleme hatası');
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Sunucu hatası';

  return ApiResponse.error(res, message, statusCode);
};

/**
 * Handle 404 not found
 */
const notFound = (req, res) => {
  return ApiResponse.notFound(res, 'Endpoint bulunamadı');
};

module.exports = {
  errorHandler,
  notFound
};

