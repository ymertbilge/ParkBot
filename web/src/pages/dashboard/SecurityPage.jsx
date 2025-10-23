import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Stack,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  Security as SecurityIcon,
  PhoneAndroid as PhoneIcon,
  Email as EmailIcon,
  Fingerprint as FingerprintIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Block as BlockIcon,
  Smartphone as DeviceIcon,
  LocationOn as LocationIcon,
  Schedule as TimeIcon,
  Lock as LockIcon,
  VpnKey as KeyIcon,
  Visibility as VisibilityIcon,
  Delete as DeleteIcon,
  VerifiedUser as VerifiedIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import QRCode from 'qrcode';

const SecurityPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  
  // 2FA State
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [twoFactorSecret, setTwoFactorSecret] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [twoFactorDialogOpen, setTwoFactorDialogOpen] = useState(false);
  const [disableTwoFactorDialogOpen, setDisableTwoFactorDialogOpen] = useState(false);
  
  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    loginNotifications: true,
    suspiciousActivityAlerts: true,
    newDeviceAlerts: true,
    paymentNotifications: true,
    sessionTimeout: 30 // minutes
  });

  // Active Sessions
  const [activeSessions, setActiveSessions] = useState([]);
  
  // Activity Log
  const [activityLog, setActivityLog] = useState([]);
  
  // Trusted Devices
  const [trustedDevices, setTrustedDevices] = useState([]);

  useEffect(() => {
    loadSecuritySettings();
    loadActiveSessions();
    loadActivityLog();
    loadTrustedDevices();
  }, []);

  const loadSecuritySettings = async () => {
    try {
      // const response = await api.get('/auth/security-settings');
      // setSecuritySettings(response.data.data);
      // setTwoFactorEnabled(response.data.data.twoFactorEnabled);
      
      // Mock data
      setTwoFactorEnabled(false);
      setSecuritySettings({
        loginNotifications: true,
        suspiciousActivityAlerts: true,
        newDeviceAlerts: true,
        paymentNotifications: true,
        sessionTimeout: 30
      });
    } catch (error) {
      console.error('Error loading security settings:', error);
    }
  };

  const loadActiveSessions = async () => {
    try {
      // Mock data
      setActiveSessions([
        {
          id: 1,
          device: 'Windows 10 - Chrome',
          location: 'Istanbul, Turkey',
          ip: '192.168.1.1',
          lastActive: new Date(),
          current: true
        },
        {
          id: 2,
          device: 'iPhone 13 - Safari',
          location: 'Ankara, Turkey',
          ip: '192.168.1.5',
          lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000),
          current: false
        }
      ]);
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const loadActivityLog = async () => {
    try {
      // Mock data
      setActivityLog([
        {
          id: 1,
          action: 'Giriş yapıldı',
          device: 'Windows 10 - Chrome',
          location: 'Istanbul, Turkey',
          timestamp: new Date(),
          success: true
        },
        {
          id: 2,
          action: 'Şifre değiştirildi',
          device: 'Windows 10 - Chrome',
          location: 'Istanbul, Turkey',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          success: true
        },
        {
          id: 3,
          action: 'Başarısız giriş denemesi',
          device: 'Unknown Device',
          location: 'Unknown',
          timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          success: false
        }
      ]);
    } catch (error) {
      console.error('Error loading activity log:', error);
    }
  };

  const loadTrustedDevices = async () => {
    try {
      // Mock data
      setTrustedDevices([
        {
          id: 1,
          name: 'Windows 10 PC',
          browser: 'Chrome',
          addedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
          lastUsed: new Date()
        }
      ]);
    } catch (error) {
      console.error('Error loading trusted devices:', error);
    }
  };

  const handleEnable2FA = async () => {
    try {
      setLoading(true);
      
      // Generate 2FA secret
      // const response = await api.post('/auth/2fa/enable');
      // const { secret, qrCodeUrl } = response.data.data;
      
      // Mock
      const mockSecret = 'JBSWY3DPEHPK3PXP';
      const mockQrData = `otpauth://totp/ParkBot:${user?.email}?secret=${mockSecret}&issuer=ParkBot`;
      
      const qrUrl = await QRCode.toDataURL(mockQrData);
      
      setTwoFactorSecret(mockSecret);
      setQrCodeUrl(qrUrl);
      setTwoFactorDialogOpen(true);
    } catch (error) {
      console.error('Error enabling 2FA:', error);
      toast.error('2FA etkinleştirilemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (verificationCode.length !== 6) {
      toast.error('Lütfen 6 haneli kodu girin');
      return;
    }

    try {
      setLoading(true);
      
      // await api.post('/auth/2fa/verify', {
      //   code: verificationCode,
      //   secret: twoFactorSecret
      // });
      
      setTwoFactorEnabled(true);
      setTwoFactorDialogOpen(false);
      setVerificationCode('');
      toast.success('İki faktörlü kimlik doğrulama etkinleştirildi');
    } catch (error) {
      console.error('Error verifying 2FA:', error);
      toast.error('Geçersiz kod');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    if (verificationCode.length !== 6) {
      toast.error('Lütfen 6 haneli kodu girin');
      return;
    }

    try {
      setLoading(true);
      
      // await api.post('/auth/2fa/disable', {
      //   code: verificationCode
      // });
      
      setTwoFactorEnabled(false);
      setDisableTwoFactorDialogOpen(false);
      setVerificationCode('');
      toast.success('İki faktörlü kimlik doğrulama devre dışı bırakıldı');
    } catch (error) {
      console.error('Error disabling 2FA:', error);
      toast.error('Geçersiz kod');
    } finally {
      setLoading(false);
    }
  };

  const handleTerminateSession = async (sessionId) => {
    if (!window.confirm('Bu oturumu sonlandırmak istediğinizden emin misiniz?')) return;

    try {
      // await api.delete(`/auth/sessions/${sessionId}`);
      toast.success('Oturum sonlandırıldı');
      loadActiveSessions();
    } catch (error) {
      console.error('Error terminating session:', error);
      toast.error('Oturum sonlandırılamadı');
    }
  };

  const handleTerminateAllSessions = async () => {
    if (!window.confirm('Tüm diğer oturumları sonlandırmak istediğinizden emin misiniz?')) return;

    try {
      // await api.delete('/auth/sessions/all');
      toast.success('Tüm oturumlar sonlandırıldı');
      loadActiveSessions();
    } catch (error) {
      console.error('Error terminating sessions:', error);
      toast.error('Oturumlar sonlandırılamadı');
    }
  };

  const handleRemoveTrustedDevice = async (deviceId) => {
    if (!window.confirm('Bu güvenilir cihazı kaldırmak istediğinizden emin misiniz?')) return;

    try {
      // await api.delete(`/auth/trusted-devices/${deviceId}`);
      toast.success('Cihaz kaldırıldı');
      loadTrustedDevices();
    } catch (error) {
      console.error('Error removing device:', error);
      toast.error('Cihaz kaldırılamadı');
    }
  };

  const handleSecuritySettingChange = async (key, value) => {
    try {
      setSecuritySettings({ ...securitySettings, [key]: value });
      // await api.put('/auth/security-settings', { [key]: value });
      toast.success('Güvenlik ayarı güncellendi');
    } catch (error) {
      console.error('Error updating setting:', error);
      toast.error('Ayar güncellenemedi');
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Güvenlik Ayarları
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Hesabınızın güvenliğini artırmak için güvenlik özelliklerini yönetin
      </Typography>

      <Grid container spacing={3}>
        {/* 2FA Section */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <FingerprintIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                İki Faktörlü Kimlik Doğrulama (2FA)
              </Typography>
              {twoFactorEnabled && (
                <Chip label="Aktif" color="success" size="small" icon={<CheckIcon />} />
              )}
            </Box>

            <Alert severity={twoFactorEnabled ? "success" : "warning"} sx={{ mb: 3 }}>
              {twoFactorEnabled ? (
                <>
                  <Typography variant="body2" fontWeight={600}>
                    İki faktörlü kimlik doğrulama aktif
                  </Typography>
                  <Typography variant="caption">
                    Hesabınız ek bir güvenlik katmanı ile korunuyor. 
                    Giriş yaparken telefonunuzdaki kodla doğrulama yapmanız gerekecek.
                  </Typography>
                </>
              ) : (
                <>
                  <Typography variant="body2" fontWeight={600}>
                    İki faktörlü kimlik doğrulama devre dışı
                  </Typography>
                  <Typography variant="caption">
                    Hesabınızın güvenliğini artırmak için 2FA'yı etkinleştirmenizi ÖNERİRİZ.
                    Özellikle ödeme bilgileri kaydettiğiniz için bu ÇOK ÖNEMLİ!
                  </Typography>
                </>
              )}
            </Alert>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {twoFactorEnabled ? (
                'Google Authenticator veya benzer bir uygulama ile giriş yaparken ekstra bir güvenlik kodu kullanıyorsunuz.'
              ) : (
                'Google Authenticator veya benzer bir uygulama ile hesabınıza ekstra güvenlik katmanı ekleyin.'
              )}
            </Typography>

            <Button
              variant={twoFactorEnabled ? "outlined" : "contained"}
              color={twoFactorEnabled ? "error" : "primary"}
              startIcon={twoFactorEnabled ? <BlockIcon /> : <SecurityIcon />}
              onClick={() => twoFactorEnabled ? setDisableTwoFactorDialogOpen(true) : handleEnable2FA()}
              disabled={loading}
            >
              {twoFactorEnabled ? '2FA\'yı Devre Dışı Bırak' : '2FA\'yı Etkinleştir'}
            </Button>
          </Paper>
        </Grid>

        {/* Security Notifications */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <WarningIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Güvenlik Bildirimleri
              </Typography>
            </Box>

            <Stack spacing={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={securitySettings.loginNotifications}
                    onChange={(e) => handleSecuritySettingChange('loginNotifications', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2">Giriş Bildirimleri</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Hesabınıza yeni bir giriş yapıldığında bildirim al
                    </Typography>
                  </Box>
                }
              />

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={securitySettings.suspiciousActivityAlerts}
                    onChange={(e) => handleSecuritySettingChange('suspiciousActivityAlerts', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2">Şüpheli Aktivite Uyarıları</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Olağandışı aktiviteler tespit edildiğinde uyarı al
                    </Typography>
                  </Box>
                }
              />

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={securitySettings.newDeviceAlerts}
                    onChange={(e) => handleSecuritySettingChange('newDeviceAlerts', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2">Yeni Cihaz Uyarıları</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Yeni bir cihazdan giriş yapıldığında bildirim al
                    </Typography>
                  </Box>
                }
              />

              <Divider />

              <FormControlLabel
                control={
                  <Switch
                    checked={securitySettings.paymentNotifications}
                    onChange={(e) => handleSecuritySettingChange('paymentNotifications', e.target.checked)}
                  />
                }
                label={
                  <Box>
                    <Typography variant="body2">Ödeme Bildirimleri</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Her ödeme işleminde bildirim al
                    </Typography>
                  </Box>
                }
              />
            </Stack>
          </Paper>
        </Grid>

        {/* Active Sessions */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DeviceIcon color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  Aktif Oturumlar
                </Typography>
              </Box>
              {activeSessions.filter(s => !s.current).length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={handleTerminateAllSessions}
                >
                  Tümünü Sonlandır
                </Button>
              )}
            </Box>

            <List>
              {activeSessions.map((session) => (
                <Card key={session.id} sx={{ mb: 2 }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <Box sx={{ flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {session.device}
                          </Typography>
                          {session.current && (
                            <Chip label="Mevcut" color="success" size="small" />
                          )}
                        </Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          <LocationIcon sx={{ fontSize: 12, mr: 0.5 }} />
                          {session.location} • {session.ip}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          <TimeIcon sx={{ fontSize: 12, mr: 0.5 }} />
                          Son Aktivite: {session.lastActive.toLocaleString('tr-TR')}
                        </Typography>
                      </Box>
                      {!session.current && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleTerminateSession(session.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Trusted Devices */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <VerifiedIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Güvenilir Cihazlar
              </Typography>
            </Box>

            <Alert severity="info" sx={{ mb: 2 }}>
              Güvenilir cihazlardan giriş yaparken ek doğrulama istenmez.
            </Alert>

            {trustedDevices.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                Henüz güvenilir cihaz eklenmemiş.
              </Typography>
            ) : (
              <List>
                {trustedDevices.map((device) => (
                  <Card key={device.id} sx={{ mb: 2 }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle2" fontWeight={600}>
                            {device.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" display="block">
                            {device.browser}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Eklenme: {device.addedDate.toLocaleDateString('tr-TR')} • 
                            Son Kullanım: {device.lastUsed.toLocaleDateString('tr-TR')}
                          </Typography>
                        </Box>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleRemoveTrustedDevice(device.id)}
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

        {/* Activity Log */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <VisibilityIcon color="primary" />
              <Typography variant="h6" fontWeight={600}>
                Güvenlik Aktivite Geçmişi
              </Typography>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Aktivite</TableCell>
                    <TableCell>Cihaz</TableCell>
                    <TableCell>Konum</TableCell>
                    <TableCell>Tarih</TableCell>
                    <TableCell>Durum</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activityLog.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.action}</TableCell>
                      <TableCell>{log.device}</TableCell>
                      <TableCell>{log.location}</TableCell>
                      <TableCell>{log.timestamp.toLocaleString('tr-TR')}</TableCell>
                      <TableCell>
                        <Chip
                          label={log.success ? 'Başarılı' : 'Başarısız'}
                          color={log.success ? 'success' : 'error'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Enable 2FA Dialog */}
      <Dialog open={twoFactorDialogOpen} onClose={() => setTwoFactorDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>İki Faktörlü Kimlik Doğrulamayı Etkinleştir</DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 3 }}>
            Google Authenticator, Authy veya benzer bir uygulama indirin ve aşağıdaki QR kodu tarayın.
          </Alert>

          {qrCodeUrl && (
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <img src={qrCodeUrl} alt="QR Code" style={{ maxWidth: '100%' }} />
            </Box>
          )}

          <Alert severity="warning" sx={{ mb: 3 }}>
            <Typography variant="body2" fontWeight={600}>
              Yedek Kod (QR okuyamıyorsanız manuel girin):
            </Typography>
            <Typography variant="body2" sx={{ fontFamily: 'monospace', mt: 1 }}>
              {twoFactorSecret}
            </Typography>
          </Alert>

          <TextField
            fullWidth
            label="Doğrulama Kodu"
            placeholder="6 haneli kod"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputProps={{ maxLength: 6, style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' } }}
            helperText="Uygulamadaki 6 haneli kodu girin"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTwoFactorDialogOpen(false)}>İptal</Button>
          <Button
            variant="contained"
            onClick={handleVerify2FA}
            disabled={loading || verificationCode.length !== 6}
          >
            Doğrula ve Etkinleştir
          </Button>
        </DialogActions>
      </Dialog>

      {/* Disable 2FA Dialog */}
      <Dialog open={disableTwoFactorDialogOpen} onClose={() => setDisableTwoFactorDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>İki Faktörlü Kimlik Doğrulamayı Devre Dışı Bırak</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 3 }}>
            2FA'yı devre dışı bırakmak hesabınızın güvenliğini azaltacaktır. 
            Özellikle ödeme bilgileri kayıtlı olduğu için bu önerilmez!
          </Alert>

          <TextField
            fullWidth
            label="Doğrulama Kodu"
            placeholder="6 haneli kod"
            value={verificationCode}
            onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputProps={{ maxLength: 6, style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' } }}
            helperText="Authenticator uygulamasındaki kodu girin"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDisableTwoFactorDialogOpen(false)}>İptal</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDisable2FA}
            disabled={loading || verificationCode.length !== 6}
          >
            Devre Dışı Bırak
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SecurityPage;

