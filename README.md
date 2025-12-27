# Titik Sewa API

Backend API untuk aplikasi GIS Pemetaan Kontrakan Kosong menggunakan Supabase, Express.js, dan Nominatim OpenStreetMap.

## 🚀 Features

- ✅ **Authentication**: Register, login, logout menggunakan Supabase Auth
- ✅ **Kontrakan Management**: CRUD operations untuk data kontrakan
- ✅ **Image Upload**: Upload hingga 3 gambar per kontrakan ke Supabase Storage
- ✅ **Geocoding**: Otomatis convert alamat ke koordinat (lat/lng) menggunakan Nominatim
- ✅ **Public Access**: Non-authenticated users dapat melihat semua kontrakan
- ✅ **Protected Routes**: Hanya owner yang bisa edit/delete kontrakan sendiri
- ✅ **Swagger UI**: Interactive API documentation di `/api-docs`

## 📋 Prerequisites

- Node.js 16+ dan npm
- Akun Supabase (gratis di [supabase.com](https://supabase.com))

## 🛠️ Installation

### 1. Clone & Install Dependencies

```bash
cd titik-sewa
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** di Supabase Dashboard
3. Copy & paste isi file `database/schema.sql`
4. Klik **Run** untuk membuat tables, RLS policies, dan storage bucket

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` dan isi dengan credentials Supabase Anda:

```env
PORT=3000
NODE_ENV=development

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

**Cara mendapatkan credentials:**
- Go to Supabase Dashboard → Settings → API
- Copy **Project URL** → `SUPABASE_URL`
- Copy **anon public** key → `SUPABASE_ANON_KEY`

### 4. Start Development Server

```bash
npm run dev
```

Server akan running di `http://localhost:3000`

## 📚 API Documentation

### 📖 Interactive Documentation (Swagger UI)

Setelah server running, buka browser:

```
http://localhost:3000/api-docs
```

**Features:**
- 🎨 Interactive UI untuk test semua endpoints
- 🔐 Built-in authentication (Bearer token)
- 📝 Request/response examples
- 🧪 Test directly from browser

---

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "message": "Login successful",
  "access_token": "eyJhbGc...",
  "user": { ... }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN
```

#### Logout
```http
POST /api/auth/logout
```

---

### Kontrakan Endpoints

#### Get All Kontrakan (Public)
```http
GET /api/kontrakan
GET /api/kontrakan?status=tersedia
GET /api/kontrakan?harga_min=1000000&harga_max=5000000
```

#### Get Kontrakan by ID (Public)
```http
GET /api/kontrakan/:id
```

#### Create Kontrakan (Protected)
```http
POST /api/kontrakan
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: multipart/form-data

Form fields:
- nama: "Kost Putri Asri"
- alamat: "Jl. Sudirman No. 123, Jakarta Pusat"
- harga: 2000000
- status: "tersedia"
- whatsapp: "081234567890"
- images: [file1.jpg, file2.jpg] (optional, max 3)
```

**Menggunakan curl:**
```bash
curl -X POST http://localhost:3000/api/kontrakan \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "nama=Kost Putri Asri" \
  -F "alamat=Jl. Sudirman No. 123, Jakarta Pusat" \
  -F "harga=2000000" \
  -F "status=tersedia" \
  -F "whatsapp=081234567890" \
  -F "images=@photo1.jpg" \
  -F "images=@photo2.jpg"
```

#### Update Kontrakan (Protected, Owner Only)
```http
PUT /api/kontrakan/:id
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: multipart/form-data

Form fields (all optional):
- nama: "New Name"
- alamat: "New Address"
- harga: 2500000
- status: "tidak_tersedia"
- whatsapp: "089876543210"
- images: [new1.jpg, new2.jpg] (will replace existing)
```

#### Delete Kontrakan (Protected, Owner Only)
```http
DELETE /api/kontrakan/:id
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## 🗄️ Database Schema

### Table: `kontrakan`

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key ke auth.users |
| nama | TEXT | Nama kontrakan |
| alamat | TEXT | Alamat lengkap |
| harga | INTEGER | Harga sewa per bulan (Rp) |
| status | TEXT | 'tersedia' atau 'tidak_tersedia' |
| whatsapp | VARCHAR | Nomor WhatsApp pemilik |
| latitude | DECIMAL | Koordinat latitude |
| longitude | DECIMAL | Koordinat longitude |
| photos | TEXT[] | Array URL gambar dari Storage |
| created_at | TIMESTAMPTZ | Waktu dibuat |
| updated_at | TIMESTAMPTZ | Waktu terakhir diupdate |

### Row Level Security (RLS)

- ✅ **Public Read**: Semua orang bisa lihat kontrakan
- ✅ **Authenticated Create**: Hanya user login yang bisa buat kontrakan
- ✅ **Owner Update/Delete**: Hanya owner yang bisa edit/delete

## 📁 Project Structure

```
titik-sewa/
├── config/
│   └── supabase.js          # Supabase client configuration
├── controllers/
│   ├── authController.js     # Authentication logic
│   └── kontrakanController.js # Kontrakan CRUD logic
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── validation.js         # Input validation
├── routes/
│   ├── auth.js              # Auth routes
│   └── kontrakan.js          # Kontrakan routes
├── services/
│   ├── geocoding.js         # Nominatim geocoding service
│   └── imageUpload.js        # Supabase Storage upload
├── database/
│   └── schema.sql           # Database schema & setup
├── .env.example             # Environment variables template
├── .gitignore
├── index.js                 # Express server entry point
├── package.json
└── README.md
```

## 🧪 Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### Test Flow

1. **Register user baru**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'
```

2. **Login untuk dapat token**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

3. **Ambil token dari response, lalu buat kontrakan**
```bash
curl -X POST http://localhost:3000/api/kontrakan \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "nama=Test Kontrakan" \
  -F "alamat=Jl. MH Thamrin No. 1, Jakarta Pusat" \
  -F "harga=1500000" \
  -F "status=tersedia" \
  -F "whatsapp=081234567890"
```

4. **Lihat semua kontrakan (tanpa login)**
```bash
curl http://localhost:3000/api/kontrakan
```

## 🌍 Geocoding

Aplikasi menggunakan **Nominatim OpenStreetMap** untuk geocoding:
- Otomatis convert alamat → koordinat
- Rate limit: 1 request/second
- Fokus Indonesia (countrycodes: 'id')
- Gratis, tidak perlu API key

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment mode | development |
| SUPABASE_URL | Supabase project URL | https://xxx.supabase.co |
| SUPABASE_ANON_KEY | Supabase anon key | eyJhbGc... |

## 🚨 Error Handling

API menggunakan standard HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (auth required)
- `403` - Forbidden (not owner)
- `404` - Not Found
- `500` - Server Error

Error response format:
```json
{
  "error": "Error type",
  "message": "Detail error message"
}
```

## 🔒 Security

- ✅ CORS enabled
- ✅ JWT token authentication
- ✅ Row Level Security (RLS) di database
- ✅ Input validation
- ✅ File upload validation (type, size)
- ✅ Rate limiting pada geocoding

## 📦 Dependencies

### Production
- `express` - Web framework
- `@supabase/supabase-js` - Supabase client
- `dotenv` - Environment variables
- `cors` - CORS middleware
- `axios` - HTTP client
- `multer` - File upload handling
- `swagger-jsdoc` - Swagger spec generator
- `swagger-ui-express` - Swagger UI middleware

### Development
- `nodemon` - Auto-restart server

## 🔜 Next Steps (Frontend)

Backend sudah siap untuk integrasi dengan frontend Next.js:

1. **Map Display**: Gunakan Leaflet + OpenStreetMap
2. **Marker Placement**: Plot kontrakan menggunakan latitude/longitude
3. **WhatsApp Integration**: Link `https://wa.me/${whatsapp}`
4. **Image Gallery**: Display photos dari array URLs
5. **Filters**: Implement UI untuk filter by status, harga

## 📞 Support

Jika ada masalah, cek:
1. Supabase credentials sudah benar di `.env`
2. Database schema sudah di-run di Supabase SQL Editor
3. Storage bucket `kontrakan-photos` sudah terbuat
4. Server running di port yang benar

## 📄 License

ISC

---

**Built with ❤️ for Titik Sewa**
