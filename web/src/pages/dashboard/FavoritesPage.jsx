import { Typography, Box } from '@mui/material';

const FavoritesPage = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight={600}>
        Favorilerim
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Favori otoparklar buraya gelecek.
      </Typography>
    </Box>
  );
};

export default FavoritesPage;

