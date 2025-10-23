import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  TextField,
  Button,
  Typography,
  Box,
  Link as MuiLink
} from '@mui/material';
import { login } from '../../store/slices/authSlice';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(formData));
    if (!result.error) {
      navigate('/dashboard');
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom align="center" fontWeight={600}>
        Giriş Yap
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
        Hesabınıza giriş yapın
      </Typography>

      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="E-posta"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          required
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Şifre"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          required
          sx={{ mb: 3 }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          sx={{ mb: 2 }}
        >
          Giriş Yap
        </Button>

        <Typography variant="body2" align="center">
          Hesabınız yok mu?{' '}
          <MuiLink component={Link} to="/register">
            Kayıt Ol
          </MuiLink>
        </Typography>
      </form>
    </Box>
  );
};

export default LoginPage;

