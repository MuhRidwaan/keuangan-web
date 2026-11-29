# Design Document: Notification & Changelog

## Overview

Fitur ini menambahkan halaman notifikasi penuh (`/notifications`) dan halaman changelog statis (`/changelog`) ke website FinAgenda (Next.js), memperbarui navigasi Sidebar agar menampilkan badge notifikasi belum dibaca, menyinkronkan Header dropdown dengan halaman notifikasi, dan menaikkan versi Flutter app dari `1.0.0+1` ke `1.1.0+2`.

Semua perubahan mengikuti pola yang sudah ada di codebase: `'use client'`, local `useState`/`useEffect`, `apiClient` dari `lib/api.ts`, Tailwind CSS, dan ikon dari `lucide-react`.

---

## Architecture

```mermaid
graph TD
    Layout["app/(dashboard)/layout.tsx\nDashboardLayout"]
    Header["components/layout/Header.tsx\nNotification_Header"]
    Sidebar["components/layout/Sidebar.tsx"]
    NotifPage["app/(dashboard)/notifications/page.tsx\nNotification_Page"]
    ChangelogPage["app/(dashboard)/changelog/page.tsx\nChangelog_Page (static)"]
    API["Backend Golang API\nGET /notifications\nPUT /notifications/{id}/read\nPUT /notifications/read-all"]
    Types["lib/types.ts\ninterface Notification"]
    pubspec["flutter/finance_agenda_app/pubspec.yaml\nversion: 1.1.0+2"]

    Layout --> Header
    Layout --> Sidebar
    Layout --> NotifPage
    Layout --> ChangelogPage
    Header -->|"apiClient GET /notifications"| API
    NotifPage -->|"apiClient GET /notifications\nPUT /{id}/read\nPUT /read-all"| API
    Sidebar -->|"apiClient GET /notifications\n(fetch sendiri, interval 30s)"| API
    API --> Types
    pubspec -.->|"versi string 1.1.0 di-hardcode\ndi changelog entry"| ChangelogPage
```

### Keputusan Arsitektur: Sinkronisasi Unread Badge Sidebar

**Masalah**: Sidebar dan Header keduanya perlu tahu `unreadCount`, tapi tidak ada global state (tidak pakai Context/Zustand).

**Opsi yang dipertimbangkan**:
1. Prop drilling `unreadCount` dari `DashboardLayout` → perlu `DashboardLayout` fetch dan passing ke dua komponen
2. Sidebar fetch sendiri dengan polling interval
3. `window.addEventListener('focus')` di Sidebar untuk refetch

**Keputusan**: Sidebar melakukan `GET /notifications` sendiri saat mount dan polling setiap 30 detik. Header juga fetch sendiri seperti sekarang. Ini memenuhi requirement ≤ 2 detik sync setelah update dari halaman notifikasi, tanpa menambah kompleksitas `DashboardLayout`. Dua request parallel tidak masalah karena endpoint ringan.

---

## Sequence Diagrams

### Notification_Page: Mark as Read (Optimistic Update)

```mermaid
sequenceDiagram
    participant U as User
    participant Page as NotificationsPage
    participant API as Backend API

    U->>Page: Klik notifikasi belum dibaca
    Page->>Page: Optimistic update: set is_read=true di state
    Page->>API: PUT /notifications/{id}/read
    alt Sukses
        API-->>Page: 200 OK
        Page->>Page: State tetap (sudah diupdate optimistically)
    else Gagal
        API-->>Page: Error
        Page->>Page: Rollback: set is_read=false kembali
    end
```

### Notification_Page: Mark All as Read

```mermaid
sequenceDiagram
    participant U as User
    participant Page as NotificationsPage
    participant API as Backend API

    U->>Page: Klik "Tandai Semua Dibaca"
    Page->>API: PUT /notifications/read-all
    alt Sukses
        API-->>Page: 200 OK
        Page->>Page: Set semua is_read=true di state
    else Gagal
        API-->>Page: Error
        Page->>Page: State tidak berubah, tampilkan pesan error
    end
```

### Sidebar Badge Sync

```mermaid
sequenceDiagram
    participant Sidebar
    participant API as Backend API

    Sidebar->>API: GET /notifications (on mount)
    API-->>Sidebar: data notifikasi
    Sidebar->>Sidebar: Hitung unreadCount, tampilkan badge

    loop Setiap 30 detik
        Sidebar->>API: GET /notifications
        API-->>Sidebar: data terbaru
        Sidebar->>Sidebar: Update unreadCount & badge
    end
```

---

## Components and Interfaces

### 1. `app/(dashboard)/notifications/page.tsx` — Halaman Baru

**Purpose**: Menampilkan seluruh daftar notifikasi user dengan kemampuan mark as read.

**Interface TypeScript** (menggunakan tipe yang sudah ada di `lib/types.ts`):
```typescript
// Tidak ada props — ini adalah page component Next.js App Router
export default function NotificationsPage(): React.ReactElement
```

**State lokal**:
```typescript
const [notifications, setNotifications] = useState<Notification[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
const [markingAllRead, setMarkingAllRead] = useState(false);
```

**Responsibilities**:
- Fetch `GET /notifications` on mount via `apiClient`
- Render skeleton saat `loading === true`
- Render empty state saat `notifications.length === 0`
- Render daftar notifikasi diurutkan dari `created_at` terbaru
- Tombol "Tandai Semua Dibaca" muncul hanya bila `unreadCount >= 1`
- Optimistic update + rollback untuk mark single read
- Tombol refresh memanggil ulang fetch
- Tampilkan ikon per `Notification.type` (`savings`, `agenda`, `transaction`, `default`)
- Format tanggal `created_at` → `DD MMMM YYYY, HH.mm WIB`

---

### 2. `app/(dashboard)/changelog/page.tsx` — Halaman Baru

**Purpose**: Menampilkan riwayat versi FinAgenda sebagai konten statis (tidak ada API call).

**Interface TypeScript**:
```typescript
interface ChangelogEntry {
  version: string;
  releaseDate: string;
  title: string;
  platforms: string[];
  isLatest?: boolean;
  changes: ChangeItem[];
}

type ChangeType = 'feature' | 'bugfix' | 'improvement' | 'security';

interface ChangeItem {
  type: ChangeType;
  description: string;
}

export default function ChangelogPage(): React.ReactElement
```

**Responsibilities**:
- Render daftar `changelogData` statis (array di-define dalam file)
- Badge "Terbaru" pada entry pertama
- Label berwarna per `ChangeType`
- Link download APK dengan versi dari entry pertama
- Tidak ada `useEffect` atau API call

---

### 3. `components/layout/Header.tsx` — Modifikasi

**Perubahan**:
- Tambah link "Lihat semua notifikasi" di bagian bawah dropdown
- Batasi tampilan dropdown ke 5 notifikasi terbaru (`notifications.slice(0, 5)`)
- Klik link menutup dropdown (`setShowNotifDropdown(false)`) dan navigasi ke `/notifications`

**Interface yang berubah** (tidak ada perubahan props):
```typescript
// Tidak ada perubahan pada HeaderProps
// Perubahan internal: tambah Link ke /notifications di dalam dropdown
```

---

### 4. `components/layout/Sidebar.tsx` — Modifikasi

**Perubahan**:
- Tambah import `Bell`, `History` dari `lucide-react`
- Tambah state lokal:
  ```typescript
  const [unreadCount, setUnreadCount] = useState(0);
  ```
- Tambah `fetchUnreadCount()` yang panggil `GET /notifications`, hitung `filter(n => !n.is_read).length`
- `useEffect` untuk fetch on mount + `setInterval` 30 detik + `clearInterval` on cleanup
- Tambah dua item baru ke `navItems` (atau render terpisah sebelum footer):
  - Menu "Notifikasi" → `/notifications`, ikon `Bell`, tampilkan badge bila `unreadCount >= 1`
  - Menu "Changelog" → `/changelog`, ikon `History`
- Badge Unread: tampil di collapsed mode (badge absolut di atas ikon), tampil di expanded mode (di kanan label)
- Badge cap: `unreadCount > 99 ? '99+' : String(unreadCount)`

---

## Data Models

### `Notification` (sudah ada di `lib/types.ts`)

```typescript
interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type?: string;         // 'savings' | 'agenda' | 'transaction' | 'default'
  is_read: boolean;
  created_at: string;   // ISO 8601 datetime string
}
```

**Mapping `type` → ikon (lucide-react)**:
| `type`        | Ikon lucide     | Warna        |
|---------------|-----------------|--------------|
| `savings`     | `PiggyBank`     | emerald-500  |
| `agenda`      | `CalendarDays`  | indigo-500   |
| `transaction` | `Receipt`       | amber-500    |
| `default` / undefined | `Bell` | slate-500    |

---

### `ChangelogEntry` (lokal di `changelog/page.tsx`)

```typescript
const APP_VERSION = '1.1.0'; // single source of truth untuk versi terbaru

const changelogData: ChangelogEntry[] = [
  {
    version: '1.1.0',
    releaseDate: '29 November 2026',
    title: 'Halaman Notifikasi & Peningkatan Platform',
    platforms: ['Android', 'Web'],
    isLatest: true,
    changes: [
      { type: 'feature', description: 'Halaman Notifikasi penuh di website' },
      { type: 'feature', description: 'Badge notifikasi di Sidebar website' },
      { type: 'feature', description: 'Unread Badge yang dapat diklik dan mengarahkan ke halaman Notifikasi' },
    ],
  },
  {
    version: '1.0.0',
    releaseDate: '1 November 2026',
    title: 'Rilis Awal',
    platforms: ['Android'],
    changes: [
      { type: 'feature', description: 'Dashboard ringkasan keuangan' },
      { type: 'feature', description: 'Manajemen Transaksi' },
      { type: 'feature', description: 'Budget Bulanan' },
      { type: 'feature', description: 'Agenda & Jadwal' },
      { type: 'feature', description: 'Tabungan Bersama' },
      { type: 'feature', description: 'Wedding Planner' },
    ],
  },
];
```

**Label & warna per `ChangeType`**:
| `type`        | Label             | Warna Tailwind    |
|---------------|-------------------|-------------------|
| `feature`     | ✨ Fitur Baru     | emerald           |
| `bugfix`      | 🐛 Perbaikan Bug  | amber             |
| `improvement` | ⚡ Peningkatan    | indigo            |
| `security`    | 🔒 Keamanan       | rose              |

---

## `pubspec.yaml` Version Bump

**File**: `d:\Dev\flutter\finance_agenda_app\pubspec.yaml`

**Perubahan**:
```yaml
# Sebelum
version: 1.0.0+1

# Sesudah
version: 1.1.0+2
```

Tidak ada perubahan lain di `pubspec.yaml`.

---

## Algorithmic Pseudocode

### NotificationsPage: Fetch & Render

```pascal
PROCEDURE mountNotificationsPage()
  SET loading ← true
  SET error ← null

  TRY
    response ← apiClient.get('/notifications')
    SET notifications ← response.data.data  // sorted by backend: newest first
  CATCH err
    SET error ← err.message
  FINALLY
    SET loading ← false
  END TRY
END PROCEDURE

PROCEDURE renderNotificationsPage()
  IF loading THEN
    RENDER SkeletonList(count=5)
    RETURN
  END IF

  IF error IS NOT NULL THEN
    RENDER ErrorState(message=error, onRetry=mountNotificationsPage)
    RETURN
  END IF

  unreadCount ← notifications.filter(n => NOT n.is_read).length

  RENDER PageHeader(
    title="Notifikasi",
    button=IF unreadCount > 0 THEN MarkAllReadButton ELSE null
  )

  IF notifications.length = 0 THEN
    RENDER EmptyState(text="Belum ada notifikasi")
  ELSE
    FOR EACH n IN notifications DO
      RENDER NotificationItem(
        icon=getIconForType(n.type),
        title=n.title,
        message=n.message,
        date=formatDate(n.created_at),
        isUnread=NOT n.is_read,
        onClick=IF NOT n.is_read THEN handleMarkRead(n.id) ELSE null
      )
    END FOR
  END IF
END PROCEDURE
```

### NotificationsPage: Optimistic Mark Single Read

```pascal
PROCEDURE handleMarkRead(id: string)
  // Simpan state sebelum update untuk kemungkinan rollback
  previous ← notifications

  // Optimistic update
  SET notifications ← notifications.map(n =>
    IF n.id = id THEN { ...n, is_read: true } ELSE n
  )

  TRY
    apiClient.put('/notifications/' + id + '/read')
    // Sukses: state sudah benar
  CATCH
    // Rollback
    SET notifications ← previous
  END TRY
END PROCEDURE
```

### NotificationsPage: Mark All Read

```pascal
PROCEDURE handleMarkAllRead()
  SET markingAllRead ← true

  TRY
    apiClient.put('/notifications/read-all')
    SET notifications ← notifications.map(n => { ...n, is_read: true })
  CATCH err
    // Jangan ubah state; tampilkan error
    DISPLAY ErrorMessage(err.message)
  FINALLY
    SET markingAllRead ← false
  END TRY
END PROCEDURE
```

### Sidebar: Fetch Unread Count dengan Polling

```pascal
PROCEDURE mountSidebar()
  fetchUnreadCount()

  interval ← setInterval(fetchUnreadCount, 30_000)

  RETURN cleanup: clearInterval(interval)
END PROCEDURE

PROCEDURE fetchUnreadCount()
  TRY
    response ← apiClient.get('/notifications')
    all ← response.data.data
    SET unreadCount ← all.filter(n => NOT n.is_read).length
  CATCH
    // Silent — badge tidak update, tidak error ke user
  END TRY
END PROCEDURE
```

---

## Key Functions with Formal Specifications

### `formatNotificationDate(isoString: string): string`

**Preconditions**:
- `isoString` adalah valid ISO 8601 datetime string

**Postconditions**:
- Mengembalikan string dengan format `DD MMMM YYYY, HH.mm WIB`
- Contoh: `"2026-11-29T10:30:00Z"` → `"29 November 2026, 17.30 WIB"` (UTC+7)
- Tidak mutasi argumen

### `getIconForType(type?: string): LucideIcon`

**Preconditions**:
- `type` boleh undefined atau string sembarang

**Postconditions**:
- Mengembalikan `PiggyBank` jika `type === 'savings'`
- Mengembalikan `CalendarDays` jika `type === 'agenda'`
- Mengembalikan `Receipt` jika `type === 'transaction'`
- Mengembalikan `Bell` untuk semua nilai lain (termasuk undefined)
- Selalu mengembalikan nilai (tidak pernah null/undefined)

### `formatBadgeCount(count: number): string`

**Preconditions**:
- `count >= 0`

**Postconditions**:
- Mengembalikan `'99+'` jika `count > 99`
- Mengembalikan `String(count)` jika `0 < count <= 99`
- Tidak pernah dipanggil saat `count === 0` (badge tidak dirender)

---

## Error Handling

### Scenario 1: `GET /notifications` gagal di Notification_Page

**Condition**: Network error atau API error
**Response**: Render `ErrorState` dengan pesan dari `err.message` dan tombol "Coba Lagi"
**Recovery**: User klik "Coba Lagi" → panggil ulang fetch

### Scenario 2: `PUT /notifications/{id}/read` gagal

**Condition**: Network error setelah optimistic update
**Response**: Rollback state ke kondisi sebelum klik; tidak ada toast/alert (silent rollback agar UX tidak terganggu untuk operasi kecil ini)
**Recovery**: Notifikasi kembali ke tampilan belum dibaca, user bisa coba klik lagi

### Scenario 3: `PUT /notifications/read-all` gagal

**Condition**: Network error
**Response**: State tidak berubah; tampilkan pesan error inline di area header halaman (bukan toast, karena operasi ini eksplisit)
**Recovery**: Tombol tetap aktif, user bisa coba lagi

### Scenario 4: `GET /notifications` gagal di Sidebar

**Condition**: Network error saat polling
**Response**: Silent fail — `unreadCount` tidak diupdate, badge menampilkan nilai terakhir yang berhasil
**Recovery**: Interval berikutnya (30 detik) akan coba lagi otomatis

### Scenario 5: `GET /notifications` gagal di Header dropdown

**Condition**: Network error (sudah ada di kode existing, silent `catch`)
**Response**: Tetap silent, dropdown menampilkan "Belum ada notifikasi baru"
**Recovery**: Tidak ada aksi khusus

---

## Testing Strategy

### Unit Testing

- `formatNotificationDate()`: test konversi berbagai ISO string ke format yang benar, termasuk edge case timezone
- `getIconForType()`: test semua nilai `type` yang valid dan nilai tidak dikenal
- `formatBadgeCount()`: test nilai 0, 1, 99, 100, 999

### Integration Testing

- Mount `NotificationsPage` dengan mock `apiClient`:
  - Verifikasi skeleton muncul saat loading
  - Verifikasi daftar notifikasi muncul setelah fetch sukses
  - Verifikasi empty state muncul bila data kosong
  - Verifikasi error state + tombol retry muncul bila fetch gagal
- Optimistic update: mock `PUT` yang gagal, verifikasi rollback state
- Mark all read: mock sukses → verifikasi semua `is_read: true`; mock gagal → verifikasi state tidak berubah

### Property-Based Testing

**Library**: fast-check (sudah umum di ekosistem TypeScript/Next.js)

```typescript
// Property: formatBadgeCount tidak pernah mengembalikan string kosong
// untuk semua integer non-negatif
fc.assert(
  fc.property(fc.nat(), (count) => {
    if (count === 0) return true; // tidak dipanggil saat 0
    const result = formatBadgeCount(count);
    return result.length > 0;
  })
);

// Property: getIconForType selalu mengembalikan nilai non-null
fc.assert(
  fc.property(fc.string(), (type) => {
    return getIconForType(type) !== null && getIconForType(type) !== undefined;
  })
);
```

---

## Correctness Properties

### Property 1: Mark Single Read — Sukses

∀ notifikasi `n` dengan `is_read === false`: setelah `handleMarkRead(n.id)` berhasil (API return 200), `n.is_read === true` di state lokal.

**Validates: Requirements 1.5**

### Property 2: Mark Single Read — Rollback pada Gagal

∀ notifikasi `n`: jika `handleMarkRead(n.id)` gagal (API error), `n.is_read` di state identik dengan nilai sebelum handler dipanggil — tidak ada perubahan permanen.

**Validates: Requirements 1.6**

### Property 3: Mark All Read — Sukses

∀ state setelah `handleMarkAllRead()` sukses (API return 200): `notifications.every(n => n.is_read === true)`.

**Validates: Requirements 1.10**

### Property 4: Mark All Read — Tidak Ada Perubahan pada Gagal

∀ state setelah `handleMarkAllRead()` gagal: `notifications` identik dengan state sebelum handler dipanggil — tidak ada perubahan ke satu pun item.

**Validates: Requirements 1.11**

### Property 5: formatBadgeCount — Tidak Pernah String Kosong

∀ integer `count` dimana `count >= 1`: `formatBadgeCount(count)` mengembalikan string dengan panjang >= 1 dan tidak pernah memunculkan angka melebihi `count` yang sebenarnya.

**Validates: Requirements 3.4**

### Property 6: getIconForType — Selalu Non-Null

∀ string `type` (termasuk string kosong atau nilai tidak dikenal): `getIconForType(type)` mengembalikan nilai non-null sehingga tidak ada input yang menyebabkan komponen crash.

**Validates: Requirements 1.12**

### Property 7: Optimistic Update — Segera

∀ notifikasi `n` dengan `is_read === false` yang diklik user: visual update ke status dibaca terjadi sebelum response API kembali (tidak menunggu network).

**Validates: Requirements 1.5**

### Property 8: Changelog APK Version Consistency

∀ render `ChangelogPage`: versi string pada link download APK identik dengan field `version` dari entry pertama (index 0) di array `changelogData`.

**Validates: Requirements 5.7**

---

## Performance Considerations

- **Polling 30 detik** di Sidebar cukup untuk memenuhi requirement ≤ 2 detik sync tanpa beban berlebih. Endpoint `GET /notifications` ringan (hanya data user yang sedang login).
- **Dropdown Header dibatasi 5 item** mencegah DOM yang berat saat notifikasi banyak.
- **Changelog page fully static** — tidak ada fetch, tidak ada loading state, render langsung.
- Jika di masa depan jumlah notifikasi sangat besar (ratusan), pertimbangkan pagination di endpoint backend. Untuk saat ini, semua data ditampilkan sekaligus sesuai requirements.

---

## Security Considerations

- Semua endpoint notifikasi menggunakan `apiClient` yang sudah dilengkapi `Authorization: Bearer <token>` via interceptor di `lib/api.ts`. Tidak ada perubahan auth logic yang diperlukan.
- `DashboardLayout` sudah handle redirect ke `/login` bila tidak authenticated — `NotificationsPage` dan `ChangelogPage` otomatis protected karena berada di `app/(dashboard)/`.
- Konten notifikasi (`title`, `message`) dirender sebagai text node React, bukan `dangerouslySetInnerHTML`, sehingga aman dari XSS.

---

## Dependencies

**Tidak ada dependency baru yang perlu diinstall.**

| Dependency         | Sudah Ada | Digunakan Untuk                              |
|--------------------|-----------|----------------------------------------------|
| `lucide-react`     | ✅        | Ikon Bell, History, PiggyBank, Receipt, dll  |
| `apiClient`        | ✅        | HTTP calls ke backend Golang                 |
| Tailwind CSS       | ✅        | Semua styling                                |
| `cn()` dari `lib/utils` | ✅  | Conditional class merging                    |
| `next/link`        | ✅        | Navigasi antar halaman                       |
| `next/navigation`  | ✅        | `usePathname()` di Sidebar                   |
| `lib/types.ts`     | ✅        | Interface `Notification` sudah tersedia      |
