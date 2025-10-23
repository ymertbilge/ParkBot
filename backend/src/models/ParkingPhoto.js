const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ParkingPhoto = sequelize.define('ParkingPhoto', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  parking_spot_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'parking_spots',
      key: 'id'
    }
  },
  photo_url: {
    type: DataTypes.STRING(500),
    allowNull: false
  },
  is_primary: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  display_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'parking_photos',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

module.exports = ParkingPhoto;

