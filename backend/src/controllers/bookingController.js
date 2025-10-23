const { Booking, ParkingSpot, User, Vehicle, Payment } = require('../models');
const { sequelize } = require('../config/database');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');
const { Op } = require('sequelize');
const {
  generateBookingCode,
  generateEntryCode,
  calculateBookingPrice,
  calculateCommission,
  isTimeSlotAvailable
} = require('../utils/helpers');
const config = require('../config');
const moment = require('moment');

/**
 * Create new booking
 */
const createBooking = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const {
      parking_spot_id,
      vehicle_id,
      start_time,
      end_time,
      special_requests
    } = req.body;

    // Get parking spot
    const parkingSpot = await ParkingSpot.findByPk(parking_spot_id, { transaction: t });

    if (!parkingSpot) {
      await t.rollback();
      return ApiResponse.notFound(res, 'Otopark bulunamadı');
    }

    if (!parkingSpot.is_active || !parkingSpot.is_approved) {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Bu otopark rezervasyon için uygun değil');
    }

    // Check if user is trying to book their own parking spot
    if (parkingSpot.owner_id === req.user.id) {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Kendi otoparklarınıza rezervasyon yapamazsınız');
    }

    // Validate time range
    const startMoment = moment(start_time);
    const endMoment = moment(end_time);

    if (endMoment.isSameOrBefore(startMoment)) {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Bitiş zamanı başlangıç zamanından sonra olmalı');
    }

    if (startMoment.isBefore(moment())) {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Başlangıç zamanı geçmiş olamaz');
    }

    // Check availability
    const existingBookings = await Booking.findAll({
      where: {
        parking_spot_id,
        status: { [Op.in]: ['confirmed', 'active'] },
        [Op.or]: [
          {
            start_time: {
              [Op.between]: [start_time, end_time]
            }
          },
          {
            end_time: {
              [Op.between]: [start_time, end_time]
            }
          },
          {
            [Op.and]: [
              { start_time: { [Op.lte]: start_time } },
              { end_time: { [Op.gte]: end_time } }
            ]
          }
        ]
      },
      transaction: t
    });

    const availableSpots = parkingSpot.total_spots - existingBookings.length;

    if (availableSpots <= 0) {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Seçilen zaman diliminde uygun yer yok');
    }

    // Calculate pricing
    const basePrice = calculateBookingPrice(start_time, end_time, {
      hourly_price: parkingSpot.hourly_price,
      daily_price: parkingSpot.daily_price
    });

    const totalPrice = basePrice;
    const commissionAmount = calculateCommission(
      totalPrice,
      config.commission.rate,
      config.commission.min,
      config.commission.max
    );
    const ownerPayout = totalPrice - commissionAmount;

    // Generate codes
    const bookingCode = generateBookingCode();
    const entryCode = generateEntryCode();

    // Create booking
    const booking = await Booking.create({
      user_id: req.userId,
      parking_spot_id,
      vehicle_id,
      booking_code: bookingCode,
      status: 'pending',
      start_time,
      end_time,
      base_price: basePrice,
      total_price: totalPrice,
      commission_amount: commissionAmount,
      owner_payout: ownerPayout,
      special_requests,
      entry_code: entryCode
    }, { transaction: t });

    await t.commit();

    logger.info(`Booking created: ${booking.id} by user ${req.userId}`);

    return ApiResponse.created(res, booking, 'Rezervasyon oluşturuldu');

  } catch (error) {
    await t.rollback();
    next(error);
  }
};

/**
 * Get user's bookings
 */
const getMyBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = { user_id: req.userId };
    
    if (status) {
      where.status = status;
    }

    const { count, rows } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: ParkingSpot,
          as: 'parkingSpot',
          attributes: ['id', 'title', 'address', 'city'],
          include: [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'first_name', 'last_name', 'phone']
            }
          ]
        },
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'plate_number', 'brand', 'model']
        },
        {
          model: Payment,
          as: 'payment',
          attributes: ['id', 'amount', 'status', 'payment_gateway']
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
 * Get booking details
 */
const getBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByPk(id, {
      include: [
        {
          model: ParkingSpot,
          as: 'parkingSpot',
          include: [
            {
              model: User,
              as: 'owner',
              attributes: ['id', 'first_name', 'last_name', 'phone', 'email']
            }
          ]
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'phone', 'email']
        },
        {
          model: Vehicle,
          as: 'vehicle'
        },
        {
          model: Payment,
          as: 'payment'
        }
      ]
    });

    if (!booking) {
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    // Check access
    const isOwner = booking.user_id === req.userId;
    const isParkingOwner = booking.parkingSpot.owner_id === req.userId;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isParkingOwner && !isAdmin) {
      return ApiResponse.forbidden(res, 'Bu rezervasyona erişim yetkiniz yok');
    }

    return ApiResponse.success(res, booking);

  } catch (error) {
    next(error);
  }
};

/**
 * Cancel booking
 */
const cancelBooking = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { cancellation_reason } = req.body;

    const booking = await Booking.findByPk(id, {
      include: [{ model: Payment, as: 'payment' }],
      transaction: t
    });

    if (!booking) {
      await t.rollback();
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    // Check ownership
    if (booking.user_id !== req.userId && req.user.role !== 'admin') {
      await t.rollback();
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    // Can't cancel completed or already cancelled bookings
    if (['completed', 'cancelled', 'refunded'].includes(booking.status)) {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Bu rezervasyon iptal edilemez');
    }

    // Calculate cancellation fee
    const hoursUntilStart = moment(booking.start_time).diff(moment(), 'hours');
    let cancellationFee = 0;

    if (hoursUntilStart < 24) {
      // Charge 10% cancellation fee if less than 24 hours
      cancellationFee = booking.total_price * 0.10;
    }

    // Update booking
    await booking.update({
      status: 'cancelled',
      cancelled_at: new Date(),
      cancellation_reason,
      cancellation_fee: cancellationFee
    }, { transaction: t });

    // If payment was completed, process refund
    if (booking.payment && booking.payment.status === 'completed') {
      const refundAmount = booking.total_price - cancellationFee;
      
      // TODO: Process actual refund through payment gateway
      await booking.payment.update({
        status: 'refunded',
        refund_amount: refundAmount,
        refunded_at: new Date()
      }, { transaction: t });
    }

    await t.commit();

    logger.info(`Booking cancelled: ${id}`);

    return ApiResponse.success(res, booking, 'Rezervasyon iptal edildi');

  } catch (error) {
    await t.rollback();
    next(error);
  }
};

/**
 * Confirm booking (mark as active when user arrives)
 */
const confirmBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByPk(id, {
      include: [{ model: ParkingSpot, as: 'parkingSpot' }]
    });

    if (!booking) {
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    // Only parking owner can confirm arrival
    if (booking.parkingSpot.owner_id !== req.userId && req.user.role !== 'admin') {
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    if (booking.status !== 'confirmed') {
      return ApiResponse.badRequest(res, 'Sadece onaylanmış rezervasyonlar aktif hale getirilebilir');
    }

    await booking.update({
      status: 'active',
      actual_start_time: new Date()
    });

    logger.info(`Booking activated: ${id}`);

    return ApiResponse.success(res, booking, 'Rezervasyon aktif hale getirildi');

  } catch (error) {
    next(error);
  }
};

/**
 * Complete booking
 */
const completeBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByPk(id, {
      include: [{ model: ParkingSpot, as: 'parkingSpot' }]
    });

    if (!booking) {
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    // Only parking owner can complete
    if (booking.parkingSpot.owner_id !== req.userId && req.user.role !== 'admin') {
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    if (booking.status !== 'active') {
      return ApiResponse.badRequest(res, 'Sadece aktif rezervasyonlar tamamlanabilir');
    }

    await booking.update({
      status: 'completed',
      actual_end_time: new Date()
    });

    // Update parking spot stats
    await booking.parkingSpot.update({
      total_bookings: booking.parkingSpot.total_bookings + 1
    });

    logger.info(`Booking completed: ${id}`);

    return ApiResponse.success(res, booking, 'Rezervasyon tamamlandı');

  } catch (error) {
    next(error);
  }
};

/**
 * Get bookings for parking owner
 */
const getOwnerBookings = async (req, res, next) => {
  try {
    const { status, parking_spot_id, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Get parking spots owned by user
    const parkingSpots = await ParkingSpot.findAll({
      where: { owner_id: req.userId },
      attributes: ['id']
    });

    const parkingSpotIds = parkingSpots.map(ps => ps.id);

    const where = {
      parking_spot_id: { [Op.in]: parkingSpotIds }
    };

    if (status) {
      where.status = status;
    }

    if (parking_spot_id) {
      where.parking_spot_id = parking_spot_id;
    }

    const { count, rows } = await Booking.findAndCountAll({
      where,
      include: [
        {
          model: ParkingSpot,
          as: 'parkingSpot',
          attributes: ['id', 'title', 'address']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'first_name', 'last_name', 'phone']
        },
        {
          model: Vehicle,
          as: 'vehicle',
          attributes: ['id', 'plate_number', 'brand', 'model', 'color']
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
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking,
  confirmBooking,
  completeBooking,
  getOwnerBookings
};

