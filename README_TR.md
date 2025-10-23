# 🅿️ ParkBot - Otopark Paylaşım Platformu

> Türkiye'de otopark bulma ve paylaşma deneyimini kolaylaştıran modern platform.

## ✨ Özellikler

### Kullanıcılar
- 🔍 Harita üzerinde otopark arama
- 📅 Anında rezervasyon
- 💳 Güvenli ödeme
- ⭐ Değerlendirme ve yorum

### Otopark Sahipleri
- 🏢 Otopark yönetimi
- 📊 Gelir takibi
- 🔔 Rezervasyon bildirimleri
- 💰 Banka hesabı entegrasyonu

### Yöneticiler
- 👥 Kullanıcı yönetimi
- 📈 Platform analytics
- 🏛️ Otopark onaylama

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- PostgreSQL 14+
- Redis 7+
- Docker (opsiyonel)

### Adımlar

1. **Klonlama**
```bash
git clone https://github.com/ymertbilge/parkbot.git
cd parkbot
```

2. **Environment Dosyaları**
```bash
cp backend/env.example backend/.env
cp web/env.example web/.env
```

3. **Veritabanı (Docker)**
```bash
docker-compose up -d
```

4. **Backend**
```bash
cd backend
npm install
npm start
```

5. **Frontend**
```bash
cd web
npm install
npm run dev
```

**Tarayıcı:** http://localhost:3001

## 🛡️ Güvenlik

Ödeme bilgileri içeren bir platform olduğu için güvenlik önceliğimizdir:

- 🔐 2FA (Google Authenticator)
- 🛡️ Rate limiting & brute force koruması
- 📍 Cihaz ve konum takibi
- ⚠️ Şüpheli aktivite algılama
- 📝 Security audit logs
- 💳 PCI-DSS uyumlu ödeme

## 🧪 Test

Test kullanıcıları ile hızlıca deneyin:

| Rol | Email | Şifre |
|-----|-------|-------|
| Kullanıcı | user@test.com | Test123! |
| Otopark Sahibi | owner@test.com | Test123! |
| Admin | admin@test.com | Test123! |

## 🛠️ Teknolojiler

**Backend:** Node.js, Express, PostgreSQL, Redis, JWT  
**Frontend:** React 18, Material-UI v5, Redux Toolkit  
**Maps:** Google Maps API  
**Payment:** Iyzico, PayTR  
**Security:** 2FA (speakeasy), Device Detection, GeoIP

## 📊 Durum

- ✅ Backend API (Tamamlandı)
- ✅ Web Frontend (Tamamlandı)
- ✅ Güvenlik Sistemi (Tamamlandı)
- ✅ Ödeme Entegrasyonu (Tamamlandı)
- ⏳ Mobil Uygulama (Planlandı)

## 📞 İletişim

- 🌐 Website: https://parkbot.com.tr
- 📧 Email: info@parkbot.com.tr
- 💬 GitHub: Issues & Discussions

## 📄 Lisans

MIT License © 2025 ParkBot

---

**Türkiye'de ❤️ ile geliştirildi**
