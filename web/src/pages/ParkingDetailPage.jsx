import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Chip,
  Rating,
  Divider,
  Avatar,
  Card,
  CardContent,
  TextField,
  IconButton,
  Stack,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ImageList,
  ImageListItem
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  Share as ShareIcon,
  LocalParking as ParkingIcon,
  AccessTime as TimeIcon,
  Security as SecurityIcon,
  ElectricCar as ElectricIcon,
  CheckCircle as CheckIcon,
  Star as StarIcon,
  Send as SendIcon,
  MoreVert as MoreIcon,
  ZoomIn as ZoomIcon
} from '@mui/icons-material';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '300px'
};

// Mock data
const mockParking = {
  id: 1,
  name: 'Kadıköy AVM Otopark',
  address: 'Caferağa Mah. Moda Cad. No:23, Kadıköy, İstanbul',
  lat: 40.9877,
  lng: 29.0256,
  pricePerHour: 50,
  pricePerDay: 400,
  rating: 4.5,
  reviews: 128,
  available: 15,
  total: 50,
  description: 'Modern ve güvenli kapalı otopark. 7/24 güvenlik kamerası ve profesyonel güvenlik ekibi. Araç yıkama ve bakım hizmetleri mevcuttur.',
  features: [
    { icon: <TimeIcon />, label: '24/7 Açık' },
    { icon: <SecurityIcon />, label: 'Güvenlik Kamerası' },
    { icon: <ParkingIcon />, label: 'Kapalı Otopark' },
    { icon: <ElectricIcon />, label: 'EV Şarj İstasyonu' },
    { icon: <CheckIcon />, label: 'Vale Hizmet' },
    { icon: <CheckIcon />, label: 'Araç Yıkama' }
  ],
  owner: {
    name: 'Ahmet Yılmaz',
    avatar: null,
    rating: 4.8,
    parkings: 5
  },
  images: [
    null, null, null, null // Placeholder for images
  ],
  openingHours: {
    weekdays: '00:00 - 24:00',
    weekend: '00:00 - 24:00'
  }
};

const mockReviews = [
  {
    id: 1,
    user: 'Ayşe Demir',
    avatar: null,
    rating: 5,
    date: '2024-10-15',
    comment: 'Çok temiz ve güvenli bir otopark. Personel son derece ilgili. Kesinlikle tavsiye ederim.'
  },
  {
    id: 2,
    user: 'Mehmet Kaya',
    avatar: null,
    rating: 4,
    date: '2024-10-10',
    comment: 'Fiyatları uygun, konumu merkezi. Sadece hafta sonları biraz kalabalık oluyor.'
  },
  {
    id: 3,
    user: 'Fatma Şahin',
    avatar: null,
    rating: 5,
    date: '2024-10-05',
    comment: 'Vale hizmeti harika! Araç teslim-tesellüm çok hızlı. EV şarj istasyonu da büyük avantaj.'
  }
];

const ParkingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [isFavorite, setIsFavorite] = useState(false);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

  // Check if current user is the owner of this parking spot
  const isOwner = user && mockParking.owner && user.id === mockParking.owner.id;

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY,
    libraries: ['places']
  });

  if (loadError) {
    console.error('Google Maps yükleme hatası:', loadError);
  }

  const handleBooking = () => {
    setBookingDialogOpen(true);
  };

  const handleConfirmBooking = () => {
    // Navigate to booking page with parking data
    navigate('/payment', {
      state: {
        booking: {
          parkingId: mockParking.id,
          parkingName: mockParking.name,
          location: mockParking.address,
          pricePerHour: mockParking.pricePerHour,
          // Will be set in booking dialog
          startDate: '2024-10-25 14:00',
          endDate: '2024-10-25 18:00',
          duration: 4,
          totalPrice: mockParking.pricePerHour * 4
        }
      }
    });
  };

  return (
    <Box sx={{ bgcolor: '#f5f5f5', minHeight: '100vh', py: 3 }}>
      <Container maxWidth="lg">
        {/* Back Button */}
        <Button
          startIcon={<BackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mb: 2 }}
        >
          Geri
        </Button>

        {/* Header */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
            <Box>
              <Typography variant="h4" fontWeight={700} gutterBottom>
                {mockParking.name}
              </Typography>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                {mockParking.address}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Rating value={mockParking.rating} precision={0.5} size="small" readOnly />
                  <Typography variant="body2" fontWeight={600}>
                    {mockParking.rating}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ({mockParking.reviews} yorum)
                  </Typography>
                </Box>
                <Chip 
                  label={mockParking.available < 5 ? 'Az Yer Kaldı!' : `${mockParking.available} Yer Müsait`}
                  color={mockParking.available < 5 ? 'error' : 'success'}
                  size="small"
                />
              </Box>
            </Box>
            <Stack direction="row" spacing={1}>
              <IconButton onClick={() => setIsFavorite(!isFavorite)}>
                {isFavorite ? <FavoriteIcon color="error" /> : <FavoriteBorderIcon />}
              </IconButton>
              <IconButton>
                <ShareIcon />
              </IconButton>
            </Stack>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {/* Left Side */}
          <Grid item xs={12} md={8}>
            {/* Images */}
            <Paper sx={{ p: 2, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Fotoğraflar
              </Typography>
              <ImageList cols={4} gap={8}>
                {mockParking.images.map((img, index) => (
                  <ImageListItem 
                    key={index}
                    sx={{ 
                      cursor: 'pointer',
                      '&:hover': { opacity: 0.8 }
                    }}
                    onClick={() => setSelectedImage(index)}
                  >
                    <Box
                      sx={{
                        width: '100%',
                        height: 150,
                        bgcolor: 'grey.200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: 1
                      }}
                    >
                      <ParkingIcon sx={{ fontSize: 50, color: 'grey.400' }} />
                    </Box>
                  </ImageListItem>
                ))}
              </ImageList>
            </Paper>

            {/* Description */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Açıklama
              </Typography>
              <Typography variant="body1" paragraph>
                {mockParking.description}
              </Typography>
            </Paper>

            {/* Features */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Özellikler
              </Typography>
              <Grid container spacing={2}>
                {mockParking.features.map((feature, index) => (
                  <Grid item xs={6} sm={4} key={index}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ color: 'primary.main' }}>{feature.icon}</Box>
                      <Typography variant="body2">{feature.label}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>

            {/* Map */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Konum
              </Typography>
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={{ lat: mockParking.lat, lng: mockParking.lng }}
                  zoom={15}
                  options={{
                    streetViewControl: false,
                    mapTypeControl: false
                  }}
                >
                  <Marker position={{ lat: mockParking.lat, lng: mockParking.lng }} />
                </GoogleMap>
              ) : (
                <Box sx={{ height: 300, bgcolor: 'grey.200', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography>Harita yükleniyor...</Typography>
                </Box>
              )}
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                {mockParking.address}
              </Typography>
            </Paper>

            {/* Reviews */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Değerlendirmeler ({mockReviews.length})
              </Typography>

              {/* Add Review */}
              <Card sx={{ mb: 3, bgcolor: 'grey.50' }}>
                <CardContent>
                  <Typography variant="subtitle2" gutterBottom>
                    Değerlendirme Yap
                  </Typography>
                  <Rating
                    value={newReview.rating}
                    onChange={(e, value) => setNewReview(prev => ({ ...prev, rating: value }))}
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Deneyiminizi paylaşın..."
                    value={newReview.comment}
                    onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                    sx={{ mb: 2 }}
                  />
                  <Button variant="contained" startIcon={<SendIcon />}>
                    Gönder
                  </Button>
                </CardContent>
              </Card>

              {/* Reviews List */}
              <Stack spacing={2}>
                {mockReviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar>{review.user.charAt(0)}</Avatar>
                          <Box>
                            <Typography variant="subtitle2" fontWeight={600}>
                              {review.user}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(review.date).toLocaleDateString('tr-TR')}
                            </Typography>
                          </Box>
                        </Box>
                        <Rating value={review.rating} size="small" readOnly />
                      </Box>
                      <Typography variant="body2">
                        {review.comment}
                      </Typography>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Paper>
          </Grid>

          {/* Right Side - Booking Card */}
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
              <Typography variant="h4" color="primary" fontWeight={700} gutterBottom>
                ₺{mockParking.pricePerHour}
                <Typography component="span" variant="body1" color="text.secondary">
                  {' '}/saat
                </Typography>
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Günlük: ₺{mockParking.pricePerDay}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Çalışma Saatleri
              </Typography>
              <Typography variant="body2" gutterBottom>
                Hafta içi: {mockParking.openingHours.weekdays}
              </Typography>
              <Typography variant="body2" gutterBottom>
                Hafta sonu: {mockParking.openingHours.weekend}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Müsaitlik
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Dolu
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {mockParking.total - mockParking.available}/{mockParking.total}
                </Typography>
              </Box>

              {isOwner ? (
                <Alert severity="info" sx={{ mb: 2 }}>
                  Kendi otoparklarınıza rezervasyon yapamazsınız
                </Alert>
              ) : (
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={handleBooking}
                  sx={{ mb: 2 }}
                >
                  Rezervasyon Yap
                </Button>
              )}

              <Divider sx={{ my: 2 }} />

              {/* Owner Info */}
              <Typography variant="subtitle2" gutterBottom>
                Otopark Sahibi
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ width: 50, height: 50, bgcolor: 'primary.main' }}>
                  {mockParking.owner.name.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {mockParking.owner.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                    <Typography variant="caption">
                      {mockParking.owner.rating} • {mockParking.owner.parkings} otopark
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Button fullWidth variant="outlined">
                İletişime Geç
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>

      {/* Booking Dialog */}
      <Dialog open={bookingDialogOpen} onClose={() => setBookingDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Rezervasyon Bilgileri</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField
              label="Giriş Tarihi ve Saati"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              defaultValue="2024-10-25T14:00"
            />
            <TextField
              label="Çıkış Tarihi ve Saati"
              type="datetime-local"
              fullWidth
              InputLabelProps={{ shrink: true }}
              defaultValue="2024-10-25T18:00"
            />
            <TextField
              label="Araç Plakası"
              fullWidth
              placeholder="34 ABC 123"
            />
            <TextField
              label="Araç Modeli (Opsiyonel)"
              fullWidth
              placeholder="Toyota Corolla"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBookingDialogOpen(false)}>İptal</Button>
          <Button variant="contained" onClick={handleConfirmBooking}>
            Ödemeye Geç
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ParkingDetailPage;
