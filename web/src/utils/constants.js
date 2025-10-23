// Turkish cities
export const TURKISH_CITIES = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara',
  'Antalya', 'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman',
  'Bayburt', 'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale',
  'Çankırı', 'Çorum', 'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ',
  'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkâri',
  'Hatay', 'Iğdır', 'Isparta', 'İstanbul', 'İzmir', 'Kahramanmaraş', 'Karabük',
  'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kilis', 'Kırıkkale', 'Kırklareli',
  'Kırşehir', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Mardin',
  'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye', 'Rize',
  'Sakarya', 'Samsun', 'Şanlıurfa', 'Siirt', 'Sinop', 'Şırnak', 'Sivas', 'Tekirdağ',
  'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak'
];

// Booking statuses
export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded'
};

export const BOOKING_STATUS_LABELS = {
  pending: 'Beklemede',
  confirmed: 'Onaylandı',
  active: 'Aktif',
  completed: 'Tamamlandı',
  cancelled: 'İptal Edildi',
  refunded: 'İade Edildi'
};

export const BOOKING_STATUS_COLORS = {
  pending: 'warning',
  confirmed: 'info',
  active: 'success',
  completed: 'default',
  cancelled: 'error',
  refunded: 'default'
};

// User roles
export const USER_ROLES = {
  CUSTOMER: 'customer',
  OWNER: 'owner',
  ADMIN: 'admin'
};

export const USER_ROLE_LABELS = {
  customer: 'Kullanıcı',
  owner: 'Otopark Sahibi',
  admin: 'Yönetici'
};

// Payment gateways
export const PAYMENT_GATEWAYS = {
  IYZICO: 'iyzico',
  PAYTR: 'paytr'
};

export const PAYMENT_GATEWAY_LABELS = {
  iyzico: 'Iyzico',
  paytr: 'PayTR'
};

// Map configuration
export const DEFAULT_MAP_CENTER = {
  lat: 41.0082,
  lng: 28.9784 // Istanbul
};

export const DEFAULT_MAP_ZOOM = 12;

// Amenities
export const AMENITIES = [
  { key: 'is_covered', label: 'Kapalı Otopark', icon: 'Roofing' },
  { key: 'has_security', label: 'Güvenlik', icon: 'Security' },
  { key: 'has_ev_charging', label: 'Elektrikli Araç Şarj', icon: 'EvStation' },
  { key: 'has_handicap_access', label: 'Engelli Erişimi', icon: 'Accessible' },
  { key: 'has_cctv', label: 'CCTV', icon: 'Videocam' }
];

// Price ranges
export const PRICE_RANGES = [
  { label: 'Tümü', min: null, max: null },
  { label: '0-50 TL', min: 0, max: 50 },
  { label: '50-100 TL', min: 50, max: 100 },
  { label: '100-200 TL', min: 100, max: 200 },
  { label: '200+ TL', min: 200, max: null }
];

// Radius options (in km)
export const RADIUS_OPTIONS = [1, 2, 5, 10, 20, 50];

export default {
  TURKISH_CITIES,
  BOOKING_STATUS,
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_COLORS,
  USER_ROLES,
  USER_ROLE_LABELS,
  PAYMENT_GATEWAYS,
  PAYMENT_GATEWAY_LABELS,
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  AMENITIES,
  PRICE_RANGES,
  RADIUS_OPTIONS
};

