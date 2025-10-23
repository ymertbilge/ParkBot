# ParkBot Web Application

Modern, responsive web application for ParkBot parking sharing platform.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **UI Library**: Material-UI (MUI) v5
- **State Management**: Redux Toolkit
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Maps**: Google Maps API
- **Forms**: Formik + Yup
- **Notifications**: React Toastify

## Features

- 🔐 User authentication (login/register)
- 🗺️ Map-based parking search
- 📍 Location-based filtering
- 📅 Real-time booking system
- 💳 Dual payment gateway integration (Iyzico & PayTR)
- ⭐ Reviews and ratings
- ❤️ Favorites system
- 👤 User dashboard
- 🚗 Parking owner management panel
- 📱 Fully responsive design
- 🌐 Turkish localization

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn

### Steps

1. Install dependencies:
```bash
cd web
npm install
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Configure environment variables in `.env`:
```env
VITE_API_URL=http://localhost:3000/api
VITE_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
```

4. Start development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3001`

## Project Structure

```
web/
├── public/              # Static files
├── src/
│   ├── components/      # Reusable components
│   ├── layouts/         # Layout components
│   ├── pages/           # Page components
│   ├── store/           # Redux store and slices
│   ├── utils/           # Utility functions
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # Entry point
│   └── theme.js         # MUI theme configuration
├── index.html
├── vite.config.js
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Pages

### Public Pages
- `/` - Home page
- `/search` - Parking search with map
- `/parking/:id` - Parking spot details
- `/login` - User login
- `/register` - User registration

### Protected Pages (Dashboard)
- `/dashboard` - Dashboard overview
- `/dashboard/bookings` - User bookings
- `/dashboard/parking-spots` - Owner's parking spots
- `/dashboard/favorites` - Favorite parking spots
- `/dashboard/profile` - User profile

## State Management

Redux Toolkit is used for state management with the following slices:

- **auth**: Authentication state (user, token, login, register)
- **parking**: Parking spots data (search, list, details)
- **booking**: Booking management (create, list, cancel)
- **ui**: UI state (sidebar, filters, map settings)

## API Integration

All API calls are made through Axios with:
- Automatic JWT token injection
- Request/response interceptors
- Error handling
- 401 auto-redirect to login

Example:
```javascript
import api from '@/utils/api';

// GET request
const response = await api.get('/parking');

// POST request with auth
const response = await api.post('/bookings', bookingData);
```

## Styling

Material-UI (MUI) v5 is used with:
- Custom theme configuration
- Responsive breakpoints
- Consistent design system
- Turkish color palette

Theme file: `src/theme.js`

## Maps Integration

Google Maps API is integrated for:
- Parking spot locations
- Location-based search
- Distance calculations
- Route planning

## Forms

Formik + Yup for:
- Form validation
- Error handling
- Turkish validation messages

## Deployment

### Build

```bash
npm run build
```

Output will be in `dist/` directory.

### Deploy to Production

1. Build the application
2. Upload `dist/` contents to web server
3. Configure environment variables
4. Set up reverse proxy (nginx/Apache)
5. Enable HTTPS

### nginx Configuration

```nginx
server {
    listen 80;
    server_name parkbot.com.tr;

    root /var/www/parkbot/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Performance Optimization

- Code splitting with React.lazy()
- Image optimization
- Lazy loading for maps
- Redux persistence
- API response caching

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Proprietary

