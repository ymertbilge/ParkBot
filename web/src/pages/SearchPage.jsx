import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Chip,
  Rating,
  IconButton,
  InputAdornment,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Stack,
  Divider,
  Alert
} from '@mui/material';
import {
  Search as SearchIcon,
  MyLocation as MyLocationIcon,
  FilterList as FilterIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  LocalParking as ParkingIcon,
  AccessTime as TimeIcon,
  AttachMoney as MoneyIcon,
  Security as SecurityIcon,
  ElectricCar as ElectricIcon
} from '@mui/icons-material';

const mapContainerStyle = {
  width: '100%',
  height: '600px'
};

const defaultCenter = {
  lat: 41.0082, // Istanbul
  lng: 28.9784
};

// Mock parking data
const mockParkings = [
  {
    id: 1,
    name: 'Kadıköy AVM Otopark',
    address: 'Caferağa Mah. Moda Cad. No:23, Kadıköy',
    lat: 40.9877,
    lng: 29.0256,
    pricePerHour: 50,
    rating: 4.5,
    reviews: 128,
    available: 15,
    total: 50,
    features: ['24/7', 'Güvenlik', 'Kapalı'],
    distance: 1.2,
    image: null
  },
  {
    id: 2,
    name: 'Beşiktaş Merkez Otopark',
    address: 'Beşiktaş Meydan, Beşiktaş',
    lat: 41.0426,
    lng: 29.0070,
    pricePerHour: 75,
    rating: 4.8,
    reviews: 256,
    available: 8,
    total: 30,
    features: ['24/7', 'Vale', 'EV Şarj'],
    distance: 2.5,
    image: null
  },
  {
    id: 3,
    name: 'Taksim Plaza Otopark',
    address: 'Gümüşsuyu Mah. Taksim, Beyoğlu',
    lat: 41.0370,
    lng: 28.9857,
    pricePerHour: 100,
    rating: 4.3,
    reviews: 89,
    available: 3,
    total: 40,
    features: ['Güvenlik', 'Kapalı', 'Vale'],
    distance: 3.8,
    image: null
  },
  {
    id: 4,
    name: 'Ataşehir Mall Otopark',
    address: 'Atatürk Mah. Ataşehir Bulvarı, Ataşehir',
    lat: 40.9829,
    lng: 29.1251,
    pricePerHour: 45,
    rating: 4.6,
    reviews: 194,
    available: 22,
    total: 80,
    features: ['24/7', 'Kapalı', 'EV Şarj'],
    distance: 5.2,
    image: null
  }
];

const SearchPage = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [searchQuery, setSearchQuery] = useState('');
  const [center, setCenter] = useState(defaultCenter);
  const [selectedParking, setSelectedParking] = useState(null);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [favorites, setFavorites] = useState([]);

  // Check if user is parking owner - REDIRECT IF TRUE
  const isOwner = user && (user.role === 'owner' || user.role === 'admin');
  
  // Redirect owners to dashboard
  if (isOwner) {
    navigate('/dashboard');
    return null;
  }
  
  // Filters
  const [priceRange, setPriceRange] = useState([0, 200]);
  const [sortBy, setSortBy] = useState('distance');
  const [features, setFeatures] = useState({
    all24: false,
    covered: false,
    security: false,
    evCharging: false,
    valet: false
  });

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
    libraries: ['places', 'geometry']
  });

  if (loadError) {
    console.error('Google Maps yükleme hatası:', loadError);
  }

  const [map, setMap] = useState(null);

  const onLoad = useCallback((map) => {
    setMap(map);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  const handleSearch = () => {
    // In real app, this would geocode the search query and update center
    console.log('Searching for:', searchQuery);
  };

  const handleMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCenter = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setCenter(newCenter);
          if (map) {
            map.panTo(newCenter);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const toggleFavorite = (parkingId) => {
    setFavorites(prev => 
      prev.includes(parkingId) 
        ? prev.filter(id => id !== parkingId)
        : [...prev, parkingId]
    );
  };

  const getFilteredParkings = () => {
    return mockParkings.filter(parking => {
      // Price filter
      if (parking.pricePerHour < priceRange[0] || parking.pricePerHour > priceRange[1]) {
        return false;
      }
      
      // Features filter
      if (features.all24 && !parking.features.includes('24/7')) return false;
      if (features.covered && !parking.features.includes('Kapalı')) return false;
      if (features.security && !parking.features.includes('Güvenlik')) return false;
      if (features.evCharging && !parking.features.includes('EV Şarj')) return false;
      if (features.valet && !parking.features.includes('Vale')) return false;
      
      return true;
    }).sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.pricePerHour - b.pricePerHour;
        case 'rating':
          return b.rating - a.rating;
        case 'distance':
        default:
          return a.distance - b.distance;
      }
    });
  };

  const filteredParkings = getFilteredParkings();

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', pt: 3 }}>
      <Container maxWidth="xl">
        {/* Search Bar */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Otopark ara (konum, adres, isim)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Sırala</InputLabel>
                <Select
                  value={sortBy}
                  label="Sırala"
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <MenuItem value="distance">Uzaklık</MenuItem>
                  <MenuItem value="price">Fiyat</MenuItem>
                  <MenuItem value="rating">Puan</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} md={1.5}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterIcon />}
                onClick={() => setFilterDrawerOpen(true)}
              >
                Filtre
              </Button>
            </Grid>
            <Grid item xs={6} md={1.5}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<MyLocationIcon />}
                onClick={handleMyLocation}
              >
                Konumum
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Map and Results */}
        <Grid container spacing={3}>
          {/* Map */}
          <Grid item xs={12} md={7}>
            <Paper sx={{ p: 2, height: '650px' }}>
              <Typography variant="h6" gutterBottom>
                Harita Görünümü
              </Typography>
              {loadError ? (
                <Box sx={{ 
                  height: 600, 
                  bgcolor: 'grey.100', 
                  borderRadius: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  p: 4
                }}>
                  <ParkingIcon sx={{ fontSize: 100, color: 'grey.400', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Harita Geçici Olarak Kullanılamıyor
                  </Typography>
                  <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
                    Google Maps API aktifleştirilmesi gerekiyor.
                    <br />
                    Şimdilik liste görünümünü kullanabilirsiniz.
                  </Typography>
                  <Alert severity="info" sx={{ maxWidth: 500 }}>
                    <Typography variant="body2" fontWeight={600}>
                      API Aktifleştirme:
                    </Typography>
                    <Typography variant="caption">
                      1. Google Cloud Console → APIs & Services
                      <br />
                      2. "Maps JavaScript API" ara
                      <br />
                      3. "Enable" butonuna tıkla
                    </Typography>
                  </Alert>
                </Box>
              ) : isLoaded ? (
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={center}
                  zoom={13}
                  onLoad={onLoad}
                  onUnmount={onUnmount}
                  options={{
                    streetViewControl: false,
                    mapTypeControl: false
                  }}
                >
                  {filteredParkings.map((parking) => (
                    <Marker
                      key={parking.id}
                      position={{ lat: parking.lat, lng: parking.lng }}
                      onClick={() => setSelectedParking(parking)}
                      icon={{
                        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
                          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" fill="#667eea"/>
                            <text x="12" y="16" text-anchor="middle" fill="white" font-size="12" font-weight="bold">P</text>
                          </svg>
                        `),
                        scaledSize: new window.google.maps.Size(40, 40)
                      }}
                    />
                  ))}

                  {selectedParking && (
                    <InfoWindow
                      position={{ lat: selectedParking.lat, lng: selectedParking.lng }}
                      onCloseClick={() => setSelectedParking(null)}
                    >
                      <Box sx={{ p: 1, maxWidth: 200 }}>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {selectedParking.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {selectedParking.address}
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body2" color="primary" fontWeight={600}>
                            ₺{selectedParking.pricePerHour}/saat
                          </Typography>
                          <Typography variant="caption">
                            {selectedParking.available}/{selectedParking.total} müsait
                          </Typography>
                        </Box>
                        <Button
                          size="small"
                          fullWidth
                          variant="contained"
                          sx={{ mt: 1 }}
                          onClick={() => navigate(`/parking/${selectedParking.id}`)}
                        >
                          Detay
                        </Button>
                      </Box>
                    </InfoWindow>
                  )}
                </GoogleMap>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Typography>Harita yükleniyor...</Typography>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Results List */}
          <Grid item xs={12} md={5}>
            <Paper sx={{ p: 2, height: '650px', overflow: 'auto' }}>
              <Typography variant="h6" gutterBottom>
                Bulunan Otoparklar ({filteredParkings.length})
              </Typography>
              
              <Stack spacing={2}>
                {filteredParkings.map((parking) => (
                  <Card 
                    key={parking.id}
                    sx={{ 
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 4,
                        transform: 'translateY(-2px)'
                      }
                    }}
                    onClick={() => navigate(`/parking/${parking.id}`)}
                  >
                    <Box sx={{ display: 'flex' }}>
                      <Box
                        sx={{
                          width: 140,
                          height: 140,
                          bgcolor: 'grey.200',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <ParkingIcon sx={{ fontSize: 60, color: 'grey.400' }} />
                      </Box>
                      <Box sx={{ flex: 1, p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography variant="h6" fontWeight={600}>
                            {parking.name}
                          </Typography>
                          <IconButton 
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(parking.id);
                            }}
                          >
                            {favorites.includes(parking.id) ? (
                              <FavoriteIcon color="error" />
                            ) : (
                              <FavoriteBorderIcon />
                            )}
                          </IconButton>
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {parking.address}
                        </Typography>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Rating value={parking.rating} precision={0.5} size="small" readOnly />
                          <Typography variant="caption">
                            ({parking.reviews} yorum)
                          </Typography>
                        </Box>

                        <Stack direction="row" spacing={0.5} sx={{ mb: 1, flexWrap: 'wrap' }}>
                          {parking.features.map((feature, idx) => (
                            <Chip key={idx} label={feature} size="small" />
                          ))}
                        </Stack>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="h6" color="primary" fontWeight={700}>
                            ₺{parking.pricePerHour}/saat
                          </Typography>
                          <Typography 
                            variant="body2" 
                            color={parking.available < 5 ? 'error.main' : 'success.main'}
                            fontWeight={600}
                          >
                            {parking.available} müsait
                          </Typography>
                        </Box>

                        <Typography variant="caption" color="text.secondary">
                          {parking.distance} km uzaklıkta
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                ))}
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 320, p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Filtreler
          </Typography>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" gutterBottom>
            Fiyat Aralığı
          </Typography>
          <Slider
            value={priceRange}
            onChange={(e, newValue) => setPriceRange(newValue)}
            valueLabelDisplay="auto"
            min={0}
            max={200}
            step={10}
            marks={[
              { value: 0, label: '₺0' },
              { value: 200, label: '₺200+' }
            ]}
            sx={{ mb: 3 }}
          />

          <Typography variant="subtitle2" gutterBottom>
            Özellikler
          </Typography>
          <List>
            <ListItem>
              <FormControl component="fieldset">
                <Stack spacing={1}>
                  {[
                    { key: 'all24', label: '24/7 Açık' },
                    { key: 'covered', label: 'Kapalı Otopark' },
                    { key: 'security', label: 'Güvenlik' },
                    { key: 'evCharging', label: 'EV Şarj İstasyonu' },
                    { key: 'valet', label: 'Vale Hizmeti' }
                  ].map((feature) => (
                    <Box key={feature.key}>
                      <label>
                        <input
                          type="checkbox"
                          checked={features[feature.key]}
                          onChange={(e) => setFeatures(prev => ({
                            ...prev,
                            [feature.key]: e.target.checked
                          }))}
                        />
                        {' '}{feature.label}
                      </label>
                    </Box>
                  ))}
                </Stack>
              </FormControl>
            </ListItem>
          </List>

          <Button
            fullWidth
            variant="contained"
            onClick={() => setFilterDrawerOpen(false)}
            sx={{ mt: 3 }}
          >
            Filtreleri Uygula
          </Button>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => {
              setPriceRange([0, 200]);
              setFeatures({
                all24: false,
                covered: false,
                security: false,
                evCharging: false,
                valet: false
              });
            }}
            sx={{ mt: 1 }}
          >
            Sıfırla
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
};

export default SearchPage;
