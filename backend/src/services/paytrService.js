const axios = require('axios');
const crypto = require('crypto');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * PayTR Payment Service
 */
class PayTRService {
  constructor() {
    this.merchantId = config.paytr.merchantId;
    this.merchantKey = config.paytr.merchantKey;
    this.merchantSalt = config.paytr.merchantSalt;
    this.baseUrl = 'https://www.paytr.com/odeme/api/get-token';
  }

  /**
   * Generate payment token
   */
  generateToken(data) {
    const hashStr = `${this.merchantId}${data.user_ip}${data.merchant_oid}${data.email}${data.payment_amount}${data.user_basket}${data.no_installment}${data.max_installment}${data.currency}${data.test_mode}${this.merchantSalt}`;
    return crypto.createHmac('sha256', this.merchantKey).update(hashStr).digest('base64');
  }

  /**
   * Initialize payment
   */
  async initializePayment(paymentData) {
    try {
      const {
        booking,
        user,
        userIp
      } = paymentData;

      const merchantOid = booking.booking_code;
      const userBasket = Buffer.from(JSON.stringify([
        ['Otopark Rezervasyonu', booking.total_price.toFixed(2), 1]
      ])).toString('base64');

      const data = {
        merchant_id: this.merchantId,
        user_ip: userIp,
        merchant_oid: merchantOid,
        email: user.email,
        payment_amount: Math.round(booking.total_price * 100), // PayTR wants amount in kuruş
        user_basket: userBasket,
        no_installment: 0,
        max_installment: 0,
        currency: 'TL',
        test_mode: config.nodeEnv === 'production' ? '0' : '1',
        user_name: `${user.first_name} ${user.last_name}`,
        user_address: 'Address',
        user_phone: user.phone,
        merchant_ok_url: `${config.apiUrl}/api/payments/paytr/callback`,
        merchant_fail_url: `${config.apiUrl}/api/payments/paytr/callback`,
        timeout_limit: 30,
        debug_on: config.nodeEnv !== 'production' ? 1 : 0,
        lang: 'tr'
      };

      data.paytr_token = this.generateToken(data);

      const response = await axios.post(this.baseUrl, new URLSearchParams(data), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      if (response.data.status === 'success') {
        return {
          success: true,
          token: response.data.token,
          iframe_url: `https://www.paytr.com/odeme/guvenli/${response.data.token}`
        };
      } else {
        throw new Error(response.data.reason || 'Payment initialization failed');
      }
    } catch (error) {
      logger.error('PayTR API Error:', error.response?.data || error.message);
      throw new Error('Ödeme işlemi başarısız oldu');
    }
  }

  /**
   * Verify callback
   */
  verifyCallback(hash, merchantOid, status, totalAmount) {
    const hashStr = `${merchantOid}${this.merchantSalt}${status}${totalAmount}`;
    const calculatedHash = crypto.createHmac('sha256', this.merchantKey).update(hashStr).digest('base64');
    return hash === calculatedHash;
  }

  /**
   * Process refund
   */
  async processRefund(paymentId, amount) {
    // PayTR refund API implementation
    // Note: This requires additional PayTR API credentials and endpoint
    logger.info(`PayTR refund requested for payment ${paymentId}, amount: ${amount}`);
    
    // TODO: Implement actual PayTR refund API call
    return {
      success: true,
      message: 'Refund process initiated'
    };
  }
}

module.exports = new PayTRService();

