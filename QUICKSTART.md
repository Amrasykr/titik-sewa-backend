# Titik Sewa API - Quick Start Guide

## 🚀 Start Server

Pastikan sudah setup `.env` dan run schema di Supabase, lalu:

```bash
npm run dev
```

Server akan running di: **http://localhost:3000**

## 📖 Buka Swagger UI

Buka browser:

```
http://localhost:3000/api-docs
```

## 🧪 Test Flow di Swagger UI

### 1. Register User Baru

1. Expand **POST /api/auth/register**
2. Klik **Try it out**
3. Edit request body:
   ```json
   {
     "email": "test@example.com",
     "password": "test123",
     "name": "Test User"
   }
   ```
4. Klik **Execute**
5. Response 201 = sukses!

### 2. Login

1. Expand **POST /api/auth/login**
2. Klik **Try it out**
3. Edit request body:
   ```json
   {
     "email": "test@example.com",
     "password": "test123"
   }
   ```
4. Klik **Execute**
5. **COPY `access_token`** dari response!

### 3. Authorize

1. Scroll ke atas, klik tombol **🔓 Authorize**
2. Paste token: `Bearer YOUR_ACCESS_TOKEN` (dengan prefix "Bearer ")
3. Klik **Authorize**
4. Klik **Close**

Sekarang semua protected endpoints bisa diakses!

### 4. Create Kontrakan

1. Expand **POST /api/kontrakan**
2. Klik **Try it out**
3. Isi form fields:
   - `nama`: Kost Putri Melati
   - `alamat`: Jl. MH Thamrin No. 1, Jakarta Pusat, DKI Jakarta
   - `harga`: 1500000
   - `status`: tersedia
   - `whatsapp`: 081234567890
   - `images`: (optional) Choose file(s)
4. Klik **Execute**
5. Response 201 = sukses! ✅
6. Perhatikan `latitude` dan `longitude` sudah ter-generate otomatis!

### 5. Get All Kontrakan (Public)

1. Expand **GET /api/kontrakan**
2. Klik **Try it out**
3. Klik **Execute** (TANPA auth, karena public)
4. Response 200 dengan list kontrakan ✅

### 6. Filter Kontrakan

1. Di **GET /api/kontrakan**, isi query params:
   - `status`: tersedia
   - `harga_min`: 1000000
   - `harga_max`: 2000000
2. Klik **Execute**
3. Hasil ter-filter sesuai kriteria!

## ✅ Success!

Backend Titik Sewa sudah berjalan dengan baik!

## 📱 Next: Frontend Integration

Gunakan data dari API untuk:
1. Plot markers di map (latitude, longitude)
2. Show kontrakan details
3. Display photos gallery
4. WhatsApp button: `https://wa.me/${whatsapp}`

Happy coding! 🎉
