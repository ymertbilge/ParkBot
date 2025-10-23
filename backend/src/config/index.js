const dotenv = require('dotenv');

dotenv.config();

module.exports = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  apiUrl: process.env.API_URL || 'http://localhost:3000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3001',

  // Database
  database: {
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    name: process.env.DB_NAME || 'parkbot',
    user: process.env.DB_USER || 'parkbot',
    password: process.env.DB_PASSWORD || 'parkbot123'
  },

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-token-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d'
  },

  // Email
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true' || false,
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: {
      name: process.env.EMAIL_FROM_NAME || 'ParkBot',
      address: process.env.EMAIL_FROM || 'noreply@parkbot.com.tr'
    }
  },
  
  // App
  env: process.env.NODE_ENV || 'development',
  app: {
    url: process.env.APP_URL || 'http://localhost:3001'
  },

  // SMS
  sms: {
    provider: process.env.SMS_PROVIDER || 'netgsm',
    netgsm: {
      username: process.env.NETGSM_USERNAME,
      password: process.env.NETGSM_PASSWORD,
      header: process.env.NETGSM_HEADER || 'PARKBOT'
    }
  },

  // Google Maps
  googleMaps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY
  },

  // Iyzico
  iyzico: {
    apiKey: process.env.IYZICO_API_KEY,
    secretKey: process.env.IYZICO_SECRET_KEY,
    baseUrl: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com'
  },

  // PayTR
  paytr: {
    merchantId: process.env.PAYTR_MERCHANT_ID,
    merchantKey: process.env.PAYTR_MERCHANT_KEY,
    merchantSalt: process.env.PAYTR_MERCHANT_SALT
  },

  // Firebase
  firebase: {
    serverKey: process.env.FCM_SERVER_KEY
  },

  // File Upload
  upload: {
    maxFileSize: process.env.MAX_FILE_SIZE || 5242880, // 5MB
    uploadPath: process.env.UPLOAD_PATH || './uploads'
  },

  // Commission
  commission: {
    rate: parseFloat(process.env.COMMISSION_RATE) || 0.20,
    min: parseFloat(process.env.MIN_COMMISSION) || 5,
    max: parseFloat(process.env.MAX_COMMISSION) || 1000
  },

  // Support
  support: {
    adminEmail: process.env.ADMIN_EMAIL || 'admin@parkbot.com.tr',
    supportEmail: process.env.SUPPORT_EMAIL || 'destek@parkbot.com.tr'
  }
};

