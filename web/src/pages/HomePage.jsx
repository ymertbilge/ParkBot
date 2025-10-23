import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Box,
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Paper,
  TextField,
  InputAdornment,
  Avatar,
  Stack,
  Chip
} from '@mui/material';
import {
  Search as SearchIcon,
  Security as SecurityIcon,
  Payment as PaymentIcon,
  Star as StarIcon,
  LocalParking as ParkingIcon,
  TrendingUp as TrendingIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';

const features = [
  {
    icon: <SearchIcon sx={{ fontSize: 48, color: 'primary.main' }} />,
    title: 'Kolay Arama',
    description: 'Harita üzerinde kolayca otopark bulun ve anında rezervasyon yapın.'
  },
  {
    icon: <SecurityIcon sx={{ fontSize: 48, color: 'primary.main' }} />,
    title: 'Güvenli',
    description: 'Tüm işlemleriniz güvenli bir şekilde gerçekleştirilir.'
  },
  {
    icon: <PaymentIcon sx={{ fontSize: 48, color: 'primary.main' }} />,
    title: 'Hızlı Ödeme',
    description: 'Çoklu ödeme seçenekleri ile hızlı ve güvenli ödeme yapın.'
  },
  {
    icon: <StarIcon sx={{ fontSize: 48, color: 'primary.main' }} />,
    title: 'Değerlendirmeler',
    description: 'Kullanıcı yorumlarını okuyun ve doğru otoparkı seçin.'
  }
];

const HomePage = () => {
  const { user } = useSelector((state) => state.auth);
  const isOwner = user && (user.role === 'owner' || user.role === 'admin');

  return (
    <Box>
      {/* Hero Section - Modern Gradient */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: { xs: 8, md: 15 },
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.05\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            opacity: 0.1
          }
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip 
                icon={<TrendingIcon />}
                label="Türkiye'nin #1 Otopark Platformu"
                sx={{ 
                  mb: 3, 
                  bgcolor: 'rgba(255,255,255,0.2)',
                  color: 'white',
                  fontWeight: 600
                }}
              />
              <Typography 
                variant="h2" 
                component="h1" 
                gutterBottom 
                fontWeight={800}
                sx={{ 
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                  lineHeight: 1.2,
                  mb: 3
                }}
              >
                Otopark Bulmak
                <br />
                <Box component="span" sx={{ color: '#FFD700' }}>
                  Hiç Bu Kadar Kolay Olmamıştı
                </Box>
              </Typography>
              <Typography variant="h6" sx={{ mb: 4, opacity: 0.95, lineHeight: 1.8 }}>
                10,000+ otopark, 50,000+ mutlu kullanıcı. Dakikalar içinde
                en uygun otoparkı bul, rezerve et, park et!
              </Typography>
              
              {/* Search Bar */}
              {!isOwner ? (
                <Paper 
                  elevation={8}
                  sx={{ 
                    p: 1,
                    display: 'flex',
                    alignItems: 'center',
                    bgcolor: 'white',
                    borderRadius: 3,
                    mb: 3
                  }}
                >
                  <TextField
                    fullWidth
                    placeholder="Nerede otopark arıyorsunuz? (örn: Kadıköy, İstanbul)"
                    variant="standard"
                    InputProps={{
                      disableUnderline: true,
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ color: 'primary.main', fontSize: 28 }} />
                        </InputAdornment>
                      ),
                      sx: { px: 2, py: 1, fontSize: '1.1rem' }
                    }}
                  />
                  <Button
                    component={Link}
                    to="/search"
                    variant="contained"
                    size="large"
                    sx={{
                      px: 4,
                      py: 1.5,
                      borderRadius: 2,
                      fontSize: '1rem',
                      fontWeight: 700,
                      boxShadow: 'none',
                      '&:hover': {
                        boxShadow: 2
                      }
                    }}
                  >
                    Ara
                  </Button>
                </Paper>
              ) : (
                <Paper 
                  elevation={0}
                  sx={{ 
                    p: 3,
                    bgcolor: 'rgba(255,193,7,0.2)',
                    borderRadius: 3,
                    border: '2px solid rgba(255,193,7,0.5)',
                    mb: 3
                  }}
                >
                  <Typography variant="h6" fontWeight={600} color="warning.dark" gutterBottom>
                    Otopark Sahibi Hesabı
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Otopark sahipleri rezervasyon yapamazlar. Dashboard'unuzdan otoparklarınızı yönetebilirsiniz.
                  </Typography>
                  <Button
                    component={Link}
                    to="/dashboard"
                    variant="contained"
                    color="warning"
                    sx={{ mt: 2 }}
                  >
                    Dashboard'a Git
                  </Button>
                </Paper>
              )}

              <Stack direction="row" spacing={2}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckIcon sx={{ fontSize: 20 }} />
                  <Typography variant="body2">Ücretsiz İptal</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckIcon sx={{ fontSize: 20 }} />
                  <Typography variant="body2">Anında Rezervasyon</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CheckIcon sx={{ fontSize: 20 }} />
                  <Typography variant="body2">Güvenli Ödeme</Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box
                sx={{
                  width: '100%',
                  height: 400,
                  bgcolor: 'rgba(255,255,255,0.1)',
                  borderRadius: 4,
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid rgba(255,255,255,0.2)'
                }}
              >
                <ParkingIcon sx={{ fontSize: 200, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom fontWeight={600}>
          Neden ParkBot?
        </Typography>
        <Typography
          variant="subtitle1"
          align="center"
          color="text.secondary"
          sx={{ mb: 6 }}
        >
          Otopark arama ve rezervasyon deneyiminizi kolaylaştırıyoruz
        </Typography>

        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  textAlign: 'center',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent sx={{ py: 4 }}>
                  <Box sx={{ mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" gutterBottom fontWeight={600}>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box sx={{ bgcolor: 'grey.100', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} justifyContent="center">
            {[
              { number: '10,000+', label: 'Otopark' },
              { number: '50,000+', label: 'Kullanıcı' },
              { number: '100,000+', label: 'Rezervasyon' },
              { number: '4.8/5', label: 'Kullanıcı Puanı' }
            ].map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    bgcolor: 'transparent'
                  }}
                >
                  <Typography variant="h3" color="primary.main" fontWeight={700}>
                    {stat.number}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h3" gutterBottom fontWeight={600}>
          Hemen Başlayın
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
          Otopark aramak veya otoparklarınızı paylaşmak için kayıt olun
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          {!user && (
            <Button
              component={Link}
              to="/register"
              variant="contained"
              size="large"
              sx={{ px: 4 }}
            >
              Kayıt Ol
            </Button>
          )}
          {!isOwner ? (
            <Button
              component={Link}
              to="/search"
              variant="outlined"
              size="large"
              sx={{ px: 4 }}
            >
              Otopark Ara
            </Button>
          ) : (
            <Button
              component={Link}
              to="/dashboard"
              variant="contained"
              size="large"
              sx={{ px: 4 }}
            >
              Dashboard'a Git
            </Button>
          )}
        </Box>
      </Container>
    </Box>
  );
};

export default HomePage;

