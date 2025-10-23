import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  IconButton,
  Avatar,
  Divider,
  Container,
  Menu,
  MenuItem,
  Chip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  EventNote as BookingsIcon,
  LocalParking as ParkingIcon,
  Favorite as FavoritesIcon,
  Person as ProfileIcon,
  Menu as MenuIcon,
  Logout as LogoutIcon,
  Edit as EditIcon,
  Settings as SettingsIcon,
  MoreVert as MoreVertIcon,
  Payment as PaymentIcon,
  Security as SecurityIcon
} from '@mui/icons-material';
import { logout } from '../store/slices/authSlice';

const drawerWidth = 260;

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);
  const [anchorEl, setAnchorEl] = useState(null);

  // Check if user is owner/admin
  const isOwner = user && (user.role === 'owner' || user.role === 'admin');

  // Define menu items based on user role
  const menuItems = [
    { text: 'Panel', icon: <DashboardIcon />, path: '/dashboard' },
    { 
      text: isOwner ? 'Gelen Rezervasyonlar' : 'Rezervasyonlarım', 
      icon: <BookingsIcon />, 
      path: '/dashboard/bookings' 
    },
    // Only show parking spots for owners
    ...(isOwner ? [{ text: 'Otoparklarım', icon: <ParkingIcon />, path: '/dashboard/parking-spots' }] : []),
    // Only show favorites for regular users
    ...(!isOwner ? [{ text: 'Favorilerim', icon: <FavoritesIcon />, path: '/dashboard/favorites' }] : []),
    { text: 'Ödeme Ayarları', icon: <PaymentIcon />, path: '/dashboard/payment-settings' },
    { text: 'Güvenlik', icon: <SecurityIcon />, path: '/dashboard/security' },
    { text: 'Profil', icon: <ProfileIcon />, path: '/dashboard/profile' }
  ];

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    dispatch(logout());
    handleMenuClose();
    navigate('/');
  };

  const handleProfile = () => {
    handleMenuClose();
    navigate('/dashboard/profile');
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid',
            borderColor: 'divider'
          }
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              textDecoration: 'none',
              color: 'primary.main',
              fontWeight: 700
            }}
          >
            🅿️ ParkBot
          </Typography>
        </Toolbar>

        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" fontWeight={600} noWrap>
                {user?.first_name} {user?.last_name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {user?.email}
              </Typography>
              {isOwner && (
                <Chip 
                  label="Otopark Sahibi" 
                  size="small" 
                  color="primary" 
                  sx={{ mt: 0.5, height: 20, fontSize: '0.65rem' }} 
                />
              )}
            </Box>
            <IconButton size="small" onClick={handleMenuOpen}>
              <MoreVertIcon fontSize="small" />
            </IconButton>
          </Box>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            PaperProps={{
              sx: { minWidth: 180 }
            }}
          >
            <MenuItem onClick={handleProfile}>
              <EditIcon sx={{ mr: 1, fontSize: 20 }} />
              Profili Düzenle
            </MenuItem>
            <MenuItem component={Link} to="/dashboard/profile" onClick={handleMenuClose}>
              <SettingsIcon sx={{ mr: 1, fontSize: 20 }} />
              Ayarlar
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <LogoutIcon sx={{ mr: 1, fontSize: 20 }} />
              Çıkış Yap
            </MenuItem>
          </Menu>
        </Box>

        <Divider />

        <List>
          {menuItems.map((item) => (
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={location.pathname === item.path}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <Box sx={{ flexGrow: 1 }} />
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, bgcolor: 'background.default' }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: 'white',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Toolbar>
            <IconButton edge="start" color="inherit" sx={{ mr: 2, display: { sm: 'none' } }}>
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
};

export default DashboardLayout;

