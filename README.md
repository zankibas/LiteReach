# LiteReach - Academic Digital Reference Services Gateway

**LiteReach** adalah platform web layanan referensi digital dan pendampingan riset ilmiah untuk perpustakaan perguruan tinggi, menghubungkan pemustaka (mahasiswa, dosen, peneliti) dengan tim pustakawan referensi secara fleksibel, cepat, dan terstandar.

---

## 🌟 Fitur Unggulan & Hasil Optimalisasi

1. **Penelusuran Literatur Berstandar Akademik**:
   - Pencarian cerdas mendukung **Boolean Operators** (`AND`, `OR`, `NOT`).
   - Pencarian metadata langsung melalui API publik Crossref, Europe PMC, PubMed E-utilities, dan DOAJ.
   - Mendukung topik multidisiplin, termasuk hukum, sosial, kesehatan, teknologi, dan perpustakaan.
   - Filter tahun dan sumber untuk hasil dari penyedia yang terintegrasi.
   - Tombol pencarian eksternal ke GARUDA, Google Scholar, ScienceDirect, Scopus, ProQuest, dan IEEE Xplore.
   - Hasil API adalah metadata publikasi; akses full-text mengikuti lisensi dan kebijakan masing-masing sumber.

2. **Konsultasi Referensi Interaktif (Tiga Moda Layanan)**:
   - **Obrolan Langsung (Chat)**: Dilengkapi respons cerdas pustakawan referensi, chip saran pertanyaan instan (*Quick Prompts*), dan indikator mengetik (*Typing Indicator*).
   - **Kamera & Mikrofon**: Meminta izin browser melalui `getUserMedia`, menampilkan pratinjau kamera lokal, dan mengaktifkan/menonaktifkan track mikrofon.
   - **Berbagi Layar**: Menggunakan `getDisplayMedia` untuk memilih tab, jendela, atau seluruh layar dan menampilkan pratinjau lokal.
   - **Ekspor Transkrip Diskusi**: Unduh seluruh riwayat obrolan konsultasi dalam format `.txt` sebagai catatan riset mahasiswa.

3. **Layanan Pengiriman Dokumen (Document Delivery Services / DDS)**:
   - Pengajuan permohonan artikel jurnal/bab buku terkunci (*paywall*).
   - Pernyataan kepatuhan hak cipta akademik (*Academic Copyright & Fair Use Statement*).
   - Pemantauan perkembangan tiket dengan filter status.
   - **Unduh Slip & Dokumen Resmi**: Menghasilkan lembar bukti pengiriman referensi berlisensi resmi konsorsium perpustakaan.
   - Fasilitas pembatalan pengajuan tiket yang masih berstatus menunggu.

4. **Panduan Riset & Literasi Informasi**:
   - **Kalkulator CRAAP Test Interaktif**: Uji kelayakan sumber ilmiah berdasarkan 5 pilar (*Currency, Relevance, Authority, Accuracy, Purpose*) dengan skor 0–100 dan badge rekomendasi instan.
   - Panduan terstruktur: akses database luar kampus (Remote EZProxy/SSO), metode PICO & sinonim, Boolean operators, evaluasi sumber informasi, dan FAQ.

5. **Meja Kerja Pustakawan (Librarian Desk)**:
   - Dashboard statistik *real-time*: antrean dokumen DDS, sesi konsultasi, dan aktivitas audit.
   - Modal proses tiket DDS modern dengan template rekomendasi lisensi siap pakai.
   - Penyelesaian jadwal konsultasi dengan sinkronisasi ke pemustaka.
   - Ekspor rekapitulasi layanan bulanan ke format spreadsheet `.csv`.

6. **Optimalisasi Sistem, Kinerja & Tampilan (XAMPP & Apache)**:
   - Konfigurasi Apache `.htaccess`: Kompresi Gzip (`mod_deflate`), *browser caching* (`mod_expires`), dan *security headers* (`X-Content-Type-Options`, `X-Frame-Options`).
   - Ikon vektor resolusi tinggi: `assets/icons/favicon.svg` dan `manifest.json` (PWA ready).
   - Dukungan **Mode Terang (Light)** dan **Mode Gelap (Dark)** dengan penyimpanan status otomatis.
   - Tata letak responsif penuh di perangkat seluler dengan *overlay drawer* dan tombol tutup cepat.
   - Sinkronisasi reaktif antar-tab (*Cross-Tab Synchronization*) melalui peramban Web Storage API.
   - Tombol *Reset ke Data Awal* dan *Ekspor Cadangan Data (.json)* pada modal pengaturan.

---

## 🔑 Kredensial Akun Simulasi / Demo

| Peran | NIM / Email | Kata Sandi | Halaman Utama |
|---|---|---|---|
| **Pemustaka (Mahasiswa)** | `245150200111042` | `demo123` | `dashboard.html` |
| **Pustakawan Zanki Nashuha** | `zanki.pustakawan@litereach.test` | `admin123` | `librarian-dashboard.html` |
| **Pustakawan Fidelya Malika** | `fidelya.pustakawan@litereach.test` | `admin123` | `librarian-dashboard.html` |

*Catatan: Anda juga dapat menggunakan tombol **"Demo Pemustaka"** atau **"Demo Pustakawan"** pada halaman masuk untuk simulasi 1-klik tanpa perlu mengetik manual.*

---

## 🚀 Cara Akses Melalui XAMPP

1. Pastikan modul **Apache** pada panel kontrol XAMPP dalam status **Running**.
2. Buka peramban (Chrome, Edge, Firefox, dll.).
3. Masuk ke alamat:
   ```
   http://localhost/LiteReach/
   ```


## Pembaruan prototype
- Identitas layanan difokuskan pada penelusuran literatur dan konsultasi referensi.
- Formulir identifikasi kebutuhan informasi wajib diisi sebelum ruang konsultasi ditampilkan.
- Search Strategy Builder menyusun query Boolean dari konsep dan sinonim.
- Research Workspace menyimpan artikel dan strategi pencarian di localStorage.
- Pencarian hasil langsung memakai API publik Crossref, Europe PMC, PubMed E-utilities, dan DOAJ. GARUDA, Google Scholar, ScienceDirect, Scopus, ProQuest, dan IEEE Xplore tersedia sebagai pencarian portal eksternal.
- Hasil yang ditampilkan adalah metadata sumber; abstrak atau DOI dapat tidak tersedia. Prototype tidak menjanjikan akses full-text untuk semua artikel.
- Kamera dan mikrofon dapat diaktifkan melalui izin browser; screen sharing dapat memilih layar/tab/jendela melalui browser. Pratinjau media berjalan lokal pada perangkat yang membuka halaman.
- **Batasan penting:** belum ada server signaling/WebRTC untuk mengirim video, audio, atau layar ke perangkat pustakawan lain. Jadi ini adalah capture/pratinjau perangkat lokal, bukan konferensi jarak jauh dua arah yang sudah tersambung.
- Tim pustakawan prototype: Zanki Nashuha dan Fidelya Malika.
- Tidak menyediakan panduan maupun generator sitasi.

## Akun demo
- Pemustaka: 245150200111042 / demo123
- Pustakawan Zanki: zanki.pustakawan@litereach.test / admin123
- Pustakawan Fidelya: fidelya.pustakawan@litereach.test / admin123

## Catatan penggunaan fitur pencarian dan media

- Pencarian API membutuhkan koneksi internet aktif. Jika salah satu penyedia API tidak merespons atau membatasi permintaan browser, LiteReach menandai penyedia tersebut sebagai tidak tersedia dan pengguna masih dapat membuka portal eksternalnya.
- Sumber yang hasil metadatanya ditarik langsung oleh prototype: Crossref, Europe PMC, PubMed, dan DOAJ. GARUDA serta portal komersial/berlangganan tetap dibuka melalui halaman pencarian resminya.
- Akses kamera/mikrofon dan screen capture memerlukan izin pengguna. Jalankan melalui `http://localhost/LiteReach/` atau HTTPS, bukan dengan membuka file HTML langsung.
- Kamera, mikrofon, dan screen sharing saat ini ditangkap serta dipratinjau di browser lokal. Untuk menyiarkan media tersebut ke pustakawan/peserta lain dibutuhkan backend signaling dan koneksi WebRTC, yang belum termasuk dalam prototype statis ini.
