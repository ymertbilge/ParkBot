const crypto = require('crypto');
const moment = require('moment-timezone');

/**
 * Generate a unique booking code
 */
const generateBookingCode = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PB${timestamp}${random}`;
};

/**
 * Generate a unique referral code
 */
const generateReferralCode = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Generate entry code for parking
 */
const generateEntryCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Validate Turkish phone number
 */
const validateTurkishPhone = (phone) => {
  const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Format Turkish phone number
 */
const formatTurkishPhone = (phone) => {
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('90')) {
    cleaned = cleaned.substring(2);
  }
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }
  return `+90${cleaned}`;
};

/**
 * Calculate distance between two coordinates (in km)
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
};

const deg2rad = (deg) => {
  return deg * (Math.PI / 180);
};

/**
 * Calculate booking duration in hours
 */
const calculateDuration = (startTime, endTime) => {
  const start = moment(startTime);
  const end = moment(endTime);
  return end.diff(start, 'hours', true);
};

/**
 * Calculate booking price based on duration and pricing
 */
const calculateBookingPrice = (startTime, endTime, pricing) => {
  const duration = calculateDuration(startTime, endTime);
  const days = Math.floor(duration / 24);
  const remainingHours = duration % 24;

  let price = 0;

  if (days > 0 && pricing.daily_price) {
    price += days * pricing.daily_price;
  }

  if (remainingHours > 0) {
    if (pricing.hourly_price) {
      price += Math.ceil(remainingHours) * pricing.hourly_price;
    } else if (pricing.daily_price) {
      price += pricing.daily_price;
    }
  }

  return parseFloat(price.toFixed(2));
};

/**
 * Calculate commission
 */
const calculateCommission = (amount, rate = 0.20, min = 5, max = 1000) => {
  let commission = amount * rate;
  if (commission < min) commission = min;
  if (commission > max) commission = max;
  return parseFloat(commission.toFixed(2));
};

/**
 * Format currency (Turkish Lira)
 */
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY'
  }).format(amount);
};

/**
 * Generate hash for payment verification
 */
const generatePaymentHash = (data, salt) => {
  return crypto
    .createHmac('sha256', salt)
    .update(data)
    .digest('hex');
};

/**
 * Sanitize file name
 */
const sanitizeFileName = (fileName) => {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '-')
    .replace(/-+/g, '-');
};

/**
 * Generate random string
 */
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Check if time slot is available
 */
const isTimeSlotAvailable = (existingBookings, startTime, endTime) => {
  const newStart = moment(startTime);
  const newEnd = moment(endTime);

  for (const booking of existingBookings) {
    const bookingStart = moment(booking.start_time);
    const bookingEnd = moment(booking.end_time);

    // Check for overlap
    if (
      (newStart.isSameOrAfter(bookingStart) && newStart.isBefore(bookingEnd)) ||
      (newEnd.isAfter(bookingStart) && newEnd.isSameOrBefore(bookingEnd)) ||
      (newStart.isSameOrBefore(bookingStart) && newEnd.isSameOrAfter(bookingEnd))
    ) {
      return false;
    }
  }

  return true;
};

/**
 * Get Turkish timezone
 */
const getTurkishTime = () => {
  return moment().tz('Europe/Istanbul');
};

/**
 * Validate Turkish IBAN
 */
const validateTurkishIBAN = (iban) => {
  const ibanRegex = /^TR\d{2}\d{5}[0-9A-Z]{17}$/;
  return ibanRegex.test(iban.replace(/\s/g, ''));
};

/**
 * Mask sensitive data
 */
const maskEmail = (email) => {
  const [username, domain] = email.split('@');
  return `${username.substring(0, 2)}***@${domain}`;
};

const maskPhone = (phone) => {
  return phone.substring(0, 6) + '****' + phone.substring(phone.length - 2);
};

const maskCard = (cardNumber) => {
  return '**** **** **** ' + cardNumber.substring(cardNumber.length - 4);
};

module.exports = {
  generateBookingCode,
  generateReferralCode,
  generateEntryCode,
  validateTurkishPhone,
  formatTurkishPhone,
  calculateDistance,
  calculateDuration,
  calculateBookingPrice,
  calculateCommission,
  formatCurrency,
  generatePaymentHash,
  sanitizeFileName,
  generateRandomString,
  isTimeSlotAvailable,
  getTurkishTime,
  validateTurkishIBAN,
  maskEmail,
  maskPhone,
  maskCard
};

