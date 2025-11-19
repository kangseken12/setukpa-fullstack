# SETUKPA Frontend

Sistem Manajemen Makalah Digital - Frontend React

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd setukpa-frontend
npm install
```

### 2. Konfigurasi Environment
Copy `.env.example` ke `.env`:
```bash
cp .env.example .env
```

Edit `.env` jika perlu:
```
VITE_API_URL=http://localhost:5000/api
```

### 3. Jalankan Development Server
```bash
npm run dev
```

Frontend akan berjalan di: http://localhost:3000

## 📋 Fitur

### Siswa
- Dashboard dengan statistik tugas
- Daftar tugas makalah
- Editor makalah dengan anti-cheat
- Lihat nilai dan hasil

### Admin
- Buat tugas baru
- Atur jadwal BAB
- Penugasan pembimbing
- Laporan & statistik

### Super Admin
- Manajemen user
- Manajemen template
- Manajemen angkatan
- Pengaturan sistem

### Pembimbing
- Daftar siswa bimbingan
- Review makalah
- Beri komentar dan feedback
- Approve/request revision

### Penguji
- Daftar makalah untuk dinilai
- Form penilaian rubrik
- Beri nilai dan feedback

## 🔒 Login Demo

Setelah backend berjalan dengan seed data:

- **Super Admin**: superadmin@setukpa.ac.id / admin123
- **Admin**: admin@setukpa.ac.id / admin123
- **Pembimbing**: jane.smith@setukpa.ac.id / pembimbing123
- **Penguji**: john.doe@setukpa.ac.id / penguji123
- **Siswa**: budi.santoso@siswa.setukpa.ac.id / siswa123

## 📁 Struktur Folder

```
src/
├── components/         # Komponen reusable
│   ├── layouts/       # Layout components
│   └── icons.tsx      # SVG icons
├── contexts/          # React contexts
│   └── AuthContext.tsx
├── pages/             # Halaman aplikasi
│   ├── auth/
│   ├── dashboard/
│   ├── siswa/
│   ├── admin/
│   ├── superadmin/
│   ├── pembimbing/
│   ├── penguji/
│   └── shared/
├── services/          # API services
│   └── api.ts
├── types/             # TypeScript types
│   └── index.ts
├── App.tsx            # Router utama
├── main.tsx           # Entry point
└── index.css          # Global styles
```

## 🛠 Tech Stack

- React 18
- TypeScript
- Vite
- React Router 6
- Tailwind CSS
- Axios
- React Hot Toast
- Date-fns

## 📝 Catatan Development

### Editor Features
- Rich text editing dengan execCommand
- Auto-save setiap perubahan
- Word count real-time
- Timer countdown
- Anti-cheat detection (tab switch, copy/paste block)
- Violation logging

### Placeholder Pages
Beberapa halaman masih placeholder dan perlu dikembangkan lebih lanjut:
- CreateAssignment - form lengkap untuk buat tugas
- UserManagement - CRUD users dengan pagination
- TemplateEditor - drag-drop editor template
- GradePaper - form penilaian rubrik

## 🚀 Production Build

```bash
npm run build
```

Output akan di folder `dist/`

## ❓ Troubleshooting

### CORS Error
Pastikan backend berjalan di port 5000 dan CORS sudah dikonfigurasi.

### API Connection Error
Cek VITE_API_URL di .env sudah benar.

### Module Not Found
Jalankan `npm install` ulang.
