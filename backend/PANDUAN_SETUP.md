# 🚀 PANDUAN SETUP BACKEND SETUKPA

## 📥 FILE YANG SUDAH DIBUAT

Backend profesional dengan:
- Express.js server
- PostgreSQL database
- JWT authentication
- Role-based access control
- Semua CRUD operations

---

## 📋 LANGKAH SELANJUTNYA

### **LANGKAH 7: Buat Database di Railway**

1. Buka https://railway.app dan login
2. Klik **"New Project"**
3. Pilih **"Provision PostgreSQL"**
4. Tunggu sampai database siap (1-2 menit)
5. Klik database yang baru dibuat
6. Klik tab **"Variables"**
7. **COPY** nilai dari `DATABASE_URL` (simpan di Notepad)

   Contoh format:
   ```
   postgresql://postgres:xxxxx@xxx.railway.app:5432/railway
   ```

---

### **LANGKAH 8: Download dan Setup Backend**

1. Download folder `setukpa-backend` dari file yang saya berikan
2. Extract ke Desktop (seharusnya ada di `Desktop/setukpa-fullstack/backend`)
3. Atau copy manual folder tersebut

---

### **LANGKAH 9: Konfigurasi Environment**

1. Buka folder backend di File Explorer
2. Cari file `.env.example`
3. **Copy** file tersebut dan rename menjadi `.env`
4. Buka `.env` dengan Notepad
5. Ganti `DATABASE_URL` dengan yang Anda copy dari Railway:

```
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:xxxxx@xxx.railway.app:5432/railway
JWT_SECRET=setukpa-secret-key-2024-very-secure-change-this
JWT_EXPIRES_IN=7d
```

6. Save file

---

### **LANGKAH 10: Install Dependencies**

Buka Command Prompt, jalankan:

```
cd Desktop\setukpa-backend
npm install
```

Tunggu sampai selesai (1-3 menit)

---

### **LANGKAH 11: Initialize Database**

Jalankan perintah ini untuk membuat tabel dan data awal:

```
npm run db:init
```

Jika berhasil, akan muncul:
```
✅ Database connected successfully
✅ Database synced
✅ Angkatan created
✅ Users created
✅ Template created
✅ Assignment created

🎉 Database initialized successfully!

📋 Default Login Credentials:
----------------------------------------
Super Admin: superadmin@setukpa.ac.id / admin123
Admin:       admin@setukpa.ac.id / admin123
Pembimbing:  jane.smith@setukpa.ac.id / pembimbing123
Penguji:     john.doe@setukpa.ac.id / penguji123
Siswa:       budi.santoso@siswa.setukpa.ac.id / siswa123
```

---

### **LANGKAH 12: Jalankan Server**

```
npm run dev
```

Jika berhasil:
```
✅ Database connected successfully
✅ Database synced
🚀 Server running on port 5000
📍 API URL: http://localhost:5000/api
```

---

### **LANGKAH 13: Test API**

Buka browser, akses:
```
http://localhost:5000/api/health
```

Jika muncul `{"status":"OK","message":"SETUKPA API is running"}` berarti backend sudah berjalan!

---

## 📋 ENDPOINT API

### Auth
- `POST /api/auth/register` - Register user baru
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Templates
- `GET /api/templates` - Get all templates
- `POST /api/templates` - Create template
- `PUT /api/templates/:id` - Update template

### Assignments
- `GET /api/assignments` - Get all assignments
- `POST /api/assignments` - Create assignment
- `POST /api/assignments/:id/activate` - Activate assignment

### Papers
- `GET /api/papers` - Get papers
- `GET /api/papers/assignment/:id` - Get paper by assignment
- `PUT /api/papers/:id/save` - Save paper
- `POST /api/papers/:id/submit` - Submit paper

### Comments
- `GET /api/comments/paper/:id` - Get comments
- `POST /api/comments` - Add comment

### Grades
- `POST /api/grades` - Submit grade
- `GET /api/grades/final/:paperId` - Get final grade

### System
- `GET /api/system/angkatan` - Get all angkatan
- `GET /api/system/stats` - Get statistics

---

## ❓ TROUBLESHOOTING

### Error: "Cannot connect to database"
- Pastikan DATABASE_URL di .env sudah benar
- Pastikan database Railway sudah aktif

### Error: "npm not found"
- Restart Command Prompt
- Atau install ulang Node.js

### Error: "Port 5000 already in use"
- Ganti PORT di .env menjadi 5001
- Atau tutup aplikasi lain yang pakai port 5000

---

## 🔜 NEXT STEP

Setelah backend berjalan, kita akan:
1. Modifikasi frontend React untuk connect ke API
2. Deploy backend ke Railway
3. Deploy frontend ke Vercel
4. Test semua fitur

---

Balas dengan hasil dari langkah-langkah di atas!
Jika ada error, screenshot dan kirimkan ke saya.
