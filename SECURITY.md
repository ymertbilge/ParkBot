# 🔒 Güvenlik Politikası

## ⚠️ Önemli Güvenlik Notları

### Environment Dosyaları
- **ASLA** `.env` dosyalarını GitHub'a yüklemeyin
- **ASLA** API keys, secrets, passwords paylaşmayın
- Production'da mutlaka güçlü şifreler kullanın

### Hassas Bilgiler

Aşağıdaki bilgiler **MUTLAKA** `.env` dosyasında tutulmalı ve asla paylaşılmamalıdır:

```bash
# ❌ ASLA GitHub'a yüklemeyin:
JWT_SECRET=...
JWT_REFRESH_SECRET=...
DB_PASSWORD=...
SMTP_PASSWORD=...
IYZICO_API_KEY=...
IYZICO_SECRET_KEY=...
PAYTR_MERCHANT_KEY=...
GOOGLE_MAPS_API_KEY=...
```

### Kurulum Öncesi Kontrol

1. `.gitignore` dosyasının `.env` içerdiğini kontrol edin
2. `backend/env.example` dosyasını `backend/.env` olarak kopyalayın
3. `web/env.example` dosyasını `web/.env` olarak kopyalayın
4. **TÜM** placeholder değerleri gerçek değerlerle değiştirin
5. `git status` ile `.env` dosyalarının ignore edildiğini doğrulayın

### Production Güvenliği

- [ ] Güçlü JWT secrets kullanın (minimum 32 karakter)
- [ ] Database şifrelerini değiştirin
- [ ] HTTPS kullanın (SSL sertifikası)
- [ ] Environment variables'ı güvenli bir şekilde yönetin
- [ ] Rate limiting aktif edin
- [ ] CORS ayarlarını production için yapılandırın
- [ ] 2FA zorunlu hale getirin
- [ ] Düzenli güvenlik güncellemeleri yapın
- [ ] Log monitoring sistemleri kurun
- [ ] Firewall kurallarını yapılandırın

### Güvenlik Açığı Bildirimi

Güvenlik açığı keşfettiyseniz:
1. **ASLA** public issue açmayın
2. Email gönderin: security@yourdomain.com
3. Detaylı açıklama ve reproduction steps ekleyin
4. 48 saat içinde yanıt bekleyin

## 🛡️ Güvenlik Özellikleri

✅ İki faktörlü kimlik doğrulama (2FA)  
✅ JWT token authentication  
✅ Password hashing (bcrypt)  
✅ Rate limiting  
✅ CORS protection  
✅ SQL injection protection  
✅ XSS protection  
✅ Device fingerprinting  
✅ GeoIP location tracking  
✅ Security audit logs  

---

**Son Güncelleme:** 2025-01-23

