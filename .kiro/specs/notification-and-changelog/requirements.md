# Requirements Document

## Introduction

Fitur ini mencakup tiga area yang saling terkait dalam ekosistem FinAgenda:

1. **Halaman Notifikasi Website** — Menambahkan halaman notifikasi lengkap di website Next.js (keuangan-web) yang setara dengan fitur notifikasi yang sudah ada di Flutter mobile app. Website sudah memiliki Bell icon di Header dengan dropdown mini, namun belum ada halaman penuh khusus notifikasi.

2. **Versi Bump Flutter App** — Menaikkan versi Flutter app dari 1.0.0+1 ke versi baru yang mencerminkan penambahan fitur secara semantik.

3. **Halaman Changelog Website** — Menampilkan riwayat update app FinAgenda di website, termasuk informasi versi baru Flutter app, sehingga pengguna website dapat mengetahui perubahan terbaru di platform mobile.

Ketiga area ini bersifat lintas-platform (cross-platform parity) karena FinAgenda beroperasi di Flutter (Android) dan website (Next.js), dengan backend Golang API yang sudah menyediakan endpoint notifikasi.

---

## Glossary

- **Notification_Page**: Halaman penuh di website Next.js (`/notifications`) yang menampilkan seluruh daftar notifikasi pengguna.
- **Notification_Header**: Komponen Bell icon di Header yang menampilkan badge dan dropdown mini notifikasi — sudah ada di `components/layout/Header.tsx`.
- **Notification**: Entitas data notifikasi dengan field: `id`, `user_id`, `title`, `message`, `type`, `is_read`, `created_at` — didefinisikan di `lib/types.ts`.
- **Notification_Type**: Kategori notifikasi yang menentukan ikon yang ditampilkan. Nilai valid: `savings`, `agenda`, `transaction`, `default`.
- **Unread_Badge**: Indikator angka di Bell icon yang menunjukkan jumlah notifikasi belum dibaca.
- **Changelog_Page**: Halaman di website Next.js (`/changelog`) yang menampilkan riwayat versi dan update FinAgenda.
- **Changelog_Entry**: Satu entri riwayat yang terdiri dari nomor versi, tanggal rilis, deskripsi singkat, dan daftar perubahan.
- **Flutter_App**: Aplikasi mobile FinAgenda berbasis Flutter di `finance_agenda_app`, versi saat ini `1.0.0+1`.
- **pubspec_yaml**: File konfigurasi Flutter `pubspec.yaml` yang menyimpan versi app di field `version`.
- **API_Client**: Instance `apiClient` dari `lib/api` yang digunakan untuk memanggil endpoint backend Golang.
- **Dashboard_Layout**: Layout wrapper di `app/(dashboard)/layout.tsx` yang membungkus semua halaman di area dashboard, termasuk Notification_Page.

---

## Requirements

### Requirement 1: Halaman Notifikasi Penuh di Website

**User Story:** Sebagai pengguna FinAgenda di website, saya ingin memiliki halaman notifikasi penuh (`/notifications`) agar saya dapat melihat seluruh riwayat notifikasi, menandai notifikasi sebagai dibaca, dan mendapatkan tampilan yang lebih baik dari dropdown mini di Header.

#### Acceptance Criteria

1. THE Notification_Page SHALL menampilkan seluruh notifikasi milik pengguna yang sedang login, diurutkan dari yang terbaru ke yang terlama berdasarkan `created_at`.

2. WHEN pengguna membuka Notification_Page, THE API_Client SHALL memanggil endpoint `GET /notifications` untuk mengambil data notifikasi terbaru.

3. WHILE Notification_Page memuat data dari API, THE Notification_Page SHALL menampilkan skeleton loading state untuk menghindari layout shift.

4. IF daftar notifikasi kosong, THEN THE Notification_Page SHALL menampilkan empty state dengan ikon dan teks "Belum ada notifikasi" dalam Bahasa Indonesia.

5. WHEN pengguna mengklik satu notifikasi yang belum dibaca (`is_read: false`), THE Notification_Page SHALL secara optimistic memperbarui tampilan notifikasi tersebut ke status dibaca tanpa full reload.

6. WHEN pengguna mengklik satu notifikasi yang belum dibaca, THE API_Client SHALL memanggil endpoint `PUT /notifications/{id}/read`; IF panggilan gagal, THEN THE Notification_Page SHALL mengembalikan notifikasi ke status belum dibaca (rollback optimistic update).

7. THE Notification_Page SHALL membedakan notifikasi belum dibaca (`is_read: false`) dengan yang sudah dibaca (`is_read: true`) melalui perbedaan visual: latar belakang terang (highlight) dan indikator titik biru untuk notifikasi belum dibaca.

8. WHILE terdapat minimal 1 notifikasi belum dibaca, THE Notification_Page SHALL menampilkan tombol "Tandai Semua Dibaca" di area header halaman.

9. WHEN pengguna menekan tombol "Tandai Semua Dibaca", THE API_Client SHALL memanggil endpoint `PUT /notifications/read-all`.

10. WHEN endpoint `PUT /notifications/read-all` mengembalikan respons sukses, THE Notification_Page SHALL memperbarui seluruh notifikasi menjadi status dibaca.

11. IF panggilan `PUT /notifications/read-all` gagal, THEN THE Notification_Page SHALL menampilkan pesan error dan mempertahankan status baca notifikasi seperti sebelum tombol ditekan (tidak ada perubahan state).

12. THE Notification_Page SHALL menampilkan ikon yang berbeda untuk setiap Notification_Type: ikon tabungan untuk `savings`, ikon kalender untuk `agenda`, ikon struk untuk `transaction`, dan ikon lonceng untuk `default`.

13. THE Notification_Page SHALL menampilkan `title`, `message`, dan `created_at` yang diformat dengan pola `DD MMMM YYYY, HH.mm WIB` untuk setiap notifikasi.

14. WHEN pengguna menekan tombol refresh, THE Notification_Page SHALL mengambil ulang data notifikasi dari API.

15. IF panggilan API ke endpoint `GET /notifications` gagal, THEN THE Notification_Page SHALL menampilkan pesan bahwa data tidak dapat dimuat beserta tombol untuk mencoba ulang.

---

### Requirement 2: Integrasi Notification_Header dengan Notification_Page

**User Story:** Sebagai pengguna FinAgenda di website, saya ingin Bell icon di Header dapat mengarahkan saya ke halaman notifikasi penuh agar saya tidak terbatas pada dropdown mini yang hanya menampilkan sebagian notifikasi.

#### Acceptance Criteria

1. WHEN pengguna mengklik tombol Bell icon di Notification_Header, THE Notification_Header SHALL menampilkan dropdown mini dengan maksimal 5 notifikasi terbaru.

2. THE Notification_Header dropdown SHALL menampilkan tautan "Lihat semua notifikasi" di bagian bawah dropdown, terlepas dari jumlah notifikasi yang ada (termasuk saat notifikasi kosong).

3. WHEN pengguna mengklik tautan "Lihat semua notifikasi", THE Notification_Header SHALL menutup dropdown.

4. WHEN pengguna mengklik tautan "Lihat semua notifikasi", THE Dashboard_Layout SHALL menavigasi pengguna ke Notification_Page (`/notifications`).

5. WHEN Notification_Page memperbarui status baca notifikasi, THE Notification_Header SHALL memperbarui Unread_Badge (menampilkan angka jumlah notifikasi belum dibaca terbaru) dalam waktu ≤ 2 detik tanpa memerlukan full page reload.

6. THE Notification_Header SHALL membatasi jumlah notifikasi yang ditampilkan di dropdown menjadi maksimal 5 item terbaru, terlepas dari jumlah total notifikasi yang ada.

---

### Requirement 3: Navigasi Sidebar ke Notification_Page

**User Story:** Sebagai pengguna FinAgenda di website, saya ingin memiliki akses langsung ke halaman notifikasi dari sidebar navigasi agar saya dapat menemukan halaman tersebut dengan mudah.

#### Acceptance Criteria

1. THE Sidebar SHALL menampilkan menu item "Notifikasi" dengan ikon lonceng (`Bell`) yang mengarahkan ke `/notifications`.

2. WHEN terdapat notifikasi belum dibaca (count ≥ 1), THE Sidebar SHALL menampilkan Unread_Badge berisi angka jumlah notifikasi belum dibaca di sebelah menu item "Notifikasi".

3. IF jumlah notifikasi belum dibaca adalah 0, THEN THE Sidebar SHALL tidak menampilkan Unread_Badge pada menu item "Notifikasi".

4. WHEN jumlah notifikasi belum dibaca melebihi 99, THE Sidebar SHALL menampilkan "99+" sebagai teks Unread_Badge.

5. WHEN pengguna berada di Notification_Page, THE Sidebar SHALL menandai menu item "Notifikasi" sebagai aktif dengan gaya visual: latar belakang solid berwarna indigo-600 dan teks/ikon berwarna putih, konsisten dengan menu aktif lainnya di Sidebar.

6. WHILE Sidebar dalam keadaan collapsed, THE Sidebar SHALL tetap menampilkan Unread_Badge di atas ikon lonceng menu "Notifikasi".

---

### Requirement 4: Versi Bump Flutter App

**User Story:** Sebagai developer FinAgenda, saya ingin menaikkan versi Flutter app dari `1.0.0+1` ke versi yang lebih baru agar versi mencerminkan penambahan fitur secara semantik dan dapat direferensikan di Changelog_Page.

#### Acceptance Criteria

1. THE pubspec_yaml SHALL memperbarui field `version` dari `1.0.0+1` menjadi `1.1.0+2`.

2. THE pubspec_yaml version field SHALL mengikuti format `MAJOR.MINOR.PATCH+BUILD_NUMBER` di mana MAJOR, MINOR, dan PATCH adalah bilangan bulat non-negatif dan BUILD_NUMBER adalah bilangan bulat positif.

3. WHEN versi app diperbarui, THE pubspec_yaml build number SHALL dinaikkan sebesar tepat 1 dari nilai sebelumnya (dari `1` menjadi `2`).

4. THE Changelog_Page SHALL menampilkan string versi yang bersumber dari nilai terbaru pubspec_yaml (`1.1.0`); versi tidak boleh di-hardcode terpisah dari sumber tunggal ini.

---

### Requirement 5: Halaman Changelog di Website

**User Story:** Sebagai pengguna FinAgenda di website, saya ingin melihat riwayat update app di halaman Changelog agar saya mengetahui fitur apa saja yang telah ditambahkan di setiap versi, termasuk versi terbaru Flutter app.

#### Acceptance Criteria

1. THE Changelog_Page SHALL dapat diakses melalui URL `/changelog` di dalam area dashboard (dilindungi autentikasi).

2. THE Changelog_Page SHALL menampilkan daftar Changelog_Entry yang diurutkan dari versi terbaru ke versi terlama.

3. THE Changelog_Entry untuk versi `1.1.0` SHALL mencantumkan: nomor versi, platform (Android/iOS), tanggal rilis, judul update, dan daftar perubahan dalam format bullet points.

4. THE Changelog_Entry SHALL membedakan tipe perubahan menggunakan label berwarna: "✨ Fitur Baru" (emerald), "🐛 Perbaikan Bug" (amber), "⚡ Peningkatan" (indigo), dan "🔒 Keamanan" (rose).

5. THE Changelog_Page SHALL menampilkan badge dengan teks tepat "Terbaru" pada Changelog_Entry pertama (paling atas) sesuai urutan di kriteria 2.

6. WHEN pengguna mengklik tombol "Download App Mobile" di Sidebar, THE Sidebar SHALL mengunduh file APK dari URL `/app-release.apk`.

7. THE Changelog_Page SHALL menampilkan link download APK dengan nomor versi yang identik dengan nomor versi Changelog_Entry pertama (paling atas) sesuai urutan di kriteria 2.

8. THE Sidebar SHALL menampilkan menu item "Changelog" dengan ikon `History` atau `ListChecks` dari library ikon yang sudah digunakan, yang mengarahkan ke `/changelog`.

9. IF Changelog_Page diakses tanpa autentikasi, THEN THE Dashboard_Layout SHALL mengarahkan pengguna ke halaman login (`/login`) sesuai mekanisme autentikasi yang sudah ada.

---

### Requirement 6: Konten Changelog Versi 1.1.0

**User Story:** Sebagai pengguna FinAgenda, saya ingin melihat detail perubahan pada versi 1.1.0 agar saya mengetahui fitur notifikasi yang baru ditambahkan ke app.

#### Acceptance Criteria

1. THE Changelog_Page SHALL menampilkan Changelog_Entry untuk versi `1.1.0` dengan tanggal rilis `29 November 2026` dan judul "Halaman Notifikasi & Peningkatan Platform".

2. THE Changelog_Entry versi `1.1.0` SHALL mencantumkan perubahan fitur baru meliputi: Halaman Notifikasi penuh di website, Badge notifikasi di Sidebar website, dan Badge notifikasi (Unread_Badge) yang dapat diklik dan mengarahkan pengguna ke Notification_Page.

3. THE Changelog_Entry versi `1.1.0` SHALL mencantumkan platform yang diperbarui: Android mobile app (versi `1.1.0`) dan Web (label tepat "Web").

4. THE Changelog_Page SHALL menampilkan Changelog_Entry untuk versi `1.0.0` dengan tanggal rilis `1 November 2026` sebagai riwayat awal dengan label "Rilis Awal" beserta daftar fitur dasar FinAgenda: Dashboard, Transaksi, Budget, Agenda, Tabungan, Wedding Planner.
