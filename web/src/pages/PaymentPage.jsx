import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Divider,
  Checkbox,
  Alert,
  CircularProgress,
  Stack,
  Chip
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  AccountBalance as BankIcon,
  QrCode as QrCodeIcon,
  Security as SecurityIcon,
  CheckCircle as CheckIcon,
  LocalParking as ParkingIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { booking } = location.state || {};

  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [loading, setLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Form states
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  // Mock booking data
  const bookingData = booking || {
    parkingName: 'Kadıköy AVM Otopark',
    location: 'Kadıköy, İstanbul',
    startDate: '2024-10-25 14:00',
    endDate: '2024-10-25 18:00',
    duration: 4,
    pricePerHour: 50,
    totalPrice: 200,
    parkingImage: '/parking-placeholder.jpg'
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(' ');
    } else {
      return value;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4);
    }
    return v;
  };

  const handleCardNumberChange = (e) => {
    setCardNumber(formatCardNumber(e.target.value));
  };

  const handleExpiryDateChange = (e) => {
    setExpiryDate(formatExpiryDate(e.target.value));
  };

  const handlePayment = async () => {
    if (!acceptedTerms) {
      toast.error('Lütfen kullanım koşullarını kabul edin');
      return;
    }

    if (paymentMethod === 'credit_card') {
      if (!cardNumber || !cardName || !expiryDate || !cvv) {
        toast.error('Lütfen tüm kart bilgilerini doldurun');
        return;
      }
    }

    setLoading(true);

    try {
      // Simulate payment API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Ödeme başarılı! Rezervasyonunuz onaylandı.');
      navigate('/dashboard/bookings', { 
        state: { 
          success: true,
          bookingId: Math.floor(Math.random() * 10000)
        }
      });
    } catch (error) {
      toast.error('Ödeme işlemi başarısız. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethods = [
    {
      id: 'credit_card',
      name: 'Kredi/Banka Kartı',
      icon: <CreditCardIcon />,
      description: 'Visa, MasterCard, American Express'
    },
    {
      id: 'bank_transfer',
      name: 'Banka Transferi (EFT/Havale)',
      icon: <BankIcon />,
      description: 'Türkiye İş Bankası, Garanti BBVA'
    },
    {
      id: 'qr_code',
      name: 'QR Kod ile Ödeme',
      icon: <QrCodeIcon />,
      description: 'Papara, İninal, Tosla'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Ödeme İşlemi
      </Typography>

      <Grid container spacing={3}>
        {/* Left Side - Payment Form */}
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Ödeme Yöntemi Seçin
            </Typography>
            <FormControl component="fieldset" fullWidth>
              <RadioGroup
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {paymentMethods.map((method) => (
                  <Card
                    key={method.id}
                    sx={{
                      mb: 2,
                      border: 2,
                      borderColor: paymentMethod === method.id ? 'primary.main' : 'transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 3
                      }
                    }}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <CardContent>
                      <FormControlLabel
                        value={method.id}
                        control={<Radio />}
                        label={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                            <Box sx={{ color: 'primary.main' }}>{method.icon}</Box>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body1" fontWeight={600}>
                                {method.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {method.description}
                              </Typography>
                            </Box>
                          </Box>
                        }
                        sx={{ m: 0, width: '100%' }}
                      />
                    </CardContent>
                  </Card>
                ))}
              </RadioGroup>
            </FormControl>
          </Paper>

          {/* Payment Details */}
          <Paper sx={{ p: 3 }}>
            {paymentMethod === 'credit_card' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom sx={{ mb: 3 }}>
                  Kart Bilgileri
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Kart Numarası"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      placeholder="1234 5678 9012 3456"
                      inputProps={{ maxLength: 19 }}
                      InputProps={{
                        startAdornment: <CreditCardIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Kart Üzerindeki İsim"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      placeholder="AD SOYAD"
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Son Kullanma Tarihi"
                      value={expiryDate}
                      onChange={handleExpiryDateChange}
                      placeholder="MM/YY"
                      inputProps={{ maxLength: 5 }}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="CVV"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                      placeholder="123"
                      type="password"
                      inputProps={{ maxLength: 3 }}
                    />
                  </Grid>
                </Grid>

                <Alert severity="info" icon={<SecurityIcon />} sx={{ mt: 3 }}>
                  <Typography variant="body2">
                    Kartınız 3D Secure ile güvenli şekilde işleme alınacaktır.
                    Hiçbir kart bilginiz saklanmaz.
                  </Typography>
                </Alert>
              </Box>
            )}

            {paymentMethod === 'bank_transfer' && (
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Banka Hesap Bilgileri
                </Typography>
                <Alert severity="info" sx={{ mb: 3 }}>
                  Ödemenizi yaptıktan sonra dekont/makbuzu yükleyiniz
                </Alert>
                <Paper sx={{ p: 2, bgcolor: 'grey.50', mb: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    <strong>Banka:</strong> Türkiye İş Bankası
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>IBAN:</strong> TR33 0006 4000 0011 2345 6789 01
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Alıcı:</strong> ParkBot A.Ş.
                  </Typography>
                  <Typography variant="body2" color="error.main">
                    <strong>Açıklama:</strong> REZ-{Math.floor(Math.random() * 10000)}
                  </Typography>
                </Paper>
                <Button variant="outlined" fullWidth>
                  Dekont Yükle
                </Button>
              </Box>
            )}

            {paymentMethod === 'qr_code' && (
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  QR Kod ile Ödeme
                </Typography>
                <Box
                  sx={{
                    width: 200,
                    height: 200,
                    bgcolor: 'grey.100',
                    mx: 'auto',
                    my: 3,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 2
                  }}
                >
                  <QrCodeIcon sx={{ fontSize: 150, color: 'grey.400' }} />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Papara, İninal veya Tosla uygulamanızla QR kodu okutun
                </Typography>
              </Box>
            )}

            <Divider sx={{ my: 3 }} />

            <FormControlLabel
              control={
                <Checkbox
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  <a href="/terms" target="_blank" style={{ color: '#667eea' }}>
                    Kullanım koşullarını
                  </a>
                  {' '}ve{' '}
                  <a href="/privacy" target="_blank" style={{ color: '#667eea' }}>
                    gizlilik politikasını
                  </a>
                  {' '}kabul ediyorum
                </Typography>
              }
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              onClick={handlePayment}
              disabled={loading || !acceptedTerms}
              sx={{ mt: 2, py: 1.5 }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                `₺${bookingData.totalPrice} Öde`
              )}
            </Button>
          </Paper>
        </Grid>

        {/* Right Side - Booking Summary */}
        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Rezervasyon Özeti
            </Typography>

            <Box
              sx={{
                width: '100%',
                height: 150,
                bgcolor: 'grey.200',
                borderRadius: 2,
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <ParkingIcon sx={{ fontSize: 60, color: 'grey.400' }} />
            </Box>

            <Typography variant="h6" fontWeight={600} gutterBottom>
              {bookingData.parkingName}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {bookingData.location}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Başlangıç
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {bookingData.startDate}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Bitiş
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {bookingData.endDate}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Süre
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {bookingData.duration} saat
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" color="text.secondary">
                  Saat Ücreti
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  ₺{bookingData.pricePerHour}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Stack spacing={1}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Ara Toplam</Typography>
                <Typography variant="body2">₺{bookingData.totalPrice}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Hizmet Bedeli</Typography>
                <Typography variant="body2">₺10</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1" fontWeight={700}>Toplam</Typography>
                <Typography variant="h6" fontWeight={700} color="primary">
                  ₺{bookingData.totalPrice + 10}
                </Typography>
              </Box>
            </Stack>

            <Alert severity="success" icon={<CheckIcon />} sx={{ mt: 3 }}>
              <Typography variant="body2" fontWeight={600}>
                Ücretsiz İptal
              </Typography>
              <Typography variant="caption">
                Başlangıç saatinden 2 saat öncesine kadar ücretsiz iptal edebilirsiniz
              </Typography>
            </Alert>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default PaymentPage;

