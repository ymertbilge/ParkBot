const User = require('./User');
const Vehicle = require('./Vehicle');
const ParkingSpot = require('./ParkingSpot');
const ParkingPhoto = require('./ParkingPhoto');
const Booking = require('./Booking');
const Payment = require('./Payment');
const Review = require('./Review');
const Favorite = require('./Favorite');
const Notification = require('./Notification');
const PromoCode = require('./PromoCode');

// Define associations

// User associations
User.hasMany(Vehicle, { foreignKey: 'user_id', as: 'vehicles' });
User.hasMany(ParkingSpot, { foreignKey: 'owner_id', as: 'parkingSpots' });
User.hasMany(Booking, { foreignKey: 'user_id', as: 'bookings' });
User.hasMany(Payment, { foreignKey: 'user_id', as: 'payments' });
User.hasMany(Review, { foreignKey: 'user_id', as: 'reviews' });
User.hasMany(Favorite, { foreignKey: 'user_id', as: 'favorites' });
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });

// Vehicle associations
Vehicle.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Vehicle.hasMany(Booking, { foreignKey: 'vehicle_id', as: 'bookings' });

// ParkingSpot associations
ParkingSpot.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
ParkingSpot.hasMany(ParkingPhoto, { foreignKey: 'parking_spot_id', as: 'photos' });
ParkingSpot.hasMany(Booking, { foreignKey: 'parking_spot_id', as: 'bookings' });
ParkingSpot.hasMany(Review, { foreignKey: 'parking_spot_id', as: 'reviews' });
ParkingSpot.hasMany(Favorite, { foreignKey: 'parking_spot_id', as: 'favorites' });

// ParkingPhoto associations
ParkingPhoto.belongsTo(ParkingSpot, { foreignKey: 'parking_spot_id', as: 'parkingSpot' });

// Booking associations
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Booking.belongsTo(ParkingSpot, { foreignKey: 'parking_spot_id', as: 'parkingSpot' });
Booking.belongsTo(Vehicle, { foreignKey: 'vehicle_id', as: 'vehicle' });
Booking.hasOne(Payment, { foreignKey: 'booking_id', as: 'payment' });
Booking.hasOne(Review, { foreignKey: 'booking_id', as: 'review' });

// Payment associations
Payment.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });
Payment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Review associations
Review.belongsTo(Booking, { foreignKey: 'booking_id', as: 'booking' });
Review.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Review.belongsTo(ParkingSpot, { foreignKey: 'parking_spot_id', as: 'parkingSpot' });

// Favorite associations
Favorite.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Favorite.belongsTo(ParkingSpot, { foreignKey: 'parking_spot_id', as: 'parkingSpot' });

// Notification associations
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  Vehicle,
  ParkingSpot,
  ParkingPhoto,
  Booking,
  Payment,
  Review,
  Favorite,
  Notification,
  PromoCode
};

