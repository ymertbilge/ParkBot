# ParkBot Backend API

RESTful API backend for ParkBot parking sharing application.

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL 15 with PostGIS
- **Cache**: Redis
- **ORM**: Sequelize
- **Authentication**: JWT
- **Payment**: Iyzico & PayTR
- **File Upload**: Multer
- **Validation**: Express Validator

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   ├── controllers/      # Request handlers
│   ├── middleware/       # Custom middleware
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── services/         # Business logic & external services
│   ├── utils/            # Utility functions
│   └── server.js         # Entry point
├── database/
│   └── init.sql          # Database initialization
├── logs/                 # Application logs
├── uploads/              # Uploaded files
├── package.json
└── Dockerfile
```

## Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 15 with PostGIS extension
- Redis

### Steps

1. Install dependencies:
```bash
npm install
```

2. Copy environment file:
```bash
cp env.example .env
```

3. Configure environment variables in `.env`

4. Start PostgreSQL and Redis (or use Docker):
```bash
docker-compose up -d postgres redis
```

5. Initialize database:
```bash
npm run migrate
```

6. Start development server:
```bash
npm run dev
```

## Environment Variables

See `env.example` for all required environment variables.

Key variables:
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_URL`: Redis connection string
- `JWT_SECRET`: Secret for JWT token generation
- `IYZICO_API_KEY`: Iyzico payment gateway API key
- `PAYTR_MERCHANT_ID`: PayTR payment gateway merchant ID
- `GOOGLE_MAPS_API_KEY`: Google Maps API key

## API Documentation

### Authentication

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "phone": "+905551234567",
  "password": "password123",
  "first_name": "Ahmet",
  "last_name": "Yılmaz",
  "role": "customer"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

### Parking Spots

#### Search Parking Spots
```
GET /api/parking?latitude=41.0082&longitude=28.9784&radius=5&city=Istanbul
```

#### Create Parking Spot
```
POST /api/parking
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Kadıköy Güvenli Otopark",
  "description": "Kapalı otopark",
  "address": "Kadıköy, Istanbul",
  "city": "Istanbul",
  "latitude": 40.9903,
  "longitude": 29.0263,
  "hourly_price": 25.00,
  "daily_price": 150.00,
  "total_spots": 1
}
```

### Bookings

#### Create Booking
```
POST /api/bookings
Authorization: Bearer {token}
Content-Type: application/json

{
  "parking_spot_id": "uuid",
  "start_time": "2024-01-15T10:00:00Z",
  "end_time": "2024-01-15T18:00:00Z"
}
```

#### Get My Bookings
```
GET /api/bookings/my-bookings?status=confirmed&page=1&limit=10
Authorization: Bearer {token}
```

### Payments

#### Initialize Iyzico Payment
```
POST /api/payments/iyzico
Authorization: Bearer {token}
Content-Type: application/json

{
  "booking_id": "uuid",
  "card_info": {
    "cardHolderName": "AHMET YILMAZ",
    "cardNumber": "5528790000000008",
    "expireMonth": "12",
    "expireYear": "2030",
    "cvc": "123"
  },
  "installment": 1
}
```

### Reviews

#### Create Review
```
POST /api/reviews
Authorization: Bearer {token}
Content-Type: application/json

{
  "booking_id": "uuid",
  "rating": 5,
  "comment": "Harika bir deneyimdi!",
  "cleanliness_rating": 5,
  "security_rating": 5,
  "accessibility_rating": 4
}
```

### Favorites

#### Add to Favorites
```
POST /api/favorites
Authorization: Bearer {token}
Content-Type: application/json

{
  "parking_spot_id": "uuid"
}
```

## Database Schema

### Main Tables

- **users**: User accounts (customers, owners, admins)
- **parking_spots**: Parking locations with PostGIS coordinates
- **bookings**: Reservations with status tracking
- **payments**: Payment transactions
- **reviews**: User reviews and ratings
- **favorites**: Favorite parking spots
- **notifications**: User notifications
- **promo_codes**: Promotional codes and discounts

### Location Queries

PostGIS is used for efficient location-based queries:

```sql
-- Find parking spots within 5km radius
SELECT * FROM parking_spots
WHERE ST_DWithin(
  location,
  ST_GeomFromText('POINT(28.9784 41.0082)', 4326),
  5 / 111.32
);
```

## Testing

Run tests:
```bash
npm test
```

Run with coverage:
```bash
npm test -- --coverage
```

## Deployment

### Docker

Build image:
```bash
docker build -t parkbot-backend .
```

Run with docker-compose:
```bash
docker-compose up
```

### Production

1. Set `NODE_ENV=production`
2. Configure production database
3. Set secure `JWT_SECRET`
4. Configure production payment gateway credentials
5. Enable SSL/TLS
6. Set up monitoring and logging

## Security

- Helmet.js for security headers
- Rate limiting on all routes
- JWT authentication
- Input validation with express-validator
- Password hashing with bcrypt
- CORS configuration
- SQL injection prevention with Sequelize

## Performance

- Redis caching
- Database indexing
- Connection pooling
- Pagination on list endpoints
- Spatial indexing with PostGIS

## Logging

Logs are stored in `logs/` directory:
- `error.log`: Error logs
- `combined.log`: All logs

Winston logger is used with different levels:
- error
- warn
- info
- debug

## License

Proprietary

