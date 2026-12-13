# Pembaruan Besar Profil Lembaga LPQ Al Amin Kramas, 3 Formulir Google Form (TKQ/TPQ/TQA), & Akses Tambah Admin

Rencana ini merombak identitas website agar resmi beralih dari satu unit TPQ ke lembaga induk **Lembaga Pendidikan Al-Qur'an (LPQ) Al Amin Kramas** di bawah **Yayasan Bustanul Ulum Al Mubarak Kramas**, memperbarui seluruh konten Company Profile sesuai data brosur/kalender resmi, menyediakan **3 Google Form terpisah (TKQ, TPQ, TQA)** dengan pilihan **Daftar Santri Baru / Pendataan Santri Lama**, input lampiran gambar, dukungan pengubahan Role di Google Sheets, serta memunculkan kembali akses cepat **Tambah Admin / Pengurus** pada Beranda Portal Pengurus.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Seluruh keputusan utama berikut telah dikonfirmasi dan akan langsung diterapkan saat eksekusi:

- **Penempatan Fitur Tambah Admin**: Fitur manajemen akun Google pengurus tetap tersimpan rapi pada menu **Atur Web & Jadwal → Pengurus & Riwayat**, namun ditambahkan **kartu aksi cepat khusus "Tambah / Kelola Admin"** langsung di halaman **Beranda Portal Pengurus** (beserta jumlah admin aktif) agar pengurus langsung melihat dan membukanya dalam satu klik.
- **3 Google Form (TKQ, TPQ, TQA) + Input Gambar**: Sistem menyediakan generator otomatis 1-klik untuk **3 Google Form** (**TKQ Al Amin** 4–6 th, **TPQ Al Amin** 6–12 th, **TQA Al Amin** 12–17 th) yang masing-masing memuat **3 kolom lampiran gambar** (*Pas Foto 3×4*, *Foto/Scan Akta Kelahiran*, *Foto/Scan Kartu Keluarga*), disertai panduan ringkas di Portal Pengurus bila admin ingin mengaktifkan tipe pertanyaan **Upload File** langsung di Editor Google Form.
- **Role Otomatis & Pengubahan di Spreadsheet**: Pertanyaan pertama di setiap Google Form mewajibkan pilihan **Role / Jenis Pengisian** (`Daftar Santri Baru` atau `Pendataan Santri Lama`) sehingga kolom Role otomatis terisi di Spreadsheet respons, dilengkapi tombol salin **Skrip Dropdown Google Sheets** di Portal Pengurus agar admin mudah mengubah Role santri (misalnya ke *Santri Aktif*, *Alumni / Lulus*, atau *Tidak Aktif*).
- **Galeri Foto Brosur & Kalender Lembaga**: Dokumentasi foto pembina, dewan pengurus, dewan asatidz, peserta khotaman, grup rebana, dan paguyuban wali santri dari gambar kalender resmi ditampilkan sebagai galeri terkurasi di halaman Profil & Beranda.

---

## 1. Overview & Core Concept

- **What It Does**:
  - Mengubah seluruh identitas website publik dan portal admin ke **LPQ Al Amin Kramas** (menaungi 3 unit resmi Kemenag: **TKQ**, **TPQ**, dan **TQA**).
  - Menyajikan Company Profile lengkap berdasarkan materi kalender/brosur resmi: sejarah pendirian (2016–2023), akta notaris & SK Menkumham, visi & misi, 3 jenjang pendidikan (beserta nomor NSPQ & rentang usia), 6 program unggulan, 4 keunggulan Metode Yanbu'a, jadwal mengaji Senin–Jumat & ekstrakurikuler Sabtu, kegiatan harian/mingguan/tahunan, susunan dewan pengurus, dewan asatidz, paguyuban wali santri, fasilitas gedung 2 lantai & halaman luas, 6 Syarat Utama Ilmu, Kunci Ngaji KH M. Arwani Amin Kudus, serta 2 kontak pengurus resmi.
  - Menyediakan halaman Pendaftaran & Pendataan yang menampilkan 3 kartu unit (**TKQ**, **TPQ**, **TQA**) lengkap dengan status **Daftar Santri Baru** maupun **Pendataan Santri Lama**, daftar lampiran foto/dokumen, dan syarat PSB LPQ Al Amin.
  - Memudahkan pengurus melalui Portal Pengurus untuk membuat/mengatur ke-3 link Google Form, menyalin skrip Dropdown Role untuk Google Sheets, serta menambah/menghapus admin Google pengurus dari kartu Beranda maupun sub-tab Pengurus.
- **Target Audience / Persona**:
  - *Wali Santri & Masyarakat Umum*: Orang tua calon santri baru maupun wali santri lama di Kramas, Tembalang, Semarang yang memilih jenjang usia anak dan mengisi Google Form dengan mudah.
  - *Pengurus / Orang Awam Pengelola*: Pengurus LPQ yang mengelola kabar berita, jadwal mengaji, 3 link Google Form, rekap Spreadsheet, serta menambah akun Google pengurus lain.
- **Key Value**: Informasi lembaga tampil utuh dan resmi, pendataan santri baru & lama terpusat otomatis dalam Google Form dan Spreadsheet per jenjang tanpa kerumitan teknis, serta fitur Tambah Admin kembali mudah ditemukan.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. *Halaman Beranda*: Hero LPQ Al Amin Kramas (badge Yayasan Bustanul Ulum Al Mubarak Kramas, 3 unit TKQ/TPQ/TQA, tombol utama ke Pendaftaran/Pendataan & Jadwal) → strip info cepat (Lokasi, Jam 16.00–17.30 WIB, 3 Formulir Unit, 2 Kontak WA) → band gelap *3 Jenjang Unit & 6 Program Unggulan* → *Keunggulan Metode Yanbu'a & Fasilitas* → *Cuplikan Galeri Struktur & Kegiatan* → *Kabar Terbaru* → *Ajakan Daftar Santri Baru & Pendataan Santri Lama*.
  2. *Halaman Profil Lembaga*: Identitas & Legalitas Yayasan (Akta Notaris, SK Menkumham, 3 NSPQ) → Sejarah Lengkap 2016–2023 → Visi, Misi & 6 Syarat Ilmu (*Alala*) + Kunci Ngaji → Susunan Dewan Pengurus & Pengurus Paguyuban Wali Santri → Galeri Dokumentasi Brosur (klik kartu untuk melihat foto ukuran penuh pada modal).
  3. *Halaman Program & Jadwal*: 6 Program Unggulan, Jadwal Mengaji (Senin–Jumat 16.00–17.30 WIB + Sabtu Rebana + Bulanan), serta Kegiatan Harian, Mingguan/Bulanan, dan Tahunan.
  4. *Halaman Pendaftaran & Pendataan*: Penjelasan 2 mode pengisian (**Daftar Santri Baru** & **Pendataan Santri Lama**), 3 kartu jenjang **TKQ (4–6 th)**, **TPQ (6–12 th)**, dan **TQA (12–17 th)** dengan tombol langsung ke Google Form unit masing-masing (plus salin link), daftar input gambar (*Pas Foto 3×4, Akta, KK*), dan syarat administrasi.
  5. *Portal Pengurus (Admin)*:
     - **Beranda**: Status ke-3 Google Form (TKQ/TPQ/TQA) + **5 kartu aksi cepat** termasuk kartu khusus **Tambah & Kelola Admin Pengurus** dengan ringkasan jumlah admin terdaftar.
     - **Atur Web & Jadwal**: Sub-tab *PPDB & Kontak* (kelola 3 Google Form unit secara 1-klik atau tempel manual, panduan aktifkan Upload File di Form Editor, kotak salin Skrip Dropdown Role Google Sheets, 2 nomor WA pengurus), *Jadwal & Kegiatan*, *Profil & Struktur LPQ*, serta *Pengurus & Riwayat* (tambah/hapus email Google pengurus & lihat log perubahan).
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Hangat, tenang, terstruktur editorial khas lembaga pendidikan Islam.
  - *Color Palette*: Kanvas utama krem hangat `#FAF7F2`, permukaan kartu putih lembut & `#EFF4F0`, warna utama hijau zamrud `#0F3D2E` / `#14532D`, dan aksen emas kaligrafi `#C59B43` / `#E3C178`.
  - *Typography*: `Fraunces` untuk judul berwibawa, `Plus Jakarta Sans` untuk isi bacaan dan formulir, serta `JetBrains Mono` dengan `tabular-nums` untuk nomor NSPQ, jam mengaji, dan nomor WhatsApp.
  - *Component Styling & Zero-Pill Discipline*: Metadata (NSPQ, rentang usia, tanggal berita) disajikan sebagai teks bersih dengan pemisah `·` atau tipografi terstruktur, tanpa kapsul/pill dekoratif; gambar dokumentasi kalender memakai pembingkaian proporsi rapi (`object-top`) agar area foto orang tampil fokus dan dapat diperbesar saat diklik.

---

## 3. Key Product Decisions & Trade-Offs

- **Pembuatan 3 Form Terpisah per Jenjang Unit (TKQ, TPQ, TQA)**:
  - *Chosen Approach*: Menyediakan slot form terpisah untuk setiap unit beserta generator 1-klik per unit atau sekaligus di Portal Pengurus.
  - *Why*: Memisahkan respons dan Spreadsheet per jenjang usia membuat rekap data santri jauh lebih tertata bagi pengurus awam dan mencantumkan nomor NSPQ resmi tiap unit pada judul formulir.
  - *Alternatives Considered*: Satu form gabungan dengan pilihan dropdown unit — kurang rapi saat pengurus ingin melihat rekap absen/Spreadsheet khusus TKQ, TPQ, atau TQA.
- **Penanganan Input Gambar pada Google Forms API v1**:
  - *Chosen Approach*: Menambahkan 3 pertanyaan terstruktur (*Pas Foto 3×4*, *Foto/Scan Akta Kelahiran*, *Foto/Scan Kartu Keluarga*) pada setiap Google Form yang dibuat otomatis, disertai panduan singkat di Portal Pengurus untuk mengubah jenis jawaban menjadi **Upload file** di Editor Google Form bila ingin unggah langsung dari galeri HP.
  - *Why*: Google Forms REST API v1 secara resmi membatasi pembuatan pertanyaan `fileUploadQuestion` secara terprogram (harus diaktifkan melalui antarmuka Editor Form milik pemilik akun Drive). Pendekatan ini menjamin pembuatan form 100% berhasil tanpa galat API.
- **Role Otomatis & Skrip Dropdown Siap Salin di Google Sheets**:
  - *Chosen Approach*: Pertanyaan wajib paling atas pada Google Form (`Role / Jenis Pengisian`: *Daftar Santri Baru* vs *Pendataan Santri Lama*) otomatis menjadi kolom Role di Spreadsheet respons, ditambah widget salin skrip Google Apps Script di Portal Pengurus untuk memasang Dropdown validasi data (*Daftar Santri Baru*, *Pendataan Santri Lama*, *Santri Aktif*, *Alumni / Lulus*, *Tidak Aktif*).
  - *Why*: Tidak menambah kerumitan sinkronisasi dua arah di aplikasi maupun izin OAuth Drive/Sheets berlebih, namun memberi admin kontrol penuh mengubah Role langsung di Spreadsheet dengan satu kali klik dropdown.
- **Migrasi Halus Data Lama di Database**:
  - *Chosen Approach*: Apabila dokumen konfigurasi lama di database belum memiliki data multi-unit LPQ, aplikasi otomatis memetakan profil resmi **LPQ Al Amin Kramas** sebagai tampilan aktif sambil memindahkan link Google Form TPQ yang sudah pernah dibuat ke slot unit **TPQ**, hingga admin menyimpannya kembali.
  - *Why*: Perubahan tampilan Company Profile langsung tampak utuh tanpa menghapus link formulir TPQ yang mungkin sudah dibuat sebelumnya.

---

## 4. Technical Architecture & Data Strategy

```
┌───────────────────────────────────────────────────────────────────────────┐
│                          WEBSITE PUBLIK LPQ AL AMIN                       │
│  Beranda · Profil & Galeri Brosur · Program & Jadwal · Berita · Kontak    │
│                                                                           │
│  Halaman Pendaftaran & Pendataan                                          │
│   ├── Kartu Unit TKQ (4–6 th)  ──▶ Link Google Form TKQ (Baru / Lama)     │
│   ├── Kartu Unit TPQ (6–12 th) ──▶ Link Google Form TPQ (Baru / Lama)     │
│   └── Kartu Unit TQA (12–17 th)──▶ Link Google Form TQA (Baru / Lama)     │
└─────────────────────────────────────▲─────────────────────────────────────┘
                                      │ Live Read (onSnapshot)
┌─────────────────────────────────────┴─────────────────────────────────────┐
│                        CLOUD FIRESTORE & AUTH                             │
│  • site_config/public  (Profil LPQ, 3 Unit & Link Form, Struktur, Jadwal) │
│  • news/{id}           (Kabar & Pengumuman)                               │
│  • admins/{id}         (Daftar Email Google Pengurus Berizin)             │
│  • audit_logs/{id}     (Catatan Perubahan Pengurus)                       │
└─────────────────────────────────────▲─────────────────────────────────────┘
                                      │ Admin Write + Google Forms API v1
┌─────────────────────────────────────┴─────────────────────────────────────┐
│                          PORTAL PENGURUS (ADMIN)                          │
│  • Beranda         ──▶ Status 3 Form + Kartu Aksi Cepat "Tambah Admin"    │
│  • Kabar & Info    ──▶ Tambah / Edit / Publikasi Berita                   │
│  • Atur Web        ──▶ Generator 3 Google Form + Skrip Dropdown Role      │
│                        + Jadwal, Profil LPQ & Tambah/Hapus Email Pengurus │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │ OAuth (forms.body) + Dialog Konfirmasi
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                   GOOGLE FORMS & RESPONSE SPREADSHEET                     │
│  Pertanyaan #1 (Wajib): Role (Daftar Santri Baru / Pendataan Santri Lama) │
│  Bagian A–B: Data Santri, Ayah, Ibu, Wali & Kemampuan Mengaji             │
│  Bagian C  : Input Gambar (Pas Foto 3×4, Akta Kelahiran, Kartu Keluarga)  │
│  Bagian D  : Syarat PSB & Persetujuan ──▶ Tersimpan ke Spreadsheet Unit   │
└───────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - `SiteConfig` diperluas dengan daftar `units` (3 unit: `TKQ`, `TPQ`, `TQA` masing-masing menyimpan `nama`, `kepanjangan`, `nspq`, `rentang_usia`, `deskripsi`, `gform_url`, `gform_id`, `gform_edit_url`), informasi legalitas (`akte_notaris`, `sk_kemenkumham`), kontak kedua (`no_whatsapp_kedua`, `nama_kontak_utama`, `nama_kontak_kedua`), daftar `keunggulan`, `fasilitas`, `kegiatan_harian`, `kegiatan_mingguan_bulanan`, `kegiatan_tahunan`, serta struktur `dewan_pengurus` dan `paguyuban_wali`.
  - Seluruh aturan keamanan dan skema validasi database disinkronkan dan di-deploy agar dokumen konfigurasi baru dapat disimpan dan dibaca publik secara aman.
- **Interactive Component & State Mapping**:
  - Setiap pembuatan Google Form per unit melalui API mensyaratkan dialog konfirmasi eksplisit di UI sebelum mengirim mutasi ke `forms.googleapis.com/v1`.
  - Fitur **Tambah Admin** pada sub-tab *Pengurus & Riwayat* divalidasi (format email & panjang nama), menulis dokumen ke koleksi pengurus terotorisasi, dan langsung memperbarui jumlah admin pada kartu Beranda Portal Pengurus.
  - Galeri foto brosur pada halaman Profil memiliki modal pratinjau penuh agar pengunjung dapat membaca kolase foto dan keterangan struktur dengan nyaman.
