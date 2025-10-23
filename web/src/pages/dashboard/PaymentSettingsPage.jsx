import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Stack,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  CreditCard as CardIcon,
  AccountBalance as BankIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  CheckCircle as CheckIcon,
  Payment as PaymentIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const PaymentSettingsPage = () => {
  const { user } = useSelector((state) => state.auth);
  const isOwner = user && (user.role === 'owner' || user.role === 'admin');
  
  const [loading, setLoading] = useState(false);
  const [cards, setCards] = useState([]);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [addCardDialogOpen, setAddCardDialogOpen] = useState(false);
  const [addBankDialogOpen, setAddBankDialogOpen] = useState(false);
  
  // Card form
  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    isDefault: false
  });

  // Bank account form
  const [bankData, setBankData] = useState({
    accountName: '',
    iban: '',
    bankName: '',
    isDefault: false
  });

  // Payment preferences
  const [preferences, setPreferences] = useState({
    autoPayment: false,
    saveCards: true,
    emailReceipts: true
  });

  useEffect(() => {
    loadPaymentMethods();
    loadPreferences();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      // Mock data - replace with real API calls
      setCards([
        {
          id: 1,
          cardNumber: '**** **** **** 1234',
          cardHolder: 'John Doe',
          expiry: '12/25',
          isDefault: true,
          brand: 'Visa'
        }
      ]);
      
      if (isOwner) {
        setBankAccounts([
          {
            id: 1,
            accountName: 'İş Hesabı',
            iban: 'TR** **** **** **** **** **1234',
            bankName: 'Garanti BBVA',
            isDefault: true
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading payment methods:', error);
      toast.error('Ödeme yöntemleri yüklenirken hata oluştu');
    }
  };

  const loadPreferences = async () => {
    try {
      // Mock - replace with API
      setPreferences({
        autoPayment: false,
        saveCards: true,
        emailReceipts: true
      });
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const handleAddCard = async () => {
    try {
      setLoading(true);
      // API call to add card
      // const response = await api.post('/payment/cards', cardData);
      
      toast.success('Kart başarıyla eklendi');
      setAddCardDialogOpen(false);
      setCardData({
        cardNumber: '',
        cardHolder: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: '',
        isDefault: false
      });
      loadPaymentMethods();
    } catch (error) {
      console.error('Error adding card:', error);
      toast.error('Kart eklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleAddBankAccount = async () => {
    try {
      setLoading(true);
      // API call to add bank account
      // const response = await api.post('/payment/bank-accounts', bankData);
      
      toast.success('Banka hesabı başarıyla eklendi');
      setAddBankDialogOpen(false);
      setBankData({
        accountName: '',
        iban: '',
        bankName: '',
        isDefault: false
      });
      loadPaymentMethods();
    } catch (error) {
      console.error('Error adding bank account:', error);
      toast.error('Banka hesabı eklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCard = async (cardId) => {
    if (!window.confirm('Bu kartı silmek istediğinizden emin misiniz?')) return;
    
    try {
      // await api.delete(`/payment/cards/${cardId}`);
      toast.success('Kart silindi');
      loadPaymentMethods();
    } catch (error) {
      console.error('Error deleting card:', error);
      toast.error('Kart silinirken hata oluştu');
    }
  };

  const handleDeleteBankAccount = async (accountId) => {
    if (!window.confirm('Bu banka hesabını silmek istediğinizden emin misiniz?')) return;
    
    try {
      // await api.delete(`/payment/bank-accounts/${accountId}`);
      toast.success('Banka hesabı silindi');
      loadPaymentMethods();
    } catch (error) {
      console.error('Error deleting bank account:', error);
      toast.error('Banka hesabı silinirken hata oluştu');
    }
  };

  const handlePreferenceChange = async (key, value) => {
    try {
      setPreferences({ ...preferences, [key]: value });
      // await api.put('/payment/preferences', { [key]: value });
      toast.success('Tercih güncellendi');
    } catch (error) {
      console.error('Error updating preference:', error);
      toast.error('Tercih güncellenirken hata oluştu');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Ödeme Ayarları
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {isOwner 
          ? 'Ödeme alma yöntemlerinizi ve tercihlerinizi yönetin'
          : 'Kayıtlı kartlarınızı ve ödeme tercihlerinizi yönetin'
        }
      </Typography>

      <Grid container spacing={3}>
        {/* Saved Cards */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CardIcon color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  Kayıtlı Kartlarım
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                size="small"
                onClick={() => setAddCardDialogOpen(true)}
              >
                Ekle
              </Button>
            </Box>

            {cards.length === 0 ? (
              <Alert severity="info">
                Henüz kayıtlı kartınız yok. Hızlı ödeme için kart ekleyin.
              </Alert>
            ) : (
              <List>
                {cards.map((card) => (
                  <Card key={card.id} sx={{ mb: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="subtitle1" fontWeight={600}>
                              {card.cardNumber}
                            </Typography>
                            {card.isDefault && (
                              <Chip label="Varsayılan" color="primary" size="small" />
                            )}
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {card.cardHolder}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Son Kullanma: {card.expiry} • {card.brand}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteCard(card.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </List>
            )}
          </Paper>
        </Grid>

        {/* Bank Accounts (Owner Only) */}
        {isOwner && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BankIcon color="primary" />
                  <Typography variant="h6" fontWeight={600}>
                    Banka Hesaplarım
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  size="small"
                  onClick={() => setAddBankDialogOpen(true)}
                >
                  Ekle
                </Button>
              </Box>

              <Alert severity="info" sx={{ mb: 2 }}>
                Ödeme almak için banka hesap bilgilerinizi ekleyin.
              </Alert>

              {bankAccounts.length === 0 ? (
                <Alert severity="warning">
                  Henüz banka hesabınız yok. Ödeme almak için hesap ekleyin.
                </Alert>
              ) : (
                <List>
                  {bankAccounts.map((account) => (
                    <Card key={account.id} sx={{ mb: 2 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <Box sx={{ flex: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                              <Typography variant="subtitle1" fontWeight={600}>
                                {account.accountName}
                              </Typography>
                              {account.isDefault && (
                                <Chip label="Varsayılan" color="primary" size="small" />
                              )}
                            </Box>
                            <Typography variant="body2" color="text.secondary">
                              {account.iban}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {account.bankName}
                            </Typography>
                          </Box>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteBankAccount(account.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>
        )}

        {/* Payment Preferences */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <PaymentIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Ödeme Tercihleri
              </Typography>
            </Box>

            <Stack spacing={2}>
              {!isOwner && (
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences.autoPayment}
                      onChange={(e) => handlePreferenceChange('autoPayment', e.target.checked)}
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body1">Otomatik Ödeme</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Rezervasyon süresi dolduğunda otomatik olarak ödeme yapılsın
                      </Typography>
                    </Box>
                  }
                />
              )}

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.saveCards}
                    onChange={(e) => handlePreferenceChange('saveCards', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1">Kart Bilgilerini Kaydet</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Gelecekteki ödemeler için kart bilgilerimi güvenli şekilde sakla
                    </Typography>
                  </Box>
                }
              />

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={preferences.emailReceipts}
                    onChange={(e) => handlePreferenceChange('emailReceipts', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body1">E-posta ile Fatura</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Ödeme makbuzlarını e-posta ile gönder
                    </Typography>
                  </Box>
                }
              />
            </Stack>
          </Paper>
        </Grid>

        {/* Payment Providers Info */}
        <Grid item xs={12}>
          <Alert severity="info" icon={<InfoIcon />}>
            <Typography variant="body2" fontWeight={600} gutterBottom>
              Güvenli Ödeme Altyapısı
            </Typography>
            <Typography variant="caption">
              Tüm ödemeler Iyzico ve PayTR güvenli ödeme altyapısı ile korunmaktadır. 
              Kart bilgileriniz PCI-DSS standartlarına uygun olarak şifrelenir ve saklanır.
              {isOwner && ' Banka hesap bilgileriniz sadece ödeme aktarımları için kullanılır.'}
            </Typography>
          </Alert>
        </Grid>
      </Grid>

      {/* Add Card Dialog */}
      <Dialog 
        open={addCardDialogOpen} 
        onClose={() => setAddCardDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Yeni Kart Ekle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Kart Numarası"
                placeholder="1234 5678 9012 3456"
                value={cardData.cardNumber}
                onChange={(e) => setCardData({ ...cardData, cardNumber: e.target.value })}
                inputProps={{ maxLength: 19 }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Kart Üzerindeki İsim"
                placeholder="Ad Soyad"
                value={cardData.cardHolder}
                onChange={(e) => setCardData({ ...cardData, cardHolder: e.target.value })}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Ay"
                placeholder="MM"
                value={cardData.expiryMonth}
                onChange={(e) => setCardData({ ...cardData, expiryMonth: e.target.value })}
                inputProps={{ maxLength: 2 }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="Yıl"
                placeholder="YY"
                value={cardData.expiryYear}
                onChange={(e) => setCardData({ ...cardData, expiryYear: e.target.value })}
                inputProps={{ maxLength: 2 }}
              />
            </Grid>
            <Grid item xs={4}>
              <TextField
                fullWidth
                label="CVV"
                placeholder="123"
                value={cardData.cvv}
                onChange={(e) => setCardData({ ...cardData, cvv: e.target.value })}
                inputProps={{ maxLength: 3 }}
                type="password"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={cardData.isDefault}
                    onChange={(e) => setCardData({ ...cardData, isDefault: e.target.checked })}
                  />
                }
                label="Varsayılan kart olarak ayarla"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddCardDialogOpen(false)}>İptal</Button>
          <Button 
            variant="contained" 
            onClick={handleAddCard}
            disabled={loading}
          >
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Bank Account Dialog */}
      <Dialog 
        open={addBankDialogOpen} 
        onClose={() => setAddBankDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Yeni Banka Hesabı Ekle</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Hesap Adı"
                placeholder="örn: İş Hesabı"
                value={bankData.accountName}
                onChange={(e) => setBankData({ ...bankData, accountName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="IBAN"
                placeholder="TR00 0000 0000 0000 0000 0000 00"
                value={bankData.iban}
                onChange={(e) => setBankData({ ...bankData, iban: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Banka Adı"
                placeholder="örn: Garanti BBVA"
                value={bankData.bankName}
                onChange={(e) => setBankData({ ...bankData, bankName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={bankData.isDefault}
                    onChange={(e) => setBankData({ ...bankData, isDefault: e.target.checked })}
                  />
                }
                label="Varsayılan hesap olarak ayarla"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddBankDialogOpen(false)}>İptal</Button>
          <Button 
            variant="contained" 
            onClick={handleAddBankAccount}
            disabled={loading}
          >
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PaymentSettingsPage;

