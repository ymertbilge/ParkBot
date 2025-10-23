const { ParkingSpot, ParkingPhoto, User, Review, Booking } = require('../models');
const { sequelize } = require('../config/database');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');
const { Op } = require('sequelize');

/**
 * Create new parking spot
 */
const createParkingSpot = async (req, res, next) => {
  try {
    const {
      title,
      description,
      address,
      city,
      district,
      postal_code,
      latitude,
      longitude,
      hourly_price,
      daily_price,
      monthly_price,
      total_spots,
      is_covered,
      has_security,
      has_ev_charging,
      has_handicap_access,
      has_cctv,
      width,
      height,
      length,
      entrance_height,
      photos
    } = req.body;

    // Create parking spot with PostGIS point
    const parkingSpot = await ParkingSpot.create({
      owner_id: req.userId,
      title,
      description,
      address,
      city,
      district,
      postal_code,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      hourly_price,
      daily_price,
      monthly_price,
      total_spots,
      available_spots: total_spots,
      is_covered,
      has_security,
      has_ev_charging,
      has_handicap_access,
      has_cctv,
      width,
      height,
      length,
      entrance_height,
      is_active: true,
      is_approved: false
    });

    // Add photos if provided
    if (photos && Array.isArray(photos) && photos.length > 0) {
      const photoRecords = photos.map((photo, index) => ({
        parking_spot_id: parkingSpot.id,
        photo_url: photo.url,
        is_primary: index === 0,
        display_order: index
      }));

      await ParkingPhoto.bulkCreate(photoRecords);
    }

    logger.info(`Parking spot created: ${parkingSpot.id} by user ${req.userId}`);

    return ApiResponse.created(res, parkingSpot, 'Otopark kaydı oluşturuldu');

  } catch (error) {
    next(error);
  }
};

/**
 * Get parking spots with filters and location-based search
 */
const getParkingSpots = async (req, res, next) => {
  try {
    const {
      latitude,
      longitude,
      radius = 5, // km
      city,
      min_price,
      max_price,
      is_covered,
      has_security,
      has_ev_charging,
      has_handicap_access,
      has_cctv,
      page = 1,
      limit = 20,
      sort_by = 'distance' // distance, price, rating
    } = req.query;

    const where = {
      is_active: true,
      is_approved: true
    };

    // City filter
    if (city) {
      where.city = city;
    }

    // Price filter
    if (min_price || max_price) {
      where[Op.or] = [];
      
      if (min_price) {
        where[Op.or].push({
          [Op.or]: [
            { hourly_price: { [Op.gte]: min_price } },
            { daily_price: { [Op.gte]: min_price } }
          ]
        });
      }
      
      if (max_price) {
        where[Op.or].push({
          [Op.or]: [
            { hourly_price: { [Op.lte]: max_price } },
            { daily_price: { [Op.lte]: max_price } }
          ]
        });
      }
    }

    // Amenities filters
    if (is_covered === 'true') where.is_covered = true;
    if (has_security === 'true') where.has_security = true;
    if (has_ev_charging === 'true') where.has_ev_charging = true;
    if (has_handicap_access === 'true') where.has_handicap_access = true;
    if (has_cctv === 'true') where.has_cctv = true;

    const offset = (page - 1) * limit;

    let order = [];
    let attributes = {
      include: []
    };

    // Location-based search
    if (latitude && longitude) {
      const point = `POINT(${longitude} ${latitude})`;
      
      attributes.include.push([
        sequelize.literal(`ST_Distance(location, ST_GeomFromText('${point}', 4326)) * 111.32`),
        'distance'
      ]);

      // Filter by radius
      where[Op.and] = sequelize.where(
        sequelize.literal(`ST_DWithin(location, ST_GeomFromText('${point}', 4326), ${radius / 111.32})`),
        true
      );

      if (sort_by === 'distance') {
        order.push([sequelize.literal('distance'), 'ASC']);
      }
    }

    // Sorting
    if (sort_by === 'price') {
      order.push([sequelize.literal('COALESCE(hourly_price, daily_price, monthly_price)'), 'ASC']);
    } else if (sort_by === 'rating') {
      order.push(['rating_average', 'DESC']);
    }

    const { count, rows } = await ParkingSpot.findAndCountAll({
      where,
      attributes,
      include: [
        {
          model: ParkingPhoto,
          as: 'photos',
          attributes: ['id', 'photo_url', 'is_primary'],
          where: { is_primary: true },
          required: false
        },
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'first_name', 'last_name', 'profile_picture']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order,
      distinct: true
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
 * Get single parking spot details
 */
const getParkingSpot = async (req, res, next) => {
  try {
    const { id } = req.params;

    const parkingSpot = await ParkingSpot.findByPk(id, {
      include: [
        {
          model: ParkingPhoto,
          as: 'photos',
          attributes: ['id', 'photo_url', 'is_primary', 'display_order'],
          order: [['display_order', 'ASC']]
        },
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'first_name', 'last_name', 'profile_picture', 'created_at']
        },
        {
          model: Review,
          as: 'reviews',
          limit: 5,
          order: [['created_at', 'DESC']],
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['id', 'first_name', 'last_name', 'profile_picture']
            }
          ]
        }
      ]
    });

    if (!parkingSpot) {
      return ApiResponse.notFound(res, 'Otopark bulunamadı');
    }

    // Check if it's approved or owned by current user
    if (!parkingSpot.is_approved && parkingSpot.owner_id !== req.userId) {
      return ApiResponse.forbidden(res, 'Bu otoparka erişim yetkiniz yok');
    }

    return ApiResponse.success(res, parkingSpot);

  } catch (error) {
    next(error);
  }
};

/**
 * Update parking spot
 */
const updateParkingSpot = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const parkingSpot = await ParkingSpot.findByPk(id);

    if (!parkingSpot) {
      return ApiResponse.notFound(res, 'Otopark bulunamadı');
    }

    // Check ownership
    if (parkingSpot.owner_id !== req.userId && req.user.role !== 'admin') {
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    // Update location if coordinates provided
    if (updates.latitude && updates.longitude) {
      updates.location = {
        type: 'Point',
        coordinates: [updates.longitude, updates.latitude]
      };
      delete updates.latitude;
      delete updates.longitude;
    }

    await parkingSpot.update(updates);

    logger.info(`Parking spot updated: ${id}`);

    return ApiResponse.success(res, parkingSpot, 'Otopark güncellendi');

  } catch (error) {
    next(error);
  }
};

/**
 * Delete parking spot
 */
const deleteParkingSpot = async (req, res, next) => {
  try {
    const { id } = req.params;

    const parkingSpot = await ParkingSpot.findByPk(id);

    if (!parkingSpot) {
      return ApiResponse.notFound(res, 'Otopark bulunamadı');
    }

    // Check ownership
    if (parkingSpot.owner_id !== req.userId && req.user.role !== 'admin') {
      return ApiResponse.forbidden(res, 'Bu işlem için yetkiniz yok');
    }

    // Check for active bookings
    const activeBookings = await Booking.count({
      where: {
        parking_spot_id: id,
        status: { [Op.in]: ['pending', 'confirmed', 'active'] }
      }
    });

    if (activeBookings > 0) {
      return ApiResponse.badRequest(res, 'Aktif rezervasyonları olan otopark silinemez');
    }

    await parkingSpot.destroy();

    logger.info(`Parking spot deleted: ${id}`);

    return ApiResponse.success(res, null, 'Otopark silindi');

  } catch (error) {
    next(error);
  }
};

/**
 * Get owner's parking spots
 */
const getMyParkingSpots = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await ParkingSpot.findAndCountAll({
      where: { owner_id: req.userId },
      include: [
        {
          model: ParkingPhoto,
          as: 'photos',
          where: { is_primary: true },
          required: false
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
 * Check parking availability for time range
 */
const checkAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { start_time, end_time } = req.query;

    const parkingSpot = await ParkingSpot.findByPk(id);

    if (!parkingSpot) {
      return ApiResponse.notFound(res, 'Otopark bulunamadı');
    }

    // Get overlapping bookings
    const overlappingBookings = await Booking.count({
      where: {
        parking_spot_id: id,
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
      }
    });

    const availableSpots = parkingSpot.total_spots - overlappingBookings;
    const isAvailable = availableSpots > 0;

    return ApiResponse.success(res, {
      is_available: isAvailable,
      available_spots: availableSpots,
      total_spots: parkingSpot.total_spots
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createParkingSpot,
  getParkingSpots,
  getParkingSpot,
  updateParkingSpot,
  deleteParkingSpot,
  getMyParkingSpots,
  checkAvailability
};

