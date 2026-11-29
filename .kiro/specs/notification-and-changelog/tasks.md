# Implementation Plan: Notification & Changelog

## Overview

Implementasi halaman notifikasi penuh (`/notifications`), halaman changelog statis (`/changelog`), pembaruan navigasi Sidebar dengan badge notifikasi belum dibaca, sinkronisasi Header dropdown, dan version bump Flutter app dari `1.0.0+1` ke `1.1.0+2`.

## Tasks

- [x] 1. Flutter version bump
  - [x] 1.1 Perbarui field `version` di `pubspec.yaml` dari `1.0.0+1` menjadi `1.1.0+2`
    - Edit `d:\Dev\flutter\finance_agenda_app\pubspec.yaml`, ubah baris `version: 1.0.0+1` menjadi `version: 1.1.0+2`
    - Tidak ada perubahan lain di file ini
    - _Requirements: 4.1, 4.2, 4.3_

- [x] 2. Modifikasi Sidebar
  - [x] 2.1 Tambah state, polling, dan menu "Notifikasi" + "Changelog" di `Sidebar.tsx`
    - Import `Bell`, `History` dari `lucide-react`
    - Tambah state lokal `const [unreadCount, setUnreadCount] = useState(0)`
    - Tambah fungsi `fetchUnreadCount()` yang memanggil `GET /notifications` via `apiClient`, hitung `filter(n => !n.is_read).length`, update `unreadCount`; error ditangkap secara silent
    - Tambah `useEffect` untuk memanggil `fetchUnreadCount()` on mount dan `setInterval(fetchUnreadCount, 30_000)` dengan `clearInterval` pada cleanup
    - Tambah menu item "Notifikasi" dengan ikon `Bell` yang mengarahkan ke `/notifications`
    - Tambah menu item "Changelog" dengan ikon `History` yang mengarahkan ke `/changelog`
    - Render `Unread_Badge` di sebelah kanan label "Notifikasi" (expanded mode) dan badge absolut di atas ikon (collapsed mode); badge hanya muncul bila `unreadCount >= 1`
    - Teks badge: `unreadCount > 99 ? '99+' : String(unreadCount)`
    - Menu "Notifikasi" ditandai aktif saat `pathname === '/notifications'`, konsisten dengan gaya menu aktif lainnya (bg indigo-600, teks/ikon putih)
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 2.5_

  - [ ]* 2.2 Tulis unit test untuk `formatBadgeCount` dan logika badge Sidebar
    - Test `formatBadgeCount(0)` — tidak dirender
    - Test `formatBadgeCount(1)` → `'1'`
    - Test `formatBadgeCount(99)` → `'99'`
    - Test `formatBadgeCount(100)` → `'99+'`
    - Test `formatBadgeCount(999)` → `'99+'`
    - _Requirements: 3.4_

  - [ ]* 2.3 Tulis property test untuk `formatBadgeCount`
    - **Property 5: formatBadgeCount — Tidak Pernah String Kosong**
    - Gunakan `fast-check`: untuk semua integer `count >= 1`, `formatBadgeCount(count)` mengembalikan string dengan panjang >= 1 dan tidak pernah melebihi angka `count` yang sebenarnya
    - **Validates: Requirements 3.4**

- [ ] 3. Modifikasi Header
  - [x] 3.1 Batasi dropdown ke 5 notifikasi dan tambah link "Lihat semua notifikasi" di `Header.tsx`
    - Ubah render daftar notifikasi di dropdown menjadi `notifications.slice(0, 5)`
    - Tambah elemen `<Link href="/notifications">` dengan teks "Lihat semua notifikasi" di bagian bawah dropdown, selalu ditampilkan terlepas dari jumlah notifikasi
    - Saat link diklik, panggil `setShowNotifDropdown(false)` untuk menutup dropdown sebelum navigasi
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6_

- [x] 4. Checkpoint — Pastikan Sidebar dan Header berfungsi
  - Pastikan semua perubahan Sidebar dan Header tidak menyebabkan error kompilasi TypeScript
  - Verifikasi badge, polling, link, dan batasan dropdown sudah terwiring dengan benar
  - Tanyakan ke user jika ada pertanyaan sebelum lanjut ke halaman baru.

- [x] 5. Buat halaman Notifications
  - [x] 5.1 Buat helper functions `formatNotificationDate` dan `getIconForType`
    - Buat atau tambahkan ke file util yang sesuai (misalnya `lib/notification-utils.ts`)
    - `formatNotificationDate(isoString: string): string` — konversi ISO 8601 ke `DD MMMM YYYY, HH.mm WIB` (UTC+7), menggunakan nama bulan Bahasa Indonesia
    - `getIconForType(type?: string): LucideIcon` — kembalikan `PiggyBank` untuk `'savings'`, `CalendarDays` untuk `'agenda'`, `Receipt` untuk `'transaction'`, `Bell` untuk semua nilai lain termasuk `undefined`
    - _Requirements: 1.12, 1.13_

  - [ ]* 5.2 Tulis unit test untuk `formatNotificationDate` dan `getIconForType`
    - Test `formatNotificationDate` dengan berbagai ISO string termasuk edge case timezone UTC ke UTC+7
    - Test `getIconForType` untuk semua nilai valid (`savings`, `agenda`, `transaction`, `default`) dan nilai tidak dikenal/undefined
    - _Requirements: 1.12, 1.13_

  - [ ]* 5.3 Tulis property test untuk `getIconForType`
    - **Property 6: getIconForType — Selalu Non-Null**
    - Gunakan `fast-check`: untuk semua string `type` (termasuk string kosong dan nilai sembarang), `getIconForType(type)` tidak pernah mengembalikan `null` atau `undefined`
    - **Validates: Requirements 1.12**

  - [x] 5.4 Buat `app/(dashboard)/notifications/page.tsx` dengan fetch, loading, dan render state
    - Tambahkan `'use client'` di baris pertama
    - Import `apiClient` dari `lib/api`, tipe `Notification` dari `lib/types`, helper dari langkah 5.1, ikon dari `lucide-react`
    - State lokal: `notifications`, `loading`, `error`, `markingAllRead`
    - `useEffect` → fetch `GET /notifications` via `apiClient` on mount; set `loading`, `error`, `notifications`
    - Render skeleton loading (5 item placeholder) saat `loading === true`
    - Render error state dengan pesan dari `error` dan tombol "Coba Lagi" saat `error !== null`
    - Render empty state dengan ikon dan teks "Belum ada notifikasi" saat `notifications.length === 0`
    - Render daftar notifikasi: tampilkan ikon per type (dari `getIconForType`), `title`, `message`, tanggal (dari `formatNotificationDate`)
    - Perbedaan visual untuk notifikasi belum dibaca: latar belakang terang dan indikator titik biru
    - Tombol "Tandai Semua Dibaca" muncul hanya bila `unreadCount >= 1`
    - Tombol refresh memanggil ulang fetch
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.7, 1.8, 1.13, 1.14, 1.15_

  - [x] 5.5 Implementasi optimistic mark single read dengan rollback
    - Tambah handler `handleMarkRead(id: string)` di `notifications/page.tsx`
    - Simpan snapshot `previous = notifications` sebelum update
    - Lakukan optimistic update: `setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))`
    - Panggil `PUT /notifications/{id}/read` via `apiClient`
    - Jika gagal, rollback: `setNotifications(previous)`
    - Klik pada notifikasi belum dibaca memanggil handler ini; notifikasi sudah dibaca tidak memanggil handler
    - _Requirements: 1.5, 1.6_

  - [ ]* 5.6 Tulis property test untuk optimistic mark single read
    - **Property 1: Mark Single Read — Sukses**
    - Untuk semua notifikasi `n` dengan `is_read === false`: setelah `handleMarkRead(n.id)` berhasil, `n.is_read === true` di state lokal
    - **Validates: Requirements 1.5**
    - **Property 2: Mark Single Read — Rollback pada Gagal**
    - Untuk semua notifikasi `n`: jika `handleMarkRead(n.id)` gagal, `n.is_read` di state identik dengan nilai sebelum handler dipanggil
    - **Validates: Requirements 1.6**
    - **Property 7: Optimistic Update — Segera**
    - Verifikasi bahwa state diupdate sebelum response API kembali (tidak menunggu network)
    - **Validates: Requirements 1.5**

  - [x] 5.7 Implementasi mark all read
    - Tambah handler `handleMarkAllRead()` di `notifications/page.tsx`
    - Set `markingAllRead = true`, panggil `PUT /notifications/read-all` via `apiClient`
    - Jika sukses: `setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))`
    - Jika gagal: tampilkan pesan error inline di area header halaman, state tidak berubah
    - Set `markingAllRead = false` di `finally`
    - _Requirements: 1.9, 1.10, 1.11_

  - [ ]* 5.8 Tulis property test untuk mark all read
    - **Property 3: Mark All Read — Sukses**
    - Setelah `handleMarkAllRead()` sukses, `notifications.every(n => n.is_read === true)`
    - **Validates: Requirements 1.10**
    - **Property 4: Mark All Read — Tidak Ada Perubahan pada Gagal**
    - Setelah `handleMarkAllRead()` gagal, `notifications` identik dengan state sebelum handler dipanggil
    - **Validates: Requirements 1.11**

- [x] 6. Buat halaman Changelog
  - [x] 6.1 Buat `app/(dashboard)/changelog/page.tsx` dengan data statis
    - Buat file tanpa `useEffect` atau API call (fully static)
    - Definisikan interface lokal `ChangelogEntry`, `ChangeItem`, `ChangeType`
    - Definisikan konstanta `APP_VERSION = '1.1.0'` sebagai single source of truth
    - Definisikan array `changelogData` dengan dua entry:
      - Versi `1.1.0` (29 November 2026, platform Android + Web, 3 perubahan `feature`, `isLatest: true`)
      - Versi `1.0.0` (1 November 2026, platform Android, 6 perubahan `feature`)
    - Render daftar entry dari terbaru ke terlama
    - Badge "Terbaru" hanya pada entry pertama (`isLatest === true`)
    - Label berwarna per `ChangeType`: emerald untuk `feature`, amber untuk `bugfix`, indigo untuk `improvement`, rose untuk `security`
    - Link download APK: teks mencantumkan `changelogData[0].version`, href ke `/app-release.apk`
    - Halaman dilindungi autentikasi otomatis via `app/(dashboard)/` layout
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.7, 5.9, 6.1, 6.2, 6.3, 6.4, 4.4_

  - [ ]* 6.2 Tulis property test untuk konsistensi versi APK di Changelog
    - **Property 8: Changelog APK Version Consistency**
    - Versi string pada link download APK identik dengan field `version` dari `changelogData[0]`
    - **Validates: Requirements 5.7**

- [x] 7. Final checkpoint — Pastikan semua komponen terintegrasi
  - Pastikan semua tests pass, tidak ada error TypeScript di seluruh file yang dimodifikasi/dibuat
  - Verifikasi routing `/notifications` dan `/changelog` dapat diakses di bawah `app/(dashboard)/`
  - Tanyakan ke user jika ada pertanyaan sebelum selesai.

## Notes

- Tasks bertanda `*` bersifat opsional dan dapat dilewati untuk MVP yang lebih cepat
- Setiap task mereferensikan requirements spesifik untuk traceability
- Task 2 (Sidebar) dan Task 3 (Header) dapat dikerjakan paralel
- Task 5 (halaman Notifications) dan Task 6 (halaman Changelog) dapat dikerjakan paralel setelah Task 2 dan 3 selesai
- Helper functions di Task 5.1 bisa diekstrak ke `lib/notification-utils.ts` agar dapat di-test secara terpisah dari komponen React
- Tidak ada dependency baru yang perlu diinstall — semua library yang dibutuhkan sudah ada
- Property test menggunakan `fast-check` (sudah umum di ekosistem TypeScript/Next.js)
- Konten notifikasi dirender sebagai text node React (bukan `dangerouslySetInnerHTML`) untuk keamanan XSS

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1", "3.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "5.1"] },
    { "id": 3, "tasks": ["5.2", "5.3", "5.4", "6.1"] },
    { "id": 4, "tasks": ["5.5", "5.7", "6.2"] },
    { "id": 5, "tasks": ["5.6", "5.8"] }
  ]
}
```
