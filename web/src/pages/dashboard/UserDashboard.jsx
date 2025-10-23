import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Button,
  Avatar,
  Chip,
  LinearProgress,
  Stack,
  Divider,
  IconButton,
  Alert
} from '@mui/material';
import {
  LocalParking as ParkingIcon,
  BookOnline as BookingIcon,
  AttachMoney as MoneyIcon,
  Favorite as FavoriteIcon,
  Add as AddIcon,
  ArrowForward as ArrowIcon,
  CalendarToday as CalendarIcon
} from '@mui/icons-material';
import api from '../../utils/api';

const UserDashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    activeBookings: 0,
    totalSpent: 0,
    favoriteCount: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [upcomingBooking, setUpcomingBooking] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load user stats
      const [bookingsRes, favoritesRes] = await Promise.all([
        api.get('/bookings/my-bookings'),
        api.get('/favorites')
      ]);

      const bookings = bookingsRes.data.data || [];
      const favorites = favoritesRes.data.data || [];

      // Calculate stats
      const activeBookings = bookings.filter(b => b.status === 'active').length;
      const totalSpent = bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, b) => sum + parseFloat(b.totalPrice || 0), 0);

      const upcomingBookings = bookings
        .filter(b => b.status === 'confirmed' || b.status === 'active')
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

      setStats({
        totalBookings: bookings.length,
        activeBookings,
        totalSpent,
        favoriteCount: favorites.length
      });

      setRecentBookings(bookings.slice(0, 5));
      setUpcomingBooking(upcomingBookings[0] || null);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Günaydın';
    if (hour < 18) return 'İyi günler';
    return 'İyi akşamlar';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'confirmed': return 'primary';
      case 'completed': return 'default';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active': return 'Aktif';
      case 'confirmed': return 'Onaylandı';
      case 'completed': return 'Tamamlandı';
      case 'cancelled': return 'İptal Edildi';
      default: return status;
    }
  };

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>Yükleniyor...</Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          {getGreeting()}, {user?.firstName || user?.name}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          İşte bugünkü özetiniz
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'primary.main',
              bgcolor: 'primary.lighter',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' }
            }}
            onClick={() => navigate('/dashboard/bookings')}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Rezervasyon
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalBookings}
                  </Typography>
                  <Typography variant="caption" color="success.main" fontWeight={600}>
                    {stats.activeBookings} aktif
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <BookingIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'success.main',
              bgcolor: 'success.lighter',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              '&:hover': { transform: 'translateY(-4px)' }
            }}
            onClick={() => navigate('/dashboard/favorites')}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Favorilerim
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.favoriteCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    kayıtlı otopark
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
                  <FavoriteIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'warning.main',
              bgcolor: 'warning.lighter'
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Harcama
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    ₺{stats.totalSpent.toFixed(0)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    bu ay
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56 }}>
                  <MoneyIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Upcoming Booking Alert */}
      {upcomingBooking && (
        <Alert 
          severity="info" 
          icon={<CalendarIcon />}
          sx={{ mb: 3 }}
          action={
            <Button 
              color="inherit" 
              size="small"
              onClick={() => navigate(`/dashboard/bookings`)}
            >
              Detay
            </Button>
          }
        >
          <Typography variant="body2" fontWeight={600}>
            Yaklaşan Rezervasyon
          </Typography>
          <Typography variant="caption">
            {upcomingBooking.parkingSpot?.name || 'Otopark'} - {' '}
            {new Date(upcomingBooking.startTime).toLocaleString('tr-TR')}
          </Typography>
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Hızlı İşlemler
            </Typography>
            <Stack spacing={2}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/search')}
              >
                Yeni Rezervasyon
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FavoriteIcon />}
                onClick={() => navigate('/dashboard/favorites')}
              >
                Favorilerim
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<BookingIcon />}
                onClick={() => navigate('/dashboard/bookings')}
              >
                Rezervasyonlarım
              </Button>
            </Stack>
          </Paper>
        </Grid>

        {/* Recent Bookings */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Son Rezervasyonlar
              </Typography>
              <Button
                endIcon={<ArrowIcon />}
                onClick={() => navigate('/dashboard/bookings')}
              >
                Tümü
              </Button>
            </Box>

            {recentBookings.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ParkingIcon sx={{ fontSize: 60, color: 'grey.300', mb: 2 }} />
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  Henüz rezervasyonunuz yok
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => navigate('/search')}
                  sx={{ mt: 2 }}
                >
                  Otopark Ara
                </Button>
              </Box>
            ) : (
              <Stack spacing={2}>
                {recentBookings.map((booking) => (
                  <Card 
                    key={booking.id}
                    sx={{ 
                      cursor: 'pointer',
                      '&:hover': { boxShadow: 2 }
                    }}
                    onClick={() => navigate('/dashboard/bookings')}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                            {booking.parkingSpot?.name || 'Otopark'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {new Date(booking.startTime).toLocaleDateString('tr-TR')} - {' '}
                            {new Date(booking.endTime).toLocaleDateString('tr-TR')}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            <Chip 
                              label={getStatusText(booking.status)}
                              color={getStatusColor(booking.status)}
                              size="small"
                            />
                            <Chip 
                              label={`₺${booking.totalPrice}`}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        </Box>
                        <IconButton size="small">
                          <ArrowIcon />
                        </IconButton>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default UserDashboard;

