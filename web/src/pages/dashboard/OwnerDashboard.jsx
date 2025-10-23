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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton
} from '@mui/material';
import {
  LocalParking as ParkingIcon,
  BookOnline as BookingIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Star as StarIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import api from '../../utils/api';

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalParkingSpots: 0,
    activeBookings: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    averageRating: 0,
    totalReviews: 0
  });
  const [parkingSpots, setParkingSpots] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [revenueData, setRevenueData] = useState([]);

  useEffect(() => {
    loadOwnerData();
  }, []);

  const loadOwnerData = async () => {
    try {
      setLoading(true);
      
      // Load owner's parking spots and bookings
      const [parkingSpotsRes, bookingsRes] = await Promise.all([
        api.get('/parking?owner=me'),
        api.get('/bookings/owner-bookings')
      ]);

      const parkingSpots = parkingSpotsRes.data.data || [];
      const bookings = bookingsRes.data.data || [];

      // Calculate stats
      const activeBookings = bookings.filter(b => b.status === 'active' || b.status === 'confirmed').length;
      const completedBookings = bookings.filter(b => b.status === 'completed');
      const totalRevenue = completedBookings.reduce((sum, b) => sum + parseFloat(b.totalPrice || 0), 0);
      
      // Calculate monthly revenue (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const monthlyRevenue = completedBookings
        .filter(b => new Date(b.endTime) >= thirtyDaysAgo)
        .reduce((sum, b) => sum + parseFloat(b.totalPrice || 0), 0);

      // Calculate average rating
      const ratings = parkingSpots
        .filter(p => p.rating && p.rating > 0)
        .map(p => p.rating);
      const averageRating = ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
        : 0;
      const totalReviews = parkingSpots.reduce((sum, p) => sum + (p.reviewCount || 0), 0);

      setStats({
        totalParkingSpots: parkingSpots.length,
        activeBookings,
        totalRevenue,
        monthlyRevenue,
        averageRating,
        totalReviews
      });

      setParkingSpots(parkingSpots.slice(0, 5));
      setRecentBookings(bookings.slice(0, 5));

      // Mock revenue data (in real app, get from API)
      setRevenueData([
        { month: 'Oca', revenue: Math.round(monthlyRevenue * 0.6) },
        { month: 'Şub', revenue: Math.round(monthlyRevenue * 0.7) },
        { month: 'Mar', revenue: Math.round(monthlyRevenue * 0.8) },
        { month: 'Nis', revenue: Math.round(monthlyRevenue * 0.9) },
        { month: 'May', revenue: Math.round(monthlyRevenue) }
      ]);

    } catch (error) {
      console.error('Error loading owner data:', error);
    } finally {
      setLoading(false);
    }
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
      case 'cancelled': return 'İptal';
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
          Otopark Sahibi Dashboard 🏢
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Merhaba {user?.firstName || user?.name}, işletmenizin özetini görüntülüyorsunuz
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'primary.main',
              bgcolor: 'primary.lighter',
              cursor: 'pointer',
              '&:hover': { transform: 'translateY(-4px)', transition: 'transform 0.2s' }
            }}
            onClick={() => navigate('/dashboard/parking-spots')}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Otoparklarım
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalParkingSpots}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    toplam otopark
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <ParkingIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'success.main',
              bgcolor: 'success.lighter'
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Aktif Rezervasyonlar
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.activeBookings}
                  </Typography>
                  <Typography variant="caption" color="success.main" fontWeight={600}>
                    şu anda aktif
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
                  <BookingIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'warning.main',
              bgcolor: 'warning.lighter'
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Aylık Gelir
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    ₺{stats.monthlyRevenue.toFixed(0)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    son 30 gün
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56 }}>
                  <MoneyIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card 
            elevation={0}
            sx={{ 
              borderLeft: 4,
              borderColor: 'error.main',
              bgcolor: 'error.lighter'
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Ortalama Puan
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.averageRating.toFixed(1)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats.totalReviews} değerlendirme
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'error.main', width: 56, height: 56 }}>
                  <StarIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Revenue Chart */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Gelir Trendi
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => `₺${value}`} />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#667eea" 
                  strokeWidth={3}
                  dot={{ fill: '#667eea', r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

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
                onClick={() => navigate('/dashboard/parking-spots/new')}
              >
                Yeni Otopark Ekle
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<BookingIcon />}
                onClick={() => navigate('/dashboard/bookings')}
              >
                Rezervasyonları Gör
              </Button>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<MoneyIcon />}
                onClick={() => navigate('/dashboard/revenue')}
              >
                Gelir Raporları
              </Button>
            </Stack>

            <Box sx={{ mt: 3, p: 2, bgcolor: 'success.lighter', borderRadius: 2 }}>
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Toplam Kazanç
              </Typography>
              <Typography variant="h5" color="success.main" fontWeight={700}>
                ₺{stats.totalRevenue.toFixed(0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                tüm zamanlar
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* My Parking Spots */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Otoparklarım
              </Typography>
              <Button onClick={() => navigate('/dashboard/parking-spots')}>
                Tümü
              </Button>
            </Box>

            {parkingSpots.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ParkingIcon sx={{ fontSize: 60, color: 'grey.300', mb: 2 }} />
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  Henüz otopark eklemediniz
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => navigate('/dashboard/parking-spots/new')}
                  sx={{ mt: 2 }}
                >
                  İlk Otoparkı Ekle
                </Button>
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Otopark</strong></TableCell>
                      <TableCell><strong>Fiyat</strong></TableCell>
                      <TableCell><strong>Puan</strong></TableCell>
                      <TableCell align="right"><strong>İşlemler</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {parkingSpots.map((spot) => (
                      <TableRow key={spot.id} hover>
                        <TableCell>{spot.name}</TableCell>
                        <TableCell>₺{spot.pricePerHour}/saat</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <StarIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                            <Typography variant="body2">
                              {spot.rating || 0}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton 
                            size="small"
                            onClick={() => navigate(`/parking/${spot.id}`)}
                          >
                            <ViewIcon fontSize="small" />
                          </IconButton>
                          <IconButton 
                            size="small"
                            onClick={() => navigate(`/dashboard/parking-spots/edit/${spot.id}`)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        {/* Recent Bookings */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Son Rezervasyonlar
              </Typography>
              <Button onClick={() => navigate('/dashboard/bookings')}>
                Tümü
              </Button>
            </Box>

            {recentBookings.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <BookingIcon sx={{ fontSize: 60, color: 'grey.300', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  Henüz rezervasyon yok
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2}>
                {recentBookings.map((booking) => (
                  <Card key={booking.id} variant="outlined">
                    <CardContent sx={{ py: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {booking.user?.name || 'Kullanıcı'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {booking.parkingSpot?.name || 'Otopark'}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                            <Chip 
                              label={getStatusText(booking.status)}
                              color={getStatusColor(booking.status)}
                              size="small"
                            />
                          </Box>
                        </Box>
                        <Typography variant="body2" fontWeight={700} color="primary">
                          ₺{booking.totalPrice}
                        </Typography>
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

export default OwnerDashboard;

