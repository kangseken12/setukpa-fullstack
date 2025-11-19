const { sequelize } = require('./connection');
const { User, Angkatan, Template, Assignment } = require('../models');

const seedData = async () => {
  try {
    console.log('🔄 Syncing database...');
    await sequelize.sync({ force: true }); // WARNING: This will drop all tables
    
    console.log('🌱 Seeding data...');
    
    // Create Angkatan
    const angkatan = await Angkatan.create({
      name: 'Angkatan 58',
      year: 2024,
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-12-15'),
      status: 'active',
      totalSiswa: 1500
    });
    
    console.log('✅ Angkatan created');
    
    // Create Super Admin
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'superadmin@setukpa.ac.id',
      password: 'admin123',
      role: 'superadmin'
    });
    
    // Create Admin
    const admin = await User.create({
      name: 'Admin Setukpa',
      email: 'admin@setukpa.ac.id',
      password: 'admin123',
      role: 'admin'
    });
    
    // Create Pembimbing
    const pembimbing1 = await User.create({
      name: 'Prof. Jane Smith',
      email: 'jane.smith@setukpa.ac.id',
      password: 'pembimbing123',
      role: 'pembimbing'
    });
    
    const pembimbing2 = await User.create({
      name: 'Dr. Ahmad Subarjo',
      email: 'ahmad.subarjo@setukpa.ac.id',
      password: 'pembimbing123',
      role: 'pembimbing'
    });
    
    // Create Penguji
    const penguji1 = await User.create({
      name: 'Dr. John Doe',
      email: 'john.doe@setukpa.ac.id',
      password: 'penguji123',
      role: 'penguji'
    });
    
    const penguji2 = await User.create({
      name: 'Prof. Maria Garcia',
      email: 'maria.garcia@setukpa.ac.id',
      password: 'penguji123',
      role: 'penguji'
    });
    
    // Create Siswa
    const siswa1 = await User.create({
      nosis: '2024001',
      name: 'Budi Santoso',
      email: 'budi.santoso@siswa.setukpa.ac.id',
      password: 'siswa123',
      role: 'siswa',
      angkatanId: angkatan.id,
      pembimbingId: pembimbing1.id
    });
    
    const siswa2 = await User.create({
      nosis: '2024002',
      name: 'Ani Yudhoyono',
      email: 'ani.yudhoyono@siswa.setukpa.ac.id',
      password: 'siswa123',
      role: 'siswa',
      angkatanId: angkatan.id,
      pembimbingId: pembimbing1.id
    });
    
    const siswa3 = await User.create({
      nosis: '2024003',
      name: 'Charlie Pratama',
      email: 'charlie.pratama@siswa.setukpa.ac.id',
      password: 'siswa123',
      role: 'siswa',
      angkatanId: angkatan.id,
      pembimbingId: pembimbing2.id
    });
    
    console.log('✅ Users created');
    
    // Create Template
    const template = await Template.create({
      name: 'Template Karya Tulis Ilmiah SETUKPA 2024',
      description: 'Template standar Karya Tulis Ilmiah sesuai Pedoman KARTUL SETUKPA',
      createdBy: superAdmin.id,
      angkatanId: angkatan.id,
      settings: {
        paperSize: 'A4',
        orientation: 'portrait',
        margins: { top: 4, bottom: 3, left: 4, right: 3 },
        font: { family: 'Times New Roman', size: 12, lineHeight: 1.5 },
        paragraph: { indent: 1.27, spacing: 1.5 }
      },
      pages: [
        {
          id: 'p1',
          type: 'TITLE',
          name: 'Halaman Judul',
          order: 0,
          numbering: { type: 'none', position: 'none' },
          content: `<div style="text-align: center; font-family: Times New Roman;">
            <p style="font-size: 14pt; font-weight: bold; line-height: 1.5;">KARYA TULIS ILMIAH</p>
            <p style="font-size: 14pt; font-weight: bold; margin-top: 1cm;">{{JUDUL_MAKALAH}}</p>
            <p style="margin-top: 5cm; font-size: 12pt;">Disusun Oleh:</p>
            <p style="font-size: 12pt; font-weight: bold; margin-top: 1cm;">{{NAMA_SISWA}}</p>
            <p style="font-size: 12pt;">NOSIS: {{NOSIS}}</p>
            <p style="margin-top: 5cm; font-size: 12pt; font-weight: bold; line-height: 1.5;">
              SEKOLAH PEMBENTUKAN PERWIRA<br/>
              KEPOLISIAN NEGARA REPUBLIK INDONESIA<br/>
              SUKABUMI<br/>
              2024
            </p>
          </div>`
        },
        {
          id: 'p2',
          type: 'STATEMENT',
          name: 'Lembar Pernyataan',
          order: 1,
          numbering: { type: 'roman', position: 'bottom-center', startNumber: 2 },
          content: `<h1 style="text-align: center; font-size: 14pt; font-weight: bold;">LEMBAR PERNYATAAN</h1>
          <p style="margin-top: 2cm; text-indent: 1.27cm;">Saya yang bertanda tangan di bawah ini:</p>
          <table style="margin-left: 1.27cm; border: none;">
            <tr><td style="width: 150px; border: none;">Nama</td><td style="border: none;">: {{NAMA_SISWA}}</td></tr>
            <tr><td style="border: none;">NOSIS</td><td style="border: none;">: {{NOSIS}}</td></tr>
          </table>
          <p style="margin-top: 1cm; text-indent: 1.27cm; text-align: justify;">
            Menyatakan dengan sesungguhnya bahwa Karya Tulis Ilmiah yang berjudul 
            <strong>"{{JUDUL_MAKALAH}}"</strong> adalah benar-benar hasil karya sendiri.
          </p>`
        },
        {
          id: 'p3',
          type: 'FOREWORD',
          name: 'Kata Pengantar',
          order: 2,
          numbering: { type: 'roman', position: 'bottom-center' },
          content: `<h1 style="text-align: center; font-size: 14pt; font-weight: bold;">KATA PENGANTAR</h1>
          <p style="margin-top: 1cm; text-indent: 1.27cm; text-align: justify;">
            Puji syukur penulis panjatkan kehadirat Tuhan Yang Maha Esa...
          </p>`
        },
        {
          id: 'p4',
          type: 'TOC',
          name: 'Daftar Isi',
          order: 3,
          numbering: { type: 'roman', position: 'bottom-center' },
          content: ''
        },
        {
          id: 'p5',
          type: 'CONTENT',
          name: 'Isi Makalah',
          order: 4,
          numbering: { type: 'arabic', position: 'bottom-center', startNumber: 1 },
          structure: [
            {
              id: 'bab1',
              title: 'BAB I PENDAHULUAN',
              minWords: 500,
              wordCount: 0,
              subsections: [
                { id: 'bab1-a', title: 'A. Latar Belakang', minWords: 250, wordCount: 0, subsections: [] },
                { id: 'bab1-b', title: 'B. Rumusan Masalah', minWords: 150, wordCount: 0, subsections: [] },
                { id: 'bab1-c', title: 'C. Tujuan Penulisan', minWords: 100, wordCount: 0, subsections: [] }
              ]
            },
            {
              id: 'bab2',
              title: 'BAB II LANDASAN TEORI',
              minWords: 1000,
              wordCount: 0,
              subsections: []
            },
            {
              id: 'bab3',
              title: 'BAB III PEMBAHASAN',
              minWords: 1500,
              wordCount: 0,
              subsections: []
            },
            {
              id: 'bab4',
              title: 'BAB IV PENUTUP',
              minWords: 300,
              wordCount: 0,
              subsections: [
                { id: 'bab4-a', title: 'A. Kesimpulan', minWords: 150, wordCount: 0, subsections: [] },
                { id: 'bab4-b', title: 'B. Saran', minWords: 150, wordCount: 0, subsections: [] }
              ]
            }
          ]
        },
        {
          id: 'p6',
          type: 'REFERENCES',
          name: 'Daftar Pustaka',
          order: 5,
          numbering: { type: 'arabic', position: 'bottom-center' },
          content: `<h1 style="text-align: center; font-size: 14pt; font-weight: bold;">DAFTAR PUSTAKA</h1>`
        },
        {
          id: 'p7',
          type: 'APPENDIX',
          name: 'Lampiran',
          order: 6,
          numbering: { type: 'arabic', position: 'bottom-center' },
          content: `<h1 style="text-align: center; font-size: 14pt; font-weight: bold;">LAMPIRAN</h1>
          <h2 style="text-align: center; font-size: 12pt; font-weight: bold; margin-top: 2cm;">DAFTAR RIWAYAT HIDUP</h2>`
        }
      ]
    });
    
    console.log('✅ Template created');
    
    // Create Assignment
    const assignment = await Assignment.create({
      title: 'Makalah Etika Profesi Polri',
      subject: 'Etika Kepolisian',
      description: 'Karya tulis ilmiah tentang etika profesi kepolisian dalam masyarakat modern',
      templateId: template.id,
      angkatanId: angkatan.id,
      createdBy: admin.id,
      deadline: new Date('2024-12-20T23:59:00'),
      timerDuration: 10800,
      totalWords: 4100,
      status: 'active',
      chapterSchedules: [
        {
          chapterId: 'bab1',
          chapterTitle: 'BAB I PENDAHULUAN',
          isOpen: true,
          openDate: '2024-11-15T08:00:00',
          closeDate: '2024-11-20T17:00:00'
        },
        {
          chapterId: 'bab2',
          chapterTitle: 'BAB II LANDASAN TEORI',
          isOpen: true,
          openDate: '2024-11-18T08:00:00',
          closeDate: '2024-11-25T17:00:00'
        },
        {
          chapterId: 'bab3',
          chapterTitle: 'BAB III PEMBAHASAN',
          isOpen: false,
          openDate: '2024-11-25T08:00:00',
          closeDate: '2024-12-05T17:00:00'
        },
        {
          chapterId: 'bab4',
          chapterTitle: 'BAB IV PENUTUP',
          isOpen: false,
          openDate: '2024-12-05T08:00:00',
          closeDate: '2024-12-15T17:00:00'
        }
      ]
    });
    
    console.log('✅ Assignment created');
    
    console.log('\n========================================');
    console.log('🎉 Database initialized successfully!');
    console.log('========================================\n');
    console.log('📋 Default Login Credentials:');
    console.log('----------------------------------------');
    console.log('Super Admin: superadmin@setukpa.ac.id / admin123');
    console.log('Admin:       admin@setukpa.ac.id / admin123');
    console.log('Pembimbing:  jane.smith@setukpa.ac.id / pembimbing123');
    console.log('Penguji:     john.doe@setukpa.ac.id / penguji123');
    console.log('Siswa:       budi.santoso@siswa.setukpa.ac.id / siswa123');
    console.log('----------------------------------------\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    process.exit(1);
  }
};

seedData();
