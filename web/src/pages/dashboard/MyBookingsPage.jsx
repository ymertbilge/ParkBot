import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  Card,
  CardContent,
  Button,
  Chip,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  LinearProgress,
  Stack,
  Divider
} from '@mui/material';
import {
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  AccessTime as TimeIcon,
  LocalParking as ParkingIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const MyBookingsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Check if user is owner/admin
  const isOwner = user && (user.role === 'owner' || user.role === 'admin');

  useEffect(() => {
    loadBookings();
    
    // Show success message if redirected from payment
    if (location.state?.success) {
      toast.success('Rezervasyonunuz başarıyla oluşturuldu!');
      // Clear the state
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const loadBookings = async () => {
    try {
      setLoading(true);
      // Use different endpoint for owners
      const endpoint = isOwner ? '/bookings/owner-bookings' : '/bookings/my-bookings';
      const response = await api.get(endpoint);
      setBookings(response.data.data || []);
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast.error('Rezervasyonlar yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    try {
      await api.put(`/bookings/${selectedBooking.id}/cancel`);
      toast.success('Rezervasyon iptal edildi');
      loadBookings();
      setCancelDialogOpen(false);
    } catch (error) {
      console.error('Error canceling booking:', error);
      toast.error(error.response?.data?.message || 'İptal işlemi başarısız');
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
      case 'cancelled': return 'İptal Edildi';
      default: return status;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
      case 'confirmed':
        return <CheckIcon />;
      case 'completed':
        return <CheckIcon />;
      case 'cancelled':
        return <CancelIcon />;
      default:
        return <TimeIcon />;
    }
  };

  const filterBookings = () => {
    const now = new Date();
    
    switch (activeTab) {
      case 0: // Aktif
        return bookings.filter(b => 
          (b.status === 'active' || b.status === 'confirmed') &&
          new Date(b.endTime) > now
        );
      case 1: // Geçmiş
        return bookings.filter(b => 
          b.status === 'completed' || 
          (b.status !== 'cancelled' && new Date(b.endTime) <= now)
        );
      case 2: // İptal
        return bookings.filter(b => b.status === 'cancelled');
      default:
        return bookings;
    }
  };

  const filteredBookings = filterBookings();

  const canCancelBooking = (booking) => {
    if (booking.status === 'cancelled' || booking.status === 'completed') {
      return false;
    }
    
    // Can cancel if start time is more than 2 hours away
    const startTime = new Date(booking.startTime);
    const now = new Date();
    const hoursUntilStart = (startTime - now) / (1000 * 60 * 60);
    
    return hoursUntilStart > 2;
  };

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom>
          {isOwner ? 'Gelen Rezervasyonlar' : 'Rezervasyonlarım'}
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        {isOwner ? 'Gelen Rezervasyonlar' : 'Rezervasyonlarım'}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {isOwner 
          ? 'Otoparklarınıza yapılan tüm rezervasyonları buradan takip edebilirsiniz'
          : 'Tüm rezervasyonlarınızı buradan takip edebilirsiniz'
        }
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
        >
          <Tab label={`Aktif (${filterBookings.length})`} icon={<TimeIcon />} iconPosition="start" />
          <Tab label="Geçmiş" icon={<CheckIcon />} iconPosition="start" />
          <Tab label="İptal Edilenler" icon={<CancelIcon />} iconPosition="start" />
        </Tabs>
      </Paper>

      {filteredBookings.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <ParkingIcon sx={{ fontSize: 80, color: 'grey.300', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            {isOwner ? 'Henüz rezervasyon yok' : 'Henüz rezervasyonunuz yok'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {isOwner 
              ? 'Otoparklarınıza henüz rezervasyon yapılmamış. Müşteriler rezervasyon yaptığında burada görünecek.'
              : 'Hemen otopark aramaya başlayın ve ilk rezervasyonunuzu oluşturun'
            }
          </Typography>
          {!isOwner && (
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/search')}
            >
              Otopark Ara
            </Button>
          )}
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filteredBookings.map((booking) => (
            <Grid item xs={12} key={booking.id}>
              <Card>
                <CardContent>
                  <Grid container spacing={3}>
                    {/* Parking Image */}
                    <Grid item xs={12} md={2}>
                      <Box
                        sx={{
                          width: '100%',
                          height: 120,
                          bgcolor: 'grey.200',
                          borderRadius: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <ParkingIcon sx={{ fontSize: 50, color: 'grey.400' }} />
                      </Box>
                    </Grid>

                    {/* Booking Info */}
                    <Grid item xs={12} md={6}>
                      <Box sx={{ display: 'flex', alignItems: 'start', gap: 1, mb: 1 }}>
                        <Typography variant="h6" fontWeight={600}>
                          {booking.parkingSpot?.name || 'Otopark'}
                        </Typography>
                        <Chip
                          label={getStatusText(booking.status)}
                          color={getStatusColor(booking.status)}
                          size="small"
                          icon={getStatusIcon(booking.status)}
                        />
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {booking.parkingSpot?.address || 'Adres bilgisi yok'}
                      </Typography>

                      {/* Show customer info for owners */}
                      {isOwner && booking.user && (
                        <Box sx={{ mt: 1, p: 1.5, bgcolor: 'primary.50', borderRadius: 1, border: '1px solid', borderColor: 'primary.200' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <PersonIcon fontSize="small" color="primary" />
                            <Typography variant="body2" fontWeight={600} color="primary.main">
                              Müşteri: {booking.user.first_name} {booking.user.last_name}
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {booking.user.phone || 'Telefon bilgisi yok'}
                          </Typography>
                        </Box>
                      )}

                      <Divider sx={{ my: 2 }} />

                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">
                            Giriş
                          </Typography>
                          <Typography variant="body2" fontWeight={600}>
                            {new Date(booking.startTime).toLocaleString('tr-TR')}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">
                            Çıkış
                          </Typography>
                          <Typography variant="body2" fontWeight={600}>
                            {new Date(booking.endTime).toLocaleString('tr-TR')}
                          </Typography>
                        </Grid>
                        {booking.vehiclePlate && (
                          <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">
                              Plaka
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {booking.vehiclePlate}
                            </Typography>
                          </Grid>
                        )}
                        <Grid item xs={6}>
                          <Typography variant="caption" color="text.secondary">
                            Rezervasyon No
                          </Typography>
                          <Typography variant="body2" fontWeight={600}>
                            #{booking.id}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Grid>

                    {/* Price & Actions */}
                    <Grid item xs={12} md={4}>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary">
                          Toplam Tutar
                        </Typography>
                        <Typography variant="h5" color="primary" fontWeight={700}>
                          ₺{booking.totalPrice}
                        </Typography>

                        {booking.payment?.status === 'completed' && (
                          <Chip
                            label="Ödendi"
                            color="success"
                            size="small"
                            sx={{ mt: 1 }}
                          />
                        )}

                        <Stack spacing={1} sx={{ mt: 3 }}>
                          {booking.status === 'active' && (
                            <Alert severity="success" sx={{ textAlign: 'left' }}>
                              <Typography variant="caption">
                                Rezervasyonunuz aktif
                              </Typography>
                            </Alert>
                          )}

                          <Button
                            fullWidth
                            variant="outlined"
                            onClick={() => navigate(`/parking/${booking.parkingSpotId}`)}
                          >
                            Detayları Gör
                          </Button>

                          {/* Only show cancel button for regular users */}
                          {!isOwner && canCancelBooking(booking) && (
                            <Button
                              fullWidth
                              variant="outlined"
                              color="error"
                              onClick={() => {
                                setSelectedBooking(booking);
                                setCancelDialogOpen(true);
                              }}
                            >
                              İptal Et
                            </Button>
                          )}

                          {!isOwner && !canCancelBooking(booking) && booking.status !== 'cancelled' && (
                            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                              İptal süresi doldu (başlangıçtan 2 saat öncesine kadar)
                            </Typography>
                          )}
                        </Stack>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Cancel Confirmation Dialog */}
      <Dialog
        open={cancelDialogOpen}
        onClose={() => setCancelDialogOpen(false)}
      >
        <DialogTitle>Rezervasyonu İptal Et</DialogTitle>
        <DialogContent>
          <Typography>
            Bu rezervasyonu iptal etmek istediğinizden emin misiniz?
            İptal işlemi geri alınamaz ve ücret iadesi yapılacaktır.
          </Typography>
          {selectedBooking && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="body2" fontWeight={600}>
                {selectedBooking.parkingSpot?.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(selectedBooking.startTime).toLocaleString('tr-TR')}
              </Typography>
              <Typography variant="body2" color="primary" fontWeight={600}>
                ₺{selectedBooking.totalPrice}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>
            Vazgeç
          </Button>
          <Button onClick={handleCancelBooking} color="error" variant="contained">
            İptal Et
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MyBookingsPage;
