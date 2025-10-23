const { Review, Booking, ParkingSpot, User } = require('../models');
const { sequelize } = require('../config/database');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

/**
 * Create review for completed booking
 */
const createReview = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const {
      booking_id,
      rating,
      comment,
      cleanliness_rating,
      security_rating,
      accessibility_rating
    } = req.body;

    // Get booking
    const booking = await Booking.findByPk(booking_id, {
      include: [{ model: ParkingSpot, as: 'parkingSpot' }],
      transaction: t
    });

    if (!booking) {
      await t.rollback();
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    // Check ownership
    if (booking.user_id !== req.userId) {
      await t.rollback();
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    // Can only review completed bookings
    if (booking.status !== 'completed') {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Sadece tamamlanan rezervasyonlar için yorum yapılabilir');
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      where: { booking_id, user_id: req.userId },
      transaction: t
    });

    if (existingReview) {
      await t.rollback();
      return ApiResponse.conflict(res, 'Bu rezervasyon için zaten yorum yapılmış');
    }

    // Create review
    const review = await Review.create({
      booking_id,
      user_id: req.userId,
      parking_spot_id: booking.parking_spot_id,
      rating,
      comment,
      cleanliness_rating,
      security_rating,
      accessibility_rating,
      is_verified: true
    }, { transaction: t });

    // Update parking spot rating
    const reviews = await Review.findAll({
      where: { parking_spot_id: booking.parking_spot_id },
      transaction: t
    });

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRating / reviews.length;

    await booking.parkingSpot.update({
      rating_average: averageRating.toFixed(2),
      rating_count: reviews.length
    }, { transaction: t });

    await t.commit();

    logger.info(`Review created: ${review.id} for booking ${booking_id}`);

    return ApiResponse.created(res, review, 'Yorumunuz kaydedildi');

  } catch (error) {
    await t.rollback();
    next(error);
  }
};

/**
 * Get reviews for parking spot
 */
const getParkingReviews = async (req, res, next) => {
  try {
    const { parking_spot_id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Review.findAndCountAll({
      where: { parking_spot_id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    return ApiResponse.paginated(res, rows, {
      page: parseInt(page),
      limit: parseInt(limit),
      total: count
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Owner reply to review
 */
const replyToReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { owner_reply } = req.body;

    const review = await Review.findByPk(id, {
      include: [
        {
          model: ParkingSpot,
          as: 'parkingSpot'
        }
      ]
    });

    if (!review) {
      return ApiResponse.notFound(res, 'Yorum bulunamadı');
    }

    // Check if user is the parking owner
    if (review.parkingSpot.owner_id !== req.userId && req.user.role !== 'admin') {
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    await review.update({
      owner_reply,
      owner_reply_at: new Date()
    });

    logger.info(`Review reply added: ${id}`);

    return ApiResponse.success(res, review, 'Yanıtınız kaydedildi');

  } catch (error) {
    next(error);
  }
};

/**
 * Get user's reviews
 */
const getMyReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Review.findAndCountAll({
      where: { user_id: req.userId },
      include: [
        {
          model: ParkingSpot,
          as: 'parkingSpot',
          attributes: ['id', 'title', 'address', 'city']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']]
    });

    return ApiResponse.paginated(res, rows, {
      page: parseInt(page),
      limit: parseInt(limit),
      total: count
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getParkingReviews,
  replyToReview,
  getMyReviews
};

