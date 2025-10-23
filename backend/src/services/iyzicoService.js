const axios = require('axios');
const crypto = require('crypto');
const config = require('../config');
const logger = require('../utils/logger');

/**
 * Iyzico Payment Service
 */
class IyzicoService {
  constructor() {
    this.apiKey = config.iyzico.apiKey;
    this.secretKey = config.iyzico.secretKey;
    this.baseUrl = config.iyzico.baseUrl;
  }

  /**
   * Generate authorization header
   */
  generateAuthString(randomString, requestString) {
    const hashData = `${this.apiKey}${randomString}${this.secretKey}${requestString}`;
    const hash = crypto.createHash('sha1').update(hashData, 'utf8').digest('base64');
    return `IYZWS ${this.apiKey}:${hash}`;
  }

  /**
   * Make API request to Iyzico
   */
  async makeRequest(endpoint, data) {
    try {
      const randomString = crypto.randomBytes(16).toString('hex');
      const requestString = JSON.stringify(data);
      
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': this.generateAuthString(randomString, requestString),
        'x-iyzi-rnd': randomString
      };

      const response = await axios.post(
        `${this.baseUrl}${endpoint}`,
        data,
        { headers }
      );

      return response.data;
    } catch (error) {
      logger.error('Iyzico API Error:', error.response?.data || error.message);
      throw new Error('Ödeme işlemi başarısız oldu');
    }
  }

  /**
   * Initialize payment
   */
  async initializePayment(paymentData) {
    const {
      booking,
      user,
      cardInfo,
      installment = 1
    } = paymentData;

    const data = {
      locale: 'tr',
      conversationId: booking.id,
      price: booking.total_price.toString(),
      paidPrice: booking.total_price.toString(),
      currency: 'TRY',
      basketId: booking.booking_code,
      paymentChannel: 'WEB',
      paymentGroup: 'PRODUCT',
      paymentCard: {
        cardHolderName: cardInfo.cardHolderName,
        cardNumber: cardInfo.cardNumber,
        expireMonth: cardInfo.expireMonth,
        expireYear: cardInfo.expireYear,
        cvc: cardInfo.cvc,
        registerCard: 0
      },
      buyer: {
        id: user.id,
        name: user.first_name,
        surname: user.last_name,
        gsmNumber: user.phone,
        email: user.email,
        identityNumber: '11111111111', // Turkish TC number - should be collected from user
        registrationAddress: 'Address',
        city: 'Istanbul',
        country: 'Turkey',
        zipCode: '34000'
      },
      shippingAddress: {
        contactName: `${user.first_name} ${user.last_name}`,
        city: 'Istanbul',
        country: 'Turkey',
        address: 'Address',
        zipCode: '34000'
      },
      billingAddress: {
        contactName: `${user.first_name} ${user.last_name}`,
        city: 'Istanbul',
        country: 'Turkey',
        address: 'Address',
        zipCode: '34000'
      },
      basketItems: [
        {
          id: booking.id,
          name: 'Otopark Rezervasyonu',
          category1: 'Parking',
          itemType: 'VIRTUAL',
          price: booking.total_price.toString()
        }
      ],
      installment: installment
    };

    return await this.makeRequest('/payment/auth', data);
  }

  /**
   * Process refund
   */
  async processRefund(paymentId, amount, reason) {
    const data = {
      locale: 'tr',
      conversationId: paymentId,
      paymentTransactionId: paymentId,
      price: amount.toString(),
      currency: 'TRY',
      reason: reason || 'Customer request'
    };

    return await this.makeRequest('/payment/refund', data);
  }

  /**
   * Verify 3D Secure payment
   */
  async verify3DSecure(paymentId, conversationData) {
    const data = {
      locale: 'tr',
      conversationId: paymentId,
      paymentId: paymentId,
      conversationData: conversationData
    };

    return await this.makeRequest('/payment/3dsecure/auth', data);
  }
}

module.exports = new IyzicoService();

