const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { Op } = require('sequelize');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');
const config = require('../config');
const {
  generateReferralCode,
  validateTurkishPhone,
  formatTurkishPhone
} = require('../utils/helpers');

/**
 * Generate JWT tokens
 */
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  const refreshToken = jwt.sign(
    { userId },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );

  return { accessToken, refreshToken };
};

/**
 * Register new user
 */
const register = async (req, res, next) => {
  try {
    const {
      email,
      phone,
      password,
      first_name,
      last_name,
      role,
      referral_code
    } = req.body;

    // Validate Turkish phone
    if (!validateTurkishPhone(phone)) {
      return ApiResponse.badRequest(res, 'Geçersiz telefon numarası');
    }

    // Format phone number
    const formattedPhone = formatTurkishPhone(phone);

    // Check if user exists
    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          { email },
          { phone: formattedPhone }
        ]
      }
    });

    if (existingUser) {
      return ApiResponse.conflict(res, 'Bu e-posta veya telefon numarası zaten kayıtlı');
    }

    // Check referral code if provided
    let referrer = null;
    if (referral_code) {
      referrer = await User.findOne({ where: { referral_code } });
      if (!referrer) {
        return ApiResponse.badRequest(res, 'Geçersiz referans kodu');
      }
    }

    // Generate unique referral code for new user
    let newReferralCode;
    let isUnique = false;
    while (!isUnique) {
      newReferralCode = generateReferralCode();
      const existing = await User.findOne({ where: { referral_code: newReferralCode } });
      if (!existing) isUnique = true;
    }

    // Create user
    const user = await User.create({
      email,
      phone: formattedPhone,
      password_hash: password,
      first_name,
      last_name,
      role: role || 'customer',
      referral_code: newReferralCode,
      referred_by: referrer?.id
    });

    // Generate tokens
    const tokens = generateTokens(user.id);

    // Log registration
    logger.info(`New user registered: ${user.email}`);

    return ApiResponse.created(res, {
      user,
      ...tokens
    }, 'Kayıt başarılı');

  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return ApiResponse.unauthorized(res, 'E-posta veya şifre hatalı');
    }

    // Check if account is active
    if (!user.is_active) {
      return ApiResponse.forbidden(res, 'Hesabınız devre dışı bırakılmış');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return ApiResponse.unauthorized(res, 'E-posta veya şifre hatalı');
    }

    // Update last login
    await user.update({ last_login_at: new Date() });

    // Generate tokens
    const tokens = generateTokens(user.id);

    logger.info(`User logged in: ${user.email}`);

    return ApiResponse.success(res, {
      user,
      ...tokens
    }, 'Giriş başarılı');

  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!user) {
      return ApiResponse.notFound(res, 'Kullanıcı bulunamadı');
    }

    return ApiResponse.success(res, user);

  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 */
const updateProfile = async (req, res, next) => {
  try {
    const { first_name, last_name, profile_picture } = req.body;

    const user = await User.findByPk(req.userId);

    if (!user) {
      return ApiResponse.notFound(res, 'Kullanıcı bulunamadı');
    }

    await user.update({
      first_name: first_name || user.first_name,
      last_name: last_name || user.last_name,
      profile_picture: profile_picture || user.profile_picture
    });

    return ApiResponse.success(res, user, 'Profil güncellendi');

  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    const user = await User.findByPk(req.userId);

    if (!user) {
      return ApiResponse.notFound(res, 'Kullanıcı bulunamadı');
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(current_password);

    if (!isPasswordValid) {
      return ApiResponse.unauthorized(res, 'Mevcut şifre hatalı');
    }

    // Update password
    await user.update({ password_hash: new_password });

    logger.info(`Password changed for user: ${user.email}`);

    return ApiResponse.success(res, null, 'Şifre değiştirildi');

  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return ApiResponse.badRequest(res, 'Refresh token gerekli');
    }

    // Verify refresh token
    const decoded = jwt.verify(refresh_token, config.jwt.refreshSecret);

    // Check if user exists
    const user = await User.findByPk(decoded.userId);

    if (!user || !user.is_active) {
      return ApiResponse.unauthorized(res, 'Geçersiz token');
    }

    // Generate new tokens
    const tokens = generateTokens(user.id);

    return ApiResponse.success(res, tokens, 'Token yenilendi');

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Refresh token süresi dolmuş');
    }
    next(error);
  }
};

/**
 * Logout user (client-side token deletion)
 */
const logout = async (req, res, next) => {
  try {
    // In a more advanced implementation, you would blacklist the token
    logger.info(`User logged out: ${req.user.email}`);
    return ApiResponse.success(res, null, 'Çıkış başarılı');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  refreshToken,
  logout
};

