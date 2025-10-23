# 🅿️ ParkBot - Akıllı Otopark Paylaşım Platformu

Modern, güvenli ve kullanıcı dostu otopark rezervasyon sistemi.

## 🚀 Özellikler

- 🗺️ Google Maps ile otopark arama
- 💳 Güvenli ödeme (Iyzico, PayTR)
- 🔐 İki faktörlü kimlik doğrulama (2FA)
- ⭐ Değerlendirme ve yorum sistemi
- 📱 Responsive web tasarım
- 📊 Dashboard ve analytics

## 🛠️ Teknoloji Stack

**Backend:** Node.js, Express, PostgreSQL, Redis  
**Frontend:** React 18, Material-UI, Redux Toolkit  
**Güvenlik:** 2FA (TOTP), JWT, bcrypt

## ⚡ Hızlı Kurulum

### 1. Klonlayın
```bash
git clone https://github.com/yourusername/parkbot.git
cd parkbot
```

### 2. Environment ayarlayın
```bash
cp backend/env.example backend/.env
cp web/env.example web/.env
```

Düzenleyin:
- Database credentials
- JWT secret
- Google Maps API key
- Payment provider keys

### 3. Docker ile başlatın
```bash
docker-compose up -d
```

### 4. Web uygulamasını başlatın
```bash
cd web
npm install
npm run dev
```

Tarayıcıda açın: **http://localhost:3001**

## 👥 Test Kullanıcıları

Geliştirme ortamında test kullanıcıları oluşturmanız gerekmektedir. Farklı roller için (kullanıcı, otopark sahibi, admin) kayıt olup test edebilirsiniz.

## 📚 Dokümantasyon

Detaylı kurulum ve kullanım için:
- Backend: `backend/README.md`
- Frontend: `web/README.md`
- Mobile: `mobile/README.md`

## 🔐 Güvenlik

- ✅ 2FA (Google Authenticator)
- ✅ Şüpheli aktivite algılama
- ✅ Cihaz ve konum takibi
- ✅ Rate limiting
- ✅ PCI-DSS uyumlu ödeme

## 📊 Proje Durumu

- ✅ Backend API
- ✅ Web Frontend
- ✅ Ödeme Entegrasyonu
- ✅ Güvenlik Sistemi
- ⏳ Mobil Uygulama (Planlandı)

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing`)
3. Commit edin (`git commit -m 'Add feature'`)
4. Push edin (`git push origin feature/amazing`)
5. Pull Request açın

## 📄 Lisans

MIT License - Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

**© 2025 ParkBot. Tüm hakları saklıdır.**

Made with ❤️ in Turkey
