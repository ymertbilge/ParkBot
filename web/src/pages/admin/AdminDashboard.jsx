import { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Button,
  LinearProgress
} from '@mui/material';
import {
  People as PeopleIcon,
  LocalParking as ParkingIcon,
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
  MoreVert as MoreVertIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Pending as PendingIcon
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 50234,
    totalParkings: 10567,
    totalBookings: 201345,
    totalRevenue: 5234567,
    monthlyGrowth: 12.5,
    activeBookings: 1243,
    pendingApprovals: 34
  });

  // Mock data for charts
  const revenueData = [
    { month: 'Oca', revenue: 320000, bookings: 12000 },
    { month: 'Şub', revenue: 380000, bookings: 14500 },
    { month: 'Mar', revenue: 420000, bookings: 16200 },
    { month: 'Nis', revenue: 450000, bookings: 17800 },
    { month: 'May', revenue: 490000, bookings: 19100 },
    { month: 'Haz', revenue: 520000, bookings: 20450 }
  ];

  const userTypeData = [
    { name: 'Otopark Sahipleri', value: 3200, color: '#667eea' },
    { name: 'Normal Kullanıcılar', value: 47034, color: '#764ba2' }
  ];

  const recentBookings = [
    { id: 1, user: 'Ahmet Yılmaz', parking: 'Kadıköy AVM', amount: 150, status: 'completed' },
    { id: 2, user: 'Ayşe Demir', parking: 'Beşiktaş Merkez', amount: 200, status: 'active' },
    { id: 3, user: 'Mehmet Kaya', parking: 'Taksim Plaza', amount: 180, status: 'completed' },
    { id: 4, user: 'Fatma Şahin', parking: 'Ataşehir Mall', amount: 120, status: 'pending' },
    { id: 5, user: 'Ali Çelik', parking: 'Mecidiyeköy Tower', amount: 250, status: 'active' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'active': return 'primary';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return 'Tamamlandı';
      case 'active': return 'Aktif';
      case 'pending': return 'Bekliyor';
      default: return status;
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Admin Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Sistem genel durumu ve istatistikler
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
              bgcolor: 'primary.lighter'
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Kullanıcı
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalUsers.toLocaleString('tr-TR')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                    <Typography variant="caption" color="success.main" fontWeight={600}>
                      +{stats.monthlyGrowth}% bu ay
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                  <PeopleIcon />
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
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Otopark
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalParkings.toLocaleString('tr-TR')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {stats.pendingApprovals} onay bekliyor
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main', width: 56, height: 56 }}>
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
              borderColor: 'warning.main',
              bgcolor: 'warning.lighter'
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Rezervasyon
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    {stats.totalBookings.toLocaleString('tr-TR')}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      {stats.activeBookings} aktif
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main', width: 56, height: 56 }}>
                  <AssessmentIcon />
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
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" gutterBottom>
                    Toplam Gelir
                  </Typography>
                  <Typography variant="h4" fontWeight={700}>
                    ₺{(stats.totalRevenue / 1000000).toFixed(1)}M
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUpIcon sx={{ fontSize: 16, color: 'success.main', mr: 0.5 }} />
                    <Typography variant="caption" color="success.main" fontWeight={600}>
                      +18.2% bu ay
                    </Typography>
                  </Box>
                </Box>
                <Avatar sx={{ bgcolor: 'error.main', width: 56, height: 56 }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Gelir ve Rezervasyon Trendi
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip 
                  formatter={(value, name) => {
                    if (name === 'revenue') return ['₺' + value.toLocaleString('tr-TR'), 'Gelir'];
                    return [value.toLocaleString('tr-TR'), 'Rezervasyon'];
                  }}
                />
                <Legend 
                  formatter={(value) => value === 'revenue' ? 'Gelir' : 'Rezervasyon'}
                />
                <Line 
                  yAxisId="left" 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#667eea" 
                  strokeWidth={3}
                  dot={{ fill: '#667eea', r: 4 }}
                />
                <Line 
                  yAxisId="right" 
                  type="monotone" 
                  dataKey="bookings" 
                  stroke="#764ba2" 
                  strokeWidth={3}
                  dot={{ fill: '#764ba2', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Kullanıcı Dağılımı
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={userTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Recent Bookings */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight={600}>
            Son Rezervasyonlar
          </Typography>
          <Button variant="outlined" size="small">
            Tümünü Gör
          </Button>
        </Box>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>ID</strong></TableCell>
                <TableCell><strong>Kullanıcı</strong></TableCell>
                <TableCell><strong>Otopark</strong></TableCell>
                <TableCell><strong>Tutar</strong></TableCell>
                <TableCell><strong>Durum</strong></TableCell>
                <TableCell align="right"><strong>İşlemler</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recentBookings.map((booking) => (
                <TableRow key={booking.id} hover>
                  <TableCell>#{booking.id}</TableCell>
                  <TableCell>{booking.user}</TableCell>
                  <TableCell>{booking.parking}</TableCell>
                  <TableCell>₺{booking.amount}</TableCell>
                  <TableCell>
                    <Chip 
                      label={getStatusText(booking.status)}
                      color={getStatusColor(booking.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small">
                      <MoreVertIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default AdminDashboard;

