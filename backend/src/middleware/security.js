const speakeasy = require('speakeasy');
const DeviceDetector = require('node-device-detector');
const geoip = require('geoip-lite');
const logger = require('../utils/logger');
const { User, SecurityLog, TrustedDevice, Session } = require('../models');

// Device detector instance
const detector = new DeviceDetector({
  clientIndexes: true,
  deviceIndexes: true,
  deviceAliasCode: false,
});

/**
 * Verify 2FA code
 */
const verify2FA = async (req, res, next) => {
  try {
    const { twoFactorCode } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!user.twoFactorEnabled) {
      return next();
    }

    if (!twoFactorCode) {
      return res.status(401).json({
        success: false,
        message: 'İki faktörlü kimlik doğrulama kodu gerekli'
      });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: twoFactorCode,
      window: 2 // Allow 2 steps before/after for time sync issues
    });

    if (!verified) {
      // Log failed 2FA attempt
      await SecurityLog.create({
        userId: user.id,
        action: '2FA_FAILED',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        success: false
      });

      return res.status(401).json({
        success: false,
        message: 'Geçersiz doğrulama kodu'
      });
    }

    // Log successful 2FA
    await SecurityLog.create({
      userId: user.id,
      action: '2FA_SUCCESS',
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      success: true
    });

    next();
  } catch (error) {
    logger.error('2FA verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Doğrulama hatası'
    });
  }
};

/**
 * Detect and log device information
 */
const detectDevice = (req, res, next) => {
  try {
    const userAgent = req.headers['user-agent'];
    const device = detector.detect(userAgent);
    
    req.deviceInfo = {
      type: device.device?.type || 'desktop',
      brand: device.device?.brand || 'Unknown',
      model: device.device?.model || 'Unknown',
      os: device.os?.name || 'Unknown',
      osVersion: device.os?.version || '',
      browser: device.client?.name || 'Unknown',
      browserVersion: device.client?.version || ''
    };

    next();
  } catch (error) {
    logger.error('Device detection error:', error);
    req.deviceInfo = { type: 'unknown' };
    next();
  }
};

/**
 * Detect location from IP
 */
const detectLocation = (req, res, next) => {
  try {
    const ip = req.ip || req.connection.remoteAddress;
    const geo = geoip.lookup(ip);
    
    req.locationInfo = {
      ip: ip,
      country: geo?.country || 'Unknown',
      region: geo?.region || '',
      city: geo?.city || 'Unknown',
      timezone: geo?.timezone || '',
      ll: geo?.ll || []
    };

    next();
  } catch (error) {
    logger.error('Location detection error:', error);
    req.locationInfo = { ip: req.ip, country: 'Unknown', city: 'Unknown' };
    next();
  }
};

/**
 * Check if device is trusted
 */
const checkTrustedDevice = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user.twoFactorEnabled) {
      return next();
    }

    // Generate device fingerprint
    const deviceFingerprint = generateDeviceFingerprint(req);
    
    // Check if device is trusted
    const trustedDevice = await TrustedDevice.findOne({
      where: {
        userId: user.id,
        fingerprint: deviceFingerprint,
        isActive: true
      }
    });

    if (trustedDevice) {
      // Update last used
      await trustedDevice.update({ lastUsedAt: new Date() });
      req.isTrustedDevice = true;
      return next();
    }

    req.isTrustedDevice = false;
    next();
  } catch (error) {
    logger.error('Trusted device check error:', error);
    req.isTrustedDevice = false;
    next();
  }
};

/**
 * Detect suspicious activity
 */
const detectSuspiciousActivity = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    // Get recent failed login attempts
    const recentFailures = await SecurityLog.count({
      where: {
        userId: user.id,
        action: 'LOGIN_FAILED',
        success: false,
        createdAt: {
          [Op.gte]: new Date(Date.now() - 15 * 60 * 1000) // Last 15 minutes
        }
      }
    });

    // Check for suspicious patterns
    const isSuspicious = 
      recentFailures >= 3 || // 3+ failed logins in 15 minutes
      req.locationInfo.country !== user.lastLoginCountry; // Login from different country

    if (isSuspicious) {
      // Log suspicious activity
      await SecurityLog.create({
        userId: user.id,
        action: 'SUSPICIOUS_ACTIVITY',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        metadata: {
          reason: recentFailures >= 3 ? 'multiple_failed_logins' : 'location_change',
          previousCountry: user.lastLoginCountry,
          currentCountry: req.locationInfo.country
        },
        success: false
      });

      // Send alert email (implement email service)
      // await sendSecurityAlertEmail(user, 'suspicious_activity', req);

      logger.warn(`Suspicious activity detected for user ${user.id}`);
    }

    req.isSuspicious = isSuspicious;
    next();
  } catch (error) {
    logger.error('Suspicious activity detection error:', error);
    req.isSuspicious = false;
    next();
  }
};

/**
 * Rate limiting for sensitive operations
 */
const rateLimitSensitiveOperation = (maxAttempts = 5, windowMinutes = 15) => {
  return async (req, res, next) => {
    try {
      const user = await User.findByPk(req.user.id);
      const action = req.route.path;

      const recentAttempts = await SecurityLog.count({
        where: {
          userId: user.id,
          action: action,
          createdAt: {
            [Op.gte]: new Date(Date.now() - windowMinutes * 60 * 1000)
          }
        }
      });

      if (recentAttempts >= maxAttempts) {
        return res.status(429).json({
          success: false,
          message: `Çok fazla deneme. ${windowMinutes} dakika sonra tekrar deneyin.`
        });
      }

      next();
    } catch (error) {
      logger.error('Rate limit check error:', error);
      next();
    }
  };
};

/**
 * Log security event
 */
const logSecurityEvent = (action) => {
  return async (req, res, next) => {
    try {
      await SecurityLog.create({
        userId: req.user.id,
        action: action,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        metadata: {
          device: req.deviceInfo,
          location: req.locationInfo
        },
        success: true
      });

      next();
    } catch (error) {
      logger.error('Security logging error:', error);
      next();
    }
  };
};

/**
 * Require 2FA for sensitive operations
 */
const require2FAForSensitiveOp = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    // If 2FA is enabled and not a trusted device, require 2FA verification
    if (user.twoFactorEnabled && !req.isTrustedDevice) {
      const { twoFactorCode } = req.body;

      if (!twoFactorCode) {
        return res.status(403).json({
          success: false,
          message: 'Bu işlem için 2FA kodu gerekli',
          requires2FA: true
        });
      }

      // Verify 2FA
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token: twoFactorCode,
        window: 2
      });

      if (!verified) {
        return res.status(401).json({
          success: false,
          message: 'Geçersiz 2FA kodu'
        });
      }
    }

    next();
  } catch (error) {
    logger.error('2FA requirement check error:', error);
    res.status(500).json({
      success: false,
      message: 'Doğrulama hatası'
    });
  }
};

/**
 * Generate device fingerprint
 */
function generateDeviceFingerprint(req) {
  const crypto = require('crypto');
  const data = `${req.deviceInfo.os}-${req.deviceInfo.browser}-${req.ip}`;
  return crypto.createHash('sha256').update(data).digest('hex');
}

module.exports = {
  verify2FA,
  detectDevice,
  detectLocation,
  checkTrustedDevice,
  detectSuspiciousActivity,
  rateLimitSensitiveOperation,
  logSecurityEvent,
  require2FAForSensitiveOp
};

