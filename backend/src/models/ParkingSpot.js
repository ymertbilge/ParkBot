const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ParkingSpot = sequelize.define('ParkingSpot', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  owner_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  district: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  postal_code: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  location: {
    type: DataTypes.GEOMETRY('POINT', 4326),
    allowNull: false
  },
  latitude: {
    type: DataTypes.VIRTUAL,
    get() {
      const location = this.getDataValue('location');
      return location ? location.coordinates[1] : null;
    }
  },
  longitude: {
    type: DataTypes.VIRTUAL,
    get() {
      const location = this.getDataValue('location');
      return location ? location.coordinates[0] : null;
    }
  },
  hourly_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  daily_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  monthly_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  total_spots: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  available_spots: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  is_covered: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  has_security: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  has_ev_charging: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  has_handicap_access: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  has_cctv: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  width: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  height: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  length: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  entrance_height: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  is_approved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  approval_date: {
    type: DataTypes.DATE,
    allowNull: true
  },
  rejection_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  rating_average: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0.00
  },
  rating_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  total_bookings: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  device_id: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  device_status: {
    type: DataTypes.STRING(50),
    allowNull: true
  }
}, {
  tableName: 'parking_spots',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = ParkingSpot;

