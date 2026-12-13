# Sinkronisasi Google Sheets Otomatis 24 Jam & Identitas Logo Resmi — TPQ Al Amin

Penambahan mekanisme **pembaruan Google Sheets otomatis 24 jam satu arah** (dari website langsung ke Spreadsheet melalui *Google Apps Script*) agar pengurus tidak perlu lagi menekan tombol sinkronisasi manual berulang kali atau bingung menjaga kecocokan data, sekaligus pemasangan **logo resmi Ornamen Bintang Islami Emas di Hijau Tua** pada ikon tab peramban (*favicon*) serta kartu pratinjau tautan resmi saat dibagikan melalui WhatsApp dan media sosial.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Tiga keputusan berikut telah Anda konfirmasikan sebagai acuan utama perancangan:

- **Mode Pembaruan Spreadsheet**: **Otomatis 24 jam dengan Google Apps Script** — pendaftaran baru dari orang tua langsung tercatat ke Spreadsheet bahkan ketika Portal Pengurus sedang tertutup, dan perubahan data di Portal Pengurus langsung memperbarui Spreadsheet secara otomatis.
- **Arah Pembaruan Data**: **Satu arah dari website ke Spreadsheet** — database website menjadi sumber kebenaran utama (*single source of truth*), sehingga perubahan manual yang tidak disengaja di Spreadsheet tidak akan merusak atau menghapus data induk santri.
- **Desain Logo & Identitas Tautan**: **Ornamen Bintang Islami Emas di Hijau Tua** — menampilkan lambang *Rub el Hizb* (bintang segi delapan Islami) berwarna emas hangat (`#C59B43` / `#E3C178`) di atas latar hijau zamrud tua (`#0F3D2E`), selaras dengan karakter visual website TPQ Al Amin.

> [!NOTE]
> **Ketentuan Pengaturan Awal 1 Kali (Wajib Diketahui Pengurus)**
> Karena website berjalan di atas hosting statis tanpa server khusus berbayar, penghubung Google Apps Script memerlukan **1 kali pemasangan awal sekitar 2 menit** di file Google Sheets milik TPQ (membuka menu **Ekstensi > Apps Script**, menempelkan skrip siap pakai yang disediakan otomatis oleh Portal Pengurus, lalu menekan **Terapkan > Aplikasi Web** dan menempelkan tautan yang muncul ke Portal Pengurus). Setelah langkah 1 kali ini selesai, sinkronisasi berjalan otomatis 24 jam seterusnya.

---

### 1. Overview & Core Concept

- **Masalah yang Diselesaikan**:
  1. **Kebingungan Sinkronisasi Spreadsheet**: Saat ini pembaruan Google Sheets baru berjalan ketika pengurus masuk dan menekan tombol perbarui secara manual. Apabila ada calon santri mendaftar di malam hari, atau saat pengurus menerima/mengubah status santri di Portal Pengurus, Spreadsheet sering tertinggal sehingga berisiko membingungkan pengurus.
  2. **Tampilan Tautan Terlihat Seperti Tautan Tidak Resmi**: Tab peramban Chrome masih menampilkan ikon bola dunia abu-abu bawaan karena belum memiliki ikon tab (*favicon*) maupun gambar pratinjau tautan (*OpenGraph*), sehingga saat tautan dibagikan di WhatsApp tidak muncul logo resmi lembaga.
- **Konsep Solusi**:
  1. **Jalur Otomatis Satu Arah Berbasis Webhook Apps Script**: Website tetap menjadi pusat data resmi. Setiap pendaftaran baru dari formulir publik mengirim baris pendaftar baru secara langsung ke Spreadsheet 24 jam non-stop, sementara setiap aksi pengurus (verifikasi, terima menjadi santri aktif, edit data, atau hapus) otomatis menyelaraskan seluruh isi kedua tab Spreadsheet (`Pendaftaran Masuk` dan `Daftar Induk Santri`).
  2. **Paket Identitas Visual Resmi Lintas Platform**: Membuat lambang Bintang Islami Emas di Hijau Tua yang tajam di ukuran mungil tab peramban (`16x16` / `32x32` / vektor SVG), ikon layar utama ponsel (`apple-touch-icon` & manifes web), serta kartu pratinjau tautan lebar (`1200x630`) bertajuk **TPQ Al Amin — Yayasan Bustanul Ulum Al Mubarak Kramas**.

---

### 2. User Experience & Visual Design

#### A. Identitas Tab Peramban & Kartu Pratinjau Tautan WhatsApp
- **Ikon Tab Peramban (*Favicon*)**:
  - Menggunakan lambang **Bintang Islami Segi Delapan (*Rub el Hizb*)** berwarna emas gradasi hangat di atas bidang persegi bersudut lembut hijau zamrud tua (`#0F3D2E`) dengan garis bingkai tipis emas agar tetap jelas baik pada peramban bertema gelap (seperti tampilan tab Chrome saat ini) maupun tema terang.
  - Dilengkapi varian vektor presisi agar tidak pecah di layar beresolusi tinggi, serta ukuran PNG standar peramban dan ikon simpan ke layar utama ponsel Android/iPhone.
- **Kartu Pratinjau Tautan (*OpenGraph & Twitter Card*)**:
  - Ketika pengurus atau wali santri menempelkan tautan website di WhatsApp atau aplikasi chat lainnya, pratinjau tautan otomatis menampilkan kartu berbingkai hijau zamrud tua dengan ornamen Bintang Islami Emas, judul **TPQ Al Amin**, serta deskripsi resmi lembaga (menggantikan tautan polos yang sebelumnya tampak kurang meyakinkan).

#### B. Pengaturan Sinkronisasi Otomatis 24 Jam di Portal Pengurus (Ramah Awam)
- **Penataan Ulang Kartu Utama Google Sheets**:
  - **Indikator Status Langsung (*Real-Time*)**: Menampilkan badge status yang jelas dan menenangkan (*"Otomatis 24 Jam Aktif"* beserta waktu pembaruan terakhir dalam bahasa sehari-hari, tanpa istilah teknis rumit).
  - **Panduan 4 Langkah Tanpa Istilah Kode Rumit**:
    1. Klik tombol **Salin Kode Penghubung** (skrip sudah terisi otomatis dengan nama tab dan kunci pengaman unik milik TPQ Al Amin—pengurus tidak perlu mengetik atau mengubah satu huruf pun).
    2. Di Google Sheets TPQ, klik **Ekstensi → Apps Script**, hapus tulisan contoh, lalu tempel kode tersebut dan tekan Simpan.
    3. Klik **Terapkan → Deployment baru → Aplikasi web**, pilih akses *"Siapa saja"* lalu salin tautan yang diberikan Google.
    4. Tempel tautan ke kolom di Portal Pengurus dan klik **Simpan & Uji Koneksi Otomatis**.
  - **Saklar Pengendali & Uji Coba Aman**: Pengurus tetap dapat menyalakan/mematikan sinkronisasi otomatis kapan saja, memicu **Uji Kirim Penuh Sekarang**, dan tetap memiliki tombol cadangan **Unduh Excel (.csv)** maupun opsi **OAuth Google Sheets** yang sudah ada.
  - **Jalur Pendaftar Publik Tetap Mulus**: Orang tua yang mengirim formulir pendaftaran sama sekali tidak merasakan jeda tambahan maupun gangguan; jika pengiriman ke Spreadsheet sempat terkendala jaringan, bukti pendaftaran tetap berhasil tersimpan di database utama website.

---

### 3. Key Product Decisions & Trade-Offs

- **Menggunakan Google Apps Script Webhook Dibanding Server Berjadwal Eksternal**:
  - *Pilihan*: Memasang skrip ringan di dalam file Google Sheets itu sendiri sebagai penerima pembaruan otomatis (*Web App endpoint*) untuk mode 24 jam.
  - *Alasan*: Berjalan gratis tanpa membutuhkan server tambahan atau peningkatan paket berbayar, langsung menempel pada file Google Sheets milik TPQ, dan bekerja 24 jam penuh menerima pendaftaran publik sekalipun tidak ada pengurus yang sedang membuka laptop/portal.
  - *Alternatif yang Ditinggalkan*: Sinkronisasi berbasis cron server atau OAuth peramban saja — server cloud memerlukan paket berbayar, sedangkan OAuth peramban mati setiap kali pengurus menutup halaman atau token sesi habis dalam 1 jam.
- **Pemisahan Jalur Publik (`append_registration`) dan Jalur Pengurus (`sync_all` Bertoken)**:
  - *Pilihan*: Formulir pendaftaran publik hanya mengirim perintah tambah 1 baris pendaftar baru menggunakan tautan webhook tanpa pernah memegang token admin dan tanpa kemampuan menimpa atau menghapus baris lain; sementara sinkronisasi penuh kedua tab (`Pendaftaran Masuk` & `Daftar Induk Santri`) hanya dipicu dari Portal Pengurus yang terautentikasi menggunakan **kunci pengaman rahasia (*webhook token*)** yang hanya boleh dibaca oleh pengurus.
  - *Alasan*: Mencegah pihak luar memalsukan permintaan penimpaan atau penghapusan seluruh isi Spreadsheet meski formulir pendaftaran terbuka untuk umum.
  - *Alternatif yang Ditinggalkan*: Menyimpan kunci pengaman admin di konfigurasi publik — berisiko membocorkan token jika diperiksa lewat peramban.
- **Sinkronisasi Satu Arah (Website → Spreadsheet) sebagai Sumber Tunggal Kebenaran**:
  - *Pilihan*: Data di database website secara otomatis menyusun ulang tampilan kedua tab di Spreadsheet setiap kali terjadi perubahan di Portal Pengurus, ditambah pengisian baris seketika saat ada pendaftar baru dari halaman publik.
  - *Alasan*: Menghindari konflik data ganda (*split-brain*) bila ada dua pengurus atau pihak lain tidak sengaja menggeser atau menghapus sel di Spreadsheet. Data induk tetap rapi sesuai urutan pendaftaran dan nomor induk santri (`TPQ-YYYY-NNN`), sementara pengurus bebas memakai Spreadsheet untuk memantau, mencetak, atau mengolah laporan.
  - *Alternatif yang Ditinggalkan*: Sinkronisasi dua arah — rentan merusak validasi skema database, memicu bentrokan suntingan, dan berisiko menimpa status resmi santri bila ada kesalahan ketik di sel Spreadsheet.
- **Paket Ikon Multi-Format untuk Konsistensi Peramban & WhatsApp**:
  - *Pilihan*: Menyediakan kombinasi ikon vektor SVG, ikon PNG beresolusi standar dan tinggi, manifes aplikasi web, serta gambar pratinjau tautan OpenGraph dalam satu kesatuan identitas visual.
  - *Alasan*: Chrome desktop sangat optimal membaca ikon vektor/PNG `32x32`, perangkat seluler Apple membutuhkan `apple-touch-icon` khusus, dan WhatsApp memprioritaskan gambar `og:image` berdimensi lebar agar kartu tautan tampil utuh tidak terpotong.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                   Alur Sinkronisasi Otomatis 24 Jam (Satu Arah)             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [1. Orang Tua / Wali Daftar di Web]                                        │
│         │                                                                   │
│         ├──► Simpan resmi ke Database Pendaftaran (Wajib Berhasil)          │
│         └──► Kirim baris baru ('append_registration') ke Webhook Apps Script│
│                      (Non-blocking, hanya jika fitur otomatis aktif)        │
│                                                                             │
│  [2. Pengurus Ubah / Terima / Hapus Data di Portal Pengurus]                │
│         │                                                                   │
│         ├──► Simpan perubahan ke Database & Catat Riwayat                   │
│         └──► Jeda singkat (debounce) ──► Kirim sinkronisasi penuh           │
│              ('sync_all' + token rahasia pengurus) ke Webhook Apps Script   │
│                                                                             │
│  [3. Google Apps Script pada File Google Sheets TPQ]                        │
│         ├──► 'append_registration' → Tambah 1 baris di tab Pendaftaran Masuk│
│         └──► 'sync_all' (verifikasi token) → Rapikan & perbarui seluruh     │
│              baris tab 'Pendaftaran Masuk' & tab 'Daftar Induk Santri'      │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **Pemisahan Keamanan Konfigurasi di Database**:
  - Menambahkan dokumen pengaturan publik non-sensitif (hanya memuat status aktif sinkronisasi 24 jam, tautan penerima Apps Script untuk pendaftar baru, serta nama kedua tab tujuan) yang dapat dibaca publik saat mengirim formulir dan hanya boleh diubah oleh pengurus terverifikasi.
  - Memperluas dokumen pengaturan Google Sheets khusus pengurus dengan **kunci pengaman webhook (*webhook token*)**, status aktif sinkronisasi otomatis, waktu sinkronisasi otomatis terakhir, serta catatan error ringan bila tautan Apps Script bermasalah—tetap terkunci ketat hanya untuk pengurus terverifikasi beserta penegakan aturan keamanan database dan uji validasi aturan sebelum diterapkan.
- **Ketahanan Pengiriman Lintas-Asal (*CORS-Safe Dispatch*) & Anti-Duplikasi**:
  - Karena Google Apps Script Web App melakukan pengalihan *redirect* lintas domain pada permintaan peramban, pengiriman dari aplikasi web menggunakan muatan teks JSON polos tanpa *preflight header* rumit agar langsung diterima skrip dengan andal.
  - Skrip Apps Script memakai penguncian antrean (`LockService`) saat menulis sel agar dua pendaftaran yang masuk hampir bersamaan tidak saling menimpa, serta menghindari penulisan baris duplikat berdasarkan waktu masuk dan nomor WhatsApp wali atau ID dokumen, dan selalu mengembalikan format dua tab dengan tajuk kolom standar TPQ Al Amin.
  - Pada sesi Portal Pengurus, pemicu sinkronisasi penuh memakai penundaan singkat (*debounce*) serta penanda sidik data (*hash/signature*) agar hanya mengirim pembaruan ketika benar-benar terjadi perubahan data pada daftar pendaftar atau daftar santri, tidak memicu pengiriman berulang saat halaman baru dibuka tanpa perubahan.
- **Kelengkapan Identitas Tautan & Tab Peramban**:
  - Halaman utama menyertakan referensi ikon tab vektor & PNG, ikon perangkat seluler, warna tema bilah alamat `#0F3D2E`, manifes aplikasi web, serta meta pratinjau OpenGraph dan Twitter (`og:image`, `og:image:width`, `og:image:height`, `og:site_name`, dan `twitter:image`) yang langsung mengarah ke aset statis resmi agar langsung terbaca baik saat diakses di pratinjau maupun setelah di-deploy.
