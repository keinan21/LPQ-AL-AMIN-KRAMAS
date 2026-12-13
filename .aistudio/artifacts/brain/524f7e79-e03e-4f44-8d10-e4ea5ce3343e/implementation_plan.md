# Website Informasi, Pendaftaran Santri Baru, dan Portal Pengurus TPQ Al Amin

Membangun platform digital terpadu untuk **TPQ Al Amin** (di bawah naungan **Yayasan Bustanul Ulum Al Mubarak Kramas, Semarang**) yang menggabungkan website informasi publik yang ramah bagi wali santri, formulir pendaftaran digital (PPDB) yang mematuhi prinsip perlindungan data pribadi, serta portal administrasi pengurus berbasis Firebase untuk verifikasi pendaftar, pengelolaan daftar induk santri, dan pembaruan konten jadwal secara mandiri.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Seluruh keputusan utama dari sesi tanya jawab telah dikunci ke dalam rancangan ini. Terdapat satu langkah aktivasi infrastruktur yang perlu Anda setujui nanti saat fase implementasi dimulai.

- **Cakupan Produk (Terkonfirmasi)**: Website publik 5 halaman utama, formulir pendaftaran digital terintegrasi, dan portal admin pengurus dalam satu aplikasi terpadu.
- **Basis Data & Autentikasi (Terkonfirmasi)**: Menggunakan **Firebase (Cloud Firestore + Firebase Authentication Google Sign-In)** agar data pendaftaran dan daftar induk santri tersimpan aman di cloud serta hanya dapat diakses oleh pengurus yang berwenang.
- **Konten Belum Terkonfirmasi (Terkonfirmasi)**: Mengisi konten awal menggunakan draf resmi dari dokumen spesifikasi (termasuk alamat Kramas, program Pra-Iqra hingga Tahsin/Tahfiz, dan pemberitahuan privasi) serta menyediakan **Editor Konten & Jadwal** di Portal Pengurus agar data bertanda `[Perlu Konfirmasi]` dapat diperbarui langsung kapan saja tanpa mengubah kode.
- **Identitas Visual (Terkonfirmasi)**: Mengusung konsep *Islamic Education – Clean, Warm, and Trustworthy* dengan palet **hijau tua**, **krem hangat**, **hijau lembut**, dan aksen **emas lembut**.
- **Persiapan Firebase saat Eksekusi (Menunggu Persetujuan Anda di Tahap Berikutnya)**: Setelah Anda menyetujui rencana ini, sistem akan menampilkan dialog aktivasi Firebase agar basis data Firestore dan login Google dapat diaktifkan ke proyek Anda.

---

## 1. Overview & Core Concept

- **What It Does**:
  - **Sisi Publik (Masyarakat & Wali Santri)**: Menyajikan profil lembaga dan yayasan, daftar program kelas mengaji, jadwal kegiatan dan pengajar terkini, alur serta formulir pendaftaran santri baru daring dengan persetujuan privasi eksplisit, serta informasi kontak WhatsApp resmi dan peta lokasi TPQ di Kramas, Tembalang, Semarang.
  - **Sisi Internal (Portal Pengurus)**: Menyediakan ruang kerja aman bagi pengurus untuk meninjau pendaftar masuk, memperbarui status seleksi (`Baru` → `Perlu Konfirmasi` → `Diverifikasi` → `Diterima` → `Aktif` / `Tidak Dilanjutkan`), menerbitkan nomor induk santri unik berformat `TPQ-TAHUN-NOMOR` (misalnya `TPQ-2026-001`), mengelola daftar induk santri, mengekspor cadangan data CSV, memantau log perubahan, serta menyunting profil, jadwal, dan kontak website secara langsung.
- **Target Audience / Persona**:
  - **Orang Tua / Wali Santri & Masyarakat Umum**: Mengakses informasi dari ponsel maupun desktop untuk mengenal TPQ Al Amin dan mendaftarkan anak tanpa formulir kertas.
  - **Pengurus Administrasi & Pengelola Website**: Mengelola data pendaftaran, memverifikasi kelayakan kelas membaca, menjaga keakuratan daftar induk santri, dan memperbarui jadwal/pengumuman tanpa keahlian pemrograman.
  - **Penanggung Jawab Yayasan (Pak Misbachul / Pengurus Utama)**: Memantau keberlanjutan administrasi lembaga dan mengatur hak akses pengurus yang berwenang.
- **Key Value**: Menghilangkan pencatatan ulang dari formulir kertas, mencegah data pribadi santri tersebar ke publik melalui isolasi koleksi Firestore yang ketat, dan memberikan kemandirian penuh bagi pengurus untuk memperbarui informasi lembaga pasca-pendampingan mahasiswa.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Alur Wali Santri (Eksplorasi hingga Pendaftaran)**:
   - Pengunjung mendarat di **Beranda** yang menampilkan identitas TPQ Al Amin, strip informasi operasional ringkas (lokasi Kramas, jam pelayanan, status pendaftaran), ringkasan yayasan, kartu program pembelajaran, dan ajakan pendaftaran.
   - Pengunjung menelusuri halaman **Tentang TPQ & Yayasan** atau **Program & Jadwal** untuk mencocokkan tingkat kemampuan awal anak (*Pra-Iqra*, *Iqra*, *Al-Qur'an*, *Tahsin*, *Tahfiz*) dan jam kelas yang tersedia.
   - Pada halaman **Pendaftaran Santri Baru**, wali santri membaca ringkasan alur 8 tahap dan **Pemberitahuan Privasi Formulir**, mengisi data calon santri & wali, mencentang persetujuan pemrosesan data (wajib) dan persetujuan publikasi foto (opsional terpisah), lalu mengirim formulir.
   - Sistem menyimpan pendaftaran secara aman, menampilkan tanda terima digital beserta ringkasan langkah verifikasi selanjutnya, serta menyediakan tombol konfirmasi cepat ke WhatsApp resmi TPQ bila diperlukan.
2. **Alur Pengurus (Login hingga Pengelolaan Data & Konten)**:
   - Pengurus membuka **Portal Pengurus** melalui tautan diskret di footer (*Portal Pengurus*) dan masuk menggunakan akun Google resmi yang terdaftar.
   - Di tab **Pendaftaran Masuk**, pengurus memfilter pendaftar berdasarkan status, memeriksa nomor WhatsApp wali, mengubah status, dan menekan aksi **Terima & Tetapkan ke Daftar Induk** untuk memindahkan data terverifikasi menjadi santri aktif ber-ID unik dalam satu operasi terpadu.
   - Di tab **Data Santri**, pengurus mencari santri berdasarkan nama/ID/kelas, memperbarui kelas saat ini atau status aktif/tidak aktif, menambah santri secara manual, atau mengunduh salinan CSV berkala untuk pencadangan.
   - Di tab **Konten & Jadwal Website**, pengurus memperbarui visi-misi, tahun berdiri, daftar program, jadwal harian beserta nama pengajar, jam pelayanan, serta nomor WhatsApp resmi yang langsung tercermin di halaman publik.
   - Di tab **Log Perubahan**, pengurus meninjau riwayat kronologis setiap perubahan status, pembuatan ID santri, dan pembaruan konten.

### Visual Identity & Theme

- **Aesthetic Direction**: *Islamic Education – Clean, Warm, and Trustworthy*. Menggabungkan ketenangan tipografi editorial kelembagaan untuk halaman publik dengan tata letak ruang kerja yang bersih, terstruktur, dan padat informasi untuk portal pengurus.
- **Color Palette & Mood (Proporsi 60-30-10)**:
  - *Dominant Canvas (60%)*: Latar krem hangat alabaster (`#FAF7F2`) dan putih bersih (`#FFFFFF`) agar nyaman dibaca di layar ponsel maupun desktop.
  - *Structural Surfaces (30%)*: Permukaan sekunder hijau lembut pucat (`#EFF4F0`), garis pemisah tipis (`#E2DFD7`), teks utama abu-abu arang gelap (`#1F2924`), dan teks sekunder zaitun lembut (`#5A665E`).
  - *High-Intent Accents (10%)*: Hijau tua kelembagaan (`#14532D` / `#166534`) untuk tombol utama, tautan aktif, dan penekanan identitas TPQ; dipadukan aksen emas lembut (`#B48A3E`) secara hemat untuk garis pemisah editorial dan penanda penting. Status administratif di portal pengurus selalu memadukan warna semantik dengan label teks dan ikon eksplisit.
- **Typography & Hierarchy**:
  - *Display & Headings*: **Fraunces** (serif humanis yang hangat dan berwibawa untuk judul utama, judul bagian, serta wordmark).
  - *Body & UI*: **Plus Jakarta Sans** (sans-serif modern dengan keterbacaan tinggi pada teks bahasa Indonesia panjang dan kontrol antarmuka).
  - *Data & Tabular*: **JetBrains Mono** / `tabular-nums` khusus untuk ID santri (`TPQ-2026-001`), nomor WhatsApp, jam jadwal, dan stempel waktu di tabel admin.
- **Component Styling & Layout**:
  - Navigasi atas publik mengikuti kontrak 3 zona yang ringkas: `[Wordmark: TPQ Al Amin]` — `[Tautan: Beranda, Tentang, Program & Jadwal, Pendaftaran, Kontak]` — `[Aksi Utama: Daftar Santri Baru]`.
  - Pemisahan konten mengandalkan ruang putih lega, garis pembatas 1px halus, dan elevasi tunggal (tanpa kartu bersarang, tanpa garis aksen kiri tebal, dan tanpa lencana kapsul/pill statis pada metadata).
  - Portal pengurus menggunakan tata letak bilah sisi kiri (*sidebar*) dengan tajuk konteks dan kontrol filter tersegmentasi yang responsif pada layar ponsel maupun desktop.
- **Interactive Feedback & Motion**:
  - Transisi halaman dan interaksi tombol berlangsung cepat ($\le 200\text{ms}$) menggunakan properti komposit (`opacity`, `transform`), dengan dukungan penuh untuk preferensi pengurangan gerak (*reduced motion*).
  - Setiap pengambilan data di portal admin memiliki status pemuatan (*skeleton*), status kosong informatif, konfirmasi aksi sensitif, serta notifikasi hasil operasi yang jelas.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Aplikasi Web Terpadu Berbasis Firebase vs. Google Sites + Google Forms + Sheets Terpisah**
  - *Chosen Approach*: Membangun website publik, formulir pendaftaran, dan portal administrasi dalam satu aplikasi React yang terhubung ke Cloud Firestore dan Firebase Auth.
  - *Why*: Memberikan pengalaman pengguna yang konsisten di ponsel, validasi data real-time (seperti menjaga nomor WhatsApp tetap sebagai teks dan mencegah pengiriman tanpa persetujuan privasi), pembuatan ID santri otomatis (`TPQ-TAHUN-NOMOR`), serta pembatasan akses data pribadi yang jauh lebih terstruktur dibandingkan pengelolaan tautan spreadsheet terpisah.
  - *Alternatives Considered*: Menggunakan tautan keluar ke Google Forms eksternal. Ditolak karena memutus alur pengguna, tidak mendukung validasi terpadu dengan daftar program dinamis, dan kurang terintegrasi dengan alur verifikasi pengurus.

- **Decision 2: Isolasi Ketat Data Pribadi (Split Collection Strategy)**
  - *Chosen Approach*: Memisahkan data konfigurasi publik (`/site_config/public`) dari seluruh koleksi berisi data pribadi santri/wali (`/registrations` dan `/students`).
  - *Why*: Memenuhi prinsip utama dokumen spesifikasi dan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi: halaman publik hanya boleh membaca informasi lembaga dan jadwal, pendaftaran baru hanya bersifat *write-only* dari sisi publik (pengunjung tidak dapat melihat daftar pendaftar lain), dan seluruh pembacaan/pengelolaan biodata hanya terbuka bagi akun pengurus terverifikasi.
  - *Alternatives Considered*: Menggabungkan pengumuman dan data statistik santri dalam satu koleksi publik. Ditolak karena berisiko membocorkan data pribadi jika aturan query keliru.

- **Decision 3: Peta Lokasi Menggunakan Google Maps Embed & Tautan Langsung**
  - *Chosen Approach*: Menyematkan peta lokasi resmi (`Jl. Mulawarman Utara II No. 36, Kramas, Tembalang, Semarang`) melalui bingkai Google Maps Embed standar beserta tombol buka di aplikasi Google Maps dan salin alamat.
  - *Why*: Sesuai langsung dengan spesifikasi dokumen (Bagian 2.7 & 3.1), ringan dimuat di ponsel wali santri, dan tidak membebani kuota kunci API peta berbayar untuk halaman informasi statis.
  - *Alternatives Considered*: Memuat Google Maps JavaScript SDK penuh dengan marker kustom. Ditolak karena berlebihan untuk satu titik lokasi tetap dan menambah kompleksitas kuota API.

- **Decision 4: Editor Konten & Jadwal Langsung di Portal Pengurus**
  - *Chosen Approach*: Menyimpan profil (visi-misi, sejarah, tahun berdiri), daftar program, tabel jadwal & pengajar, serta kontak WhatsApp/jam pelayanan di Firestore `/site_config/public` dengan nilai awal dari draf spesifikasi, lalu menyediakan formulir penyuntingan di Portal Pengurus.
  - *Why*: Mengatasi seluruh item `[Perlu Konfirmasi]` pada dokumen spesifikasi secara praktis agar pengurus dapat langsung melakukan penyesuaian pasca-serah terima tanpa bergantung pada pengembang.
  - *Alternatives Considered*: Menulis konten sebagai teks statis di kode sumber. Ditolak karena menyulitkan pembaruan rutin oleh pengurus TPQ.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       APLIKASI WEB TPQ AL AMIN                          │
├───────────────────────────────────┬─────────────────────────────────────┤
│         WEBSITE PUBLIK            │      PORTAL ADMIN PENGURUS          │
│                                   │   (Dilindungi Google Sign-In +      │
│  ┌─────────────────────────────┐  │    Verifikasi Koleksi /admins)      │
│  │ Beranda & Navigasi 3-Zona   │  │                                     │
│  ├─────────────────────────────┤  │  ┌───────────────────────────────┐  │
│  │ Tentang TPQ & Yayasan       │  │  │ Tab 1: Pendaftaran Masuk      │  │
│  ├─────────────────────────────┤  │  │  • Filter status & pencarian  │  │
│  │ Program & Jadwal Mengaji    │  │  │  • Verifikasi & Promosi ID    │  │
│  ├─────────────────────────────┤  │  ├───────────────────────────────┤  │
│  │ Formulir Pendaftaran (PPDB) │  │  │ Tab 2: Daftar Induk Santri    │  │
│  │  • Validasi & Privasi Wajib │  │  │  • CRUD biodata & kelas       │  │
│  ├─────────────────────────────┤  │  │  • Ekspor cadangan CSV        │  │
│  │ Kontak & Lokasi (Maps Embed)│  │  ├───────────────────────────────┤  │
│  └──────────────┬──────────────┘  │  │ Tab 3: Editor Konten & Jadwal │  │
│                 │                 │  │  • Profil, program, jadwal,   │  │
│                 │                 │  │    WhatsApp, & kelola admin   │  │
│                 │                 │  ├───────────────────────────────┤  │
│                 │                 │  │ Tab 4: Log Perubahan          │  │
│                 │                 │  │  • Riwayat audit kronologis   │  │
└─────────────────┼─────────────────┴──┴───────────────┬──────────────────┘
                  │                                    │
                  ▼                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   CLOUD FIRESTORE & FIREBASE AUTH                       │
│                                                                         │
│  • /site_config/public   ──► Publik: Baca    | Admin: Baca & Tulis      │
│  • /registrations/{id}   ──► Publik: Buat*   | Admin: Baca, Ubah, Hapus │
│  • /students/{id}        ──► Publik: Ditolak | Admin: Baca, Tulis       │
│  • /audit_logs/{id}      ──► Publik: Ditolak | Admin: Baca, Tambah      │
│  • /admins/{uid}         ──► Publik: Ditolak | Admin: Baca, Kelola      │
│                                                                         │
│  *Publik hanya boleh membuat dokumen pendaftaran baru dengan validasi   │
│   skema ketat, stempel waktu server, dan persetujuan data wajib = true. │
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

1. **Konfigurasi Website (`/site_config/public`)**:
   - Menyimpan profil lembaga (nama TPQ, nama yayasan, alamat, tahun berdiri, sejarah singkat, visi, misi, daftar nilai lembaga), jam pelayanan, nomor WhatsApp resmi, tautan peta, status buka/tutup pendaftaran, daftar program (Pra-Iqra, Iqra, Al-Qur'an, Tahsin, Tahfiz), dan daftar jadwal mingguan (hari, waktu, kelas/program, pengajar).
   - Aplikasi menyediakan nilai awal (*default fallback*) dari draf dokumen agar tampilan publik langsung lengkap sebelum atau sesudah penyuntingan pertama oleh pengurus.
2. **Pendaftaran Masuk (`/registrations/{regId}`)**:
   - Merepresentasikan 15 field formulir spesifikasi + status seleksi: `timestamp` (waktu server), `nama_santri`, `nama_panggilan`, `tanggal_lahir`, `jenis_kelamin`, `alamat`, `nama_wali`, `hubungan_wali`, `no_wa_wali` (teks), `email_wali`, `kemampuan_awal`, `program_diminati`, `preferensi_jadwal`, `persetujuan_data` (wajib `true`), `persetujuan_foto` (opsional boolean), `status` (`Baru`, `Perlu Konfirmasi`, `Diverifikasi`, `Diterima`, `Aktif`, `Tidak Dilanjutkan`), `catatan_admin`, dan `id_santri_terkait` (jika sudah dipromosikan ke Daftar Induk).
   - Tanpa pengumpulan NIK, KTP, atau KK sesuai batasan privasi dokumen.
3. **Daftar Induk Santri (`/students/{studentId}`)**:
   - Menyimpan data santri terverifikasi sesuai kolom Bagian 4.3: `id_santri` (format `TPQ-TAHUN-NOMOR` unik & permanen), `tanggal_daftar`, `nama_santri`, `nama_panggilan`, `tanggal_lahir`, `jenis_kelamin`, `alamat`, `nama_wali`, `hubungan_wali`, `no_wa_wali`, `email_wali`, `kemampuan_awal`, `kelas_saat_ini`, `program`, `status_santri` (`Aktif` / `Tidak Aktif`), `tanggal_mulai`, `persetujuan_data`, `waktu_persetujuan`, `persetujuan_foto`, dan `catatan_admin`.
4. **Log Perubahan (`/audit_logs/{logId}`)**:
   - Menyimpan jejak audit tidak dapat diubah (*append-only*): `tanggal` (waktu server), `target_id` (ID santri / pendaftaran / `site_config`), `jenis_perubahan`, `ringkasan`, dan `nama_petugas` / `uid_petugas`.
5. **Pengurus Berwenang (`/admins/{uid}`)**:
   - Menyimpan daftar akun pengurus (`uid`, `email`, `nama`, `peran`: `Penanggung Jawab` | `Admin Administrasi` | `Pengelola Konten`, `ditambahkan_pada`). Keamanan aturan Firestore akan memverifikasi keberadaan dokumen di `/admins/{uid}` atau email admin utama terverifikasi (`email_verified == true`) untuk akses awal sebelum pengurus lain ditambahkan.

### Interactive Component & State Mapping

- **Formulir Pendaftaran Publik**:
  - Memvalidasi setiap kolom di sisi klien (nama santri bukan angka, nomor WhatsApp berawalan `08`/`+62` disimpan sebagai string, email valid bila diisi, kotak centang `persetujuan_data` wajib dicentang) yang disinkronkan persis dengan aturan panjang maksimum dan pola pada `firestore.rules`.
  - Saat dikirim, memicu penulisan `addDoc` ke `/registrations` dengan `serverTimestamp()`, menampilkan indikator pemuatan pada tombol kirim, lalu berpindah ke tampilan bukti pendaftaran berhasil (beserta opsi cetak/salin ringkasan atau kirim konfirmasi WhatsApp ke pengurus).
- **Alur Promosi Pendaftar ke Daftar Induk (Atomic Batch)**:
  - Ketika pengurus menekan tombol **Terima & Buat ID Santri** pada pendaftar yang valid, aplikasi menghitung nomor urut berikutnya untuk tahun berjalan (misalnya `TPQ-2026-001`), lalu menjalankan `writeBatch` atomik yang sekaligus: (1) membuat dokumen baru di `/students`, (2) memperbarui status pendaftar di `/registrations` menjadi `Diterima` / `Aktif` beserta referensi `id_santri_terkait`, dan (3) menambahkan entri baru di `/audit_logs`.
- **Editor Konten & Pengelolaan Cadangan**:
  - Editor konten menyediakan kontrol tambah/ubah/hapus baris program dan jadwal, pratinjau langsung sebelum menyimpan, dan tombol **Simpan & Terbitkan** yang memperbarui `/site_config/public` sekaligus mencatat entri di `/audit_logs`.
  - Fitur **Ekspor CSV** pada Pendaftaran Masuk dan Daftar Induk Santri memformat nomor telepon dan ID santri dengan tanda kutip teks yang aman agar angka `0` di depan nomor WhatsApp tidak hilang saat dibuka di Excel/Google Sheets.
- **Keamanan & Penanganan Kesalahan Firebase**:
  - Pengambilan koneksi awal (`testConnection`) dijalankan saat aplikasi dimuat untuk mendeteksi masalah konfigurasi atau luring lebih awal.
  - Seluruh operasi baca/tulis Firestore dibungkus dalam penangan kesalahan terstruktur (`handleFirestoreError`) dan `ErrorBoundary` agar kegagalan izin atau jaringan tertangkap jelas tanpa merusak antarmuka.
  - Aturan keamanan `firestore.rules` dirancang mengikuti *Eight Pillars of Hardened Rules*, diaudit dengan ESLint security rules, dan di-deploy langsung menggunakan alat Firebase terintegrasi.
