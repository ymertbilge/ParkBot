const { Payment, Booking, User } = require('../models');
const { sequelize } = require('../config/database');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');
const iyzicoService = require('../services/iyzicoService');
const paytrService = require('../services/paytrService');

/**
 * Initialize payment with Iyzico
 */
const initializeIyzicoPayment = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { booking_id, card_info, installment } = req.body;

    // Get booking
    const booking = await Booking.findByPk(booking_id, {
      include: [{ model: User, as: 'user' }],
      transaction: t
    });

    if (!booking) {
      await t.rollback();
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    if (booking.user_id !== req.userId) {
      await t.rollback();
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    if (booking.status !== 'pending') {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Bu rezervasyon için ödeme yapılamaz');
    }

    // Create payment record
    const payment = await Payment.create({
      booking_id,
      user_id: req.userId,
      payment_gateway: 'iyzico',
      amount: booking.total_price,
      status: 'processing',
      installment: installment || 1
    }, { transaction: t });

    // Initialize Iyzico payment
    const paymentResult = await iyzicoService.initializePayment({
      booking,
      user: booking.user,
      cardInfo: card_info,
      installment: installment || 1
    });

    if (paymentResult.status === 'success') {
      // Update payment and booking
      await payment.update({
        status: 'completed',
        gateway_transaction_id: paymentResult.paymentId,
        payment_method: 'credit_card',
        card_last_4: card_info.cardNumber.slice(-4),
        card_brand: paymentResult.cardType,
        completed_at: new Date()
      }, { transaction: t });

      await booking.update({
        status: 'confirmed'
      }, { transaction: t });

      await t.commit();

      logger.info(`Payment completed: ${payment.id} for booking ${booking_id}`);

      return ApiResponse.success(res, {
        payment,
        booking
      }, 'Ödeme başarılı');
    } else {
      await payment.update({
        status: 'failed',
        failure_reason: paymentResult.errorMessage
      }, { transaction: t });

      await t.commit();

      return ApiResponse.badRequest(res, paymentResult.errorMessage || 'Ödeme başarısız');
    }

  } catch (error) {
    await t.rollback();
    next(error);
  }
};

/**
 * Initialize payment with PayTR
 */
const initializePayTRPayment = async (req, res, next) => {
  const t = await sequelize.transaction();

  try {
    const { booking_id } = req.body;
    const userIp = req.ip || req.connection.remoteAddress;

    // Get booking
    const booking = await Booking.findByPk(booking_id, {
      include: [{ model: User, as: 'user' }],
      transaction: t
    });

    if (!booking) {
      await t.rollback();
      return ApiResponse.notFound(res, 'Rezervasyon bulunamadı');
    }

    if (booking.user_id !== req.userId) {
      await t.rollback();
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    if (booking.status !== 'pending') {
      await t.rollback();
      return ApiResponse.badRequest(res, 'Bu rezervasyon için ödeme yapılamaz');
    }

    // Create payment record
    const payment = await Payment.create({
      booking_id,
      user_id: req.userId,
      payment_gateway: 'paytr',
      amount: booking.total_price,
      status: 'processing'
    }, { transaction: t });

    // Initialize PayTR payment
    const paymentResult = await paytrService.initializePayment({
      booking,
      user: booking.user,
      userIp
    });

    if (paymentResult.success) {
      await payment.update({
        gateway_transaction_id: paymentResult.token
      }, { transaction: t });

      await t.commit();

      return ApiResponse.success(res, {
        payment_url: paymentResult.iframe_url,
        token: paymentResult.token
      }, 'Ödeme sayfasına yönlendiriliyorsunuz');
    } else {
      await payment.update({
        status: 'failed',
        failure_reason: 'Payment initialization failed'
      }, { transaction: t });

      await t.commit();

      return ApiResponse.badRequest(res, 'Ödeme başlatılamadı');
    }

  } catch (error) {
    await t.rollback();
    next(error);
  }
};

/**
 * PayTR callback handler
 */
const handlePayTRCallback = async (req, res, next) => {
  try {
    const {
      merchant_oid,
      status,
      total_amount,
      hash
    } = req.body;

    // Verify hash
    const isValid = paytrService.verifyCallback(hash, merchant_oid, status, total_amount);

    if (!isValid) {
      logger.error('PayTR callback hash verification failed');
      return res.send('OK'); // PayTR still expects OK response
    }

    // Find booking by merchant_oid (booking_code)
    const booking = await Booking.findOne({
      where: { booking_code: merchant_oid },
      include: [{ model: Payment, as: 'payment' }]
    });

    if (!booking || !booking.payment) {
      logger.error(`Booking not found for merchant_oid: ${merchant_oid}`);
      return res.send('OK');
    }

    if (status === 'success') {
      await booking.payment.update({
        status: 'completed',
        completed_at: new Date()
      });

      await booking.update({
        status: 'confirmed'
      });

      logger.info(`PayTR payment completed for booking: ${booking.id}`);
    } else {
      await booking.payment.update({
        status: 'failed',
        failure_reason: 'Payment failed'
      });

      logger.info(`PayTR payment failed for booking: ${booking.id}`);
    }

    return res.send('OK');

  } catch (error) {
    logger.error('PayTR callback error:', error);
    return res.send('OK'); // Always respond OK to PayTR
  }
};

/**
 * Get payment details
 */
const getPayment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const payment = await Payment.findByPk(id, {
      include: [
        {
          model: Booking,
          as: 'booking',
          attributes: ['id', 'booking_code', 'status', 'total_price']
        }
      ]
    });

    if (!payment) {
      return ApiResponse.notFound(res, 'Ödeme bulunamadı');
    }

    // Check access
    if (payment.user_id !== req.userId && req.user.role !== 'admin') {
      return ApiResponse.forbidden(res, 'Bu ödemeye erişim yetkiniz yok');
    }

    return ApiResponse.success(res, payment);

  } catch (error) {
    next(error);
  }
};

module.exports = {
  initializeIyzicoPayment,
  initializePayTRPayment,
  handlePayTRCallback,
  getPayment
};

