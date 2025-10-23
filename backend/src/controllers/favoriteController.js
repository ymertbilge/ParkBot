const { Favorite, ParkingSpot, ParkingPhoto } = require('../models');
const ApiResponse = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Add parking spot to favorites
 */
const addFavorite = async (req, res, next) => {
  try {
    const { parking_spot_id } = req.body;

    // Check if parking spot exists
    const parkingSpot = await ParkingSpot.findByPk(parking_spot_id);

    if (!parkingSpot) {
      return ApiResponse.notFound(res, 'Otopark bulunamadı');
    }

    // Check if already favorited
    const existing = await Favorite.findOne({
      where: {
        user_id: req.userId,
        parking_spot_id
      }
    });

    if (existing) {
      return ApiResponse.conflict(res, 'Bu otopark zaten favorilerinizde');
    }

    // Add to favorites
    const favorite = await Favorite.create({
      user_id: req.userId,
      parking_spot_id
    });

    logger.info(`Favorite added: ${favorite.id} by user ${req.userId}`);

    return ApiResponse.created(res, favorite, 'Favorilere eklendi');

  } catch (error) {
    next(error);
  }
};

/**
 * Remove from favorites
 */
const removeFavorite = async (req, res, next) => {
  try {
    const { parking_spot_id } = req.params;

    const favorite = await Favorite.findOne({
      where: {
        user_id: req.userId,
        parking_spot_id
      }
    });

    if (!favorite) {
      return ApiResponse.notFound(res, 'Favori bulunamadı');
    }

    await favorite.destroy();

    logger.info(`Favorite removed: parking_spot ${parking_spot_id} by user ${req.userId}`);

    return ApiResponse.success(res, null, 'Favorilerden kaldırıldı');

  } catch (error) {
    next(error);
  }
};

/**
 * Get user's favorites
 */
const getFavorites = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const { count, rows } = await Favorite.findAndCountAll({
      where: { user_id: req.userId },
      include: [
        {
          model: ParkingSpot,
          as: 'parkingSpot',
          include: [
            {
              model: ParkingPhoto,
              as: 'photos',
              where: { is_primary: true },
              required: false
            }
          ]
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
 * Check if parking spot is favorited
 */
const checkFavorite = async (req, res, next) => {
  try {
    const { parking_spot_id } = req.params;

    const favorite = await Favorite.findOne({
      where: {
        user_id: req.userId,
        parking_spot_id
      }
    });

    return ApiResponse.success(res, {
      is_favorited: !!favorite
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  addFavorite,
  removeFavorite,
  getFavorites,
  checkFavorite
};

