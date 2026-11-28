import { apiClient } from './api';
import {
  Wedding,
  WeddingStats,
  WeddingOverviewData,
  WeddingChecklist,
  WeddingBudget,
  WeddingGuest,
  WeddingVendor,
  WeddingTimelineEvent,
} from './types';

const STORAGE_KEY = 'finagenda_wedding_data';

// Helper untuk menghitung statistik analitik di client jika offline / fallback
export function calculateWeddingStats(wedding: Wedding): WeddingStats {
  const stats: WeddingStats = {
    countdown_days: 0,
    total_tasks: wedding.checklists?.length || 0,
    completed_tasks: wedding.checklists?.filter((c) => c.status === 'completed').length || 0,
    progress_percentage: 0,
    total_planned_budget: wedding.total_budget || 0,
    total_actual_expense: 0,
    remaining_budget: 0,
    total_deposits_paid: 0,
    outstanding_payments: 0,
    budget_utilization_pct: 0,
    total_guests: wedding.guests?.length || 0,
    total_attending_pax: 0,
    rsvp_attending_count: 0,
    rsvp_pending_count: 0,
    rsvp_declined_count: 0,
    total_vendors: wedding.vendors?.length || 0,
    booked_vendors_count: 0,
    upcoming_events_count: 0,
  };

  // Countdown
  const now = new Date();
  const weddingDate = new Date(wedding.wedding_date);
  if (weddingDate > now) {
    const diffTime = Math.abs(weddingDate.getTime() - now.getTime());
    stats.countdown_days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Progress
  if (stats.total_tasks > 0) {
    stats.progress_percentage = Math.round((stats.completed_tasks / stats.total_tasks) * 100);
  }

  // Budgets
  wedding.budgets?.forEach((b) => {
    stats.total_actual_expense += b.actual_cost || 0;
    stats.total_deposits_paid += b.deposit_paid || 0;
    const balance = (b.actual_cost || 0) - (b.deposit_paid || 0);
    if (balance > 0) {
      stats.outstanding_payments += balance;
    }
  });

  if (stats.total_planned_budget <= 0) {
    stats.total_planned_budget =
      wedding.budgets?.reduce((acc, curr) => acc + (curr.planned_cost || 0), 0) || 0;
  }

  stats.remaining_budget = stats.total_planned_budget - stats.total_actual_expense;
  if (stats.total_planned_budget > 0) {
    stats.budget_utilization_pct = Math.round(
      (stats.total_actual_expense / stats.total_planned_budget) * 100
    );
  }

  // Guests
  wedding.guests?.forEach((g) => {
    if (g.rsvp_status === 'attending') {
      stats.rsvp_attending_count += 1;
      stats.total_attending_pax += g.attendees_count || 1;
    } else if (g.rsvp_status === 'declined') {
      stats.rsvp_declined_count += 1;
    } else {
      stats.rsvp_pending_count += 1;
    }
  });

  // Vendors
  wedding.vendors?.forEach((v) => {
    if (v.booking_status === 'booked' || v.booking_status === 'completed') {
      stats.booked_vendors_count += 1;
    }
  });

  // Timeline
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  wedding.timelines?.forEach((t) => {
    const eventDate = new Date(t.event_date);
    if (eventDate >= todayStart && t.status !== 'completed') {
      stats.upcoming_events_count += 1;
    }
  });

  return stats;
}

// Data template starter jika baru pertama kali atau offline
export function getStarterWeddingData(): WeddingOverviewData {
  const futureDate = new Date();
  futureDate.setMonth(futureDate.getMonth() + 6);
  const dateStr = futureDate.toISOString();

  const starterWedding: Wedding = {
    id: 'demo-wedding-1',
    user_id: 'current-user',
    title: 'The Wedding of Sarah & Rizky',
    bride_name: 'Sarah Amanda, S.Kom',
    groom_name: 'Rizky Pratama, S.T',
    wedding_date: dateStr,
    venue_name: 'Grand Ballroom Hotel Mulia & Masjid Al-Ikhlas',
    total_budget: 185000000,
    notes: 'Tema pernikahan: Modern Elegance dengan palet warna Champagne Gold & Muted Sage Green.',
    status: 'planning',
    checklists: [
      {
        id: 'chk-1',
        wedding_id: 'demo-wedding-1',
        title: 'Booking & Pembayaran DP Venue Utama',
        category: 'Venue & Ceremony',
        due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        priority: 'high',
        status: 'completed',
        estimated_cost: 45000000,
        notes: 'Sudah DP 30% ke manajemen venue.',
      },
      {
        id: 'chk-2',
        wedding_id: 'demo-wedding-1',
        title: 'Food Tasting & Finalisasi Menu Katering (800 Pax)',
        category: 'Catering & Cake',
        due_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        priority: 'high',
        status: 'in_progress',
        estimated_cost: 65000000,
        notes: 'Menu gubukan: Kambing guling, Zuppa soup, Siomay, Es puter.',
      },
      {
        id: 'chk-3',
        wedding_id: 'demo-wedding-1',
        title: 'Fitting Pertama Busana Akad & Resepsi',
        category: 'Wedding Attire & Makeup',
        due_date: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
        priority: 'high',
        status: 'pending',
        estimated_cost: 18000000,
        notes: 'Warna kebaya akad: Ivory Pearl, Resepsi: Champagne Gold.',
      },
      {
        id: 'chk-4',
        wedding_id: 'demo-wedding-1',
        title: 'Pilih & DP Vendor Foto & Video Sinematik',
        category: 'Photography & Videography',
        due_date: new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10),
        priority: 'medium',
        status: 'completed',
        estimated_cost: 15000000,
        notes: 'Paket Dokumentasi Lengkap Pre-wed, Akad & Resepsi + Drone.',
      },
      {
        id: 'chk-5',
        wedding_id: 'demo-wedding-1',
        title: 'Finalisasi Desain Dekorasi Pelaminan & Lorong Masuk',
        category: 'Decoration & Flowers',
        due_date: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
        priority: 'high',
        status: 'in_progress',
        estimated_cost: 25000000,
        notes: 'Bunga segar dominasi putih, mawar peach, dan dedaunan sage.',
      },
      {
        id: 'chk-6',
        wedding_id: 'demo-wedding-1',
        title: 'Urus Berkas Administrasi KUA / Dokumen Legal',
        category: 'Legal Documents',
        due_date: new Date(Date.now() + 75 * 86400000).toISOString().slice(0, 10),
        priority: 'high',
        status: 'pending',
        estimated_cost: 1000000,
        notes: 'Surat N1, N2, N4, pas foto 2x3 latar biru, imunisasi TT.',
      },
      {
        id: 'chk-7',
        wedding_id: 'demo-wedding-1',
        title: 'Desain & Cetak Undangan Fisik + Website Digital',
        category: 'Invitations & Stationery',
        due_date: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
        priority: 'medium',
        status: 'pending',
        estimated_cost: 4500000,
        notes: 'Cetak fisik 200 pcs untuk keluarga sepuh, sisanya undangan web.',
      },
      {
        id: 'chk-8',
        wedding_id: 'demo-wedding-1',
        title: 'Booking MC & Band Akustik Resepsi',
        category: 'Entertainment & Music',
        due_date: new Date(Date.now() + 100 * 86400000).toISOString().slice(0, 10),
        priority: 'medium',
        status: 'pending',
        estimated_cost: 7000000,
        notes: 'Format akustik 5 piece + 2 singer.',
      },
    ],
    budgets: [
      {
        id: 'bg-1',
        wedding_id: 'demo-wedding-1',
        item_name: 'Grand Ballroom Venue (Full Day)',
        category: 'Venue & Ceremony',
        planned_cost: 45000000,
        actual_cost: 45000000,
        deposit_paid: 20000000,
        due_date: new Date(Date.now() + 120 * 86400000).toISOString().slice(0, 10),
        payment_status: 'deposit_paid',
        notes: 'Pelunasan H-30 sebelum acara.',
      },
      {
        id: 'bg-2',
        wedding_id: 'demo-wedding-1',
        item_name: 'Paket Katering Prima Rasa (800 Pax + 5 Gubukan)',
        category: 'Catering & Cake',
        planned_cost: 65000000,
        actual_cost: 62000000,
        deposit_paid: 30000000,
        due_date: new Date(Date.now() + 130 * 86400000).toISOString().slice(0, 10),
        payment_status: 'deposit_paid',
        notes: 'Dapat diskon 3 juta untuk booking bulan ini.',
      },
      {
        id: 'bg-3',
        wedding_id: 'demo-wedding-1',
        item_name: 'Dekorasi Pelaminan & Floral Rustic Sage',
        category: 'Decoration & Flowers',
        planned_cost: 25000000,
        actual_cost: 24000000,
        deposit_paid: 10000000,
        due_date: new Date(Date.now() + 110 * 86400000).toISOString().slice(0, 10),
        payment_status: 'deposit_paid',
        notes: 'Termasuk photobooth dan lighting.',
      },
      {
        id: 'bg-4',
        wedding_id: 'demo-wedding-1',
        item_name: 'Dokumentasi Foto & Video (Lumina Studio)',
        category: 'Photography & Videography',
        planned_cost: 15000000,
        actual_cost: 15000000,
        deposit_paid: 15000000,
        due_date: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10),
        payment_status: 'paid',
        notes: 'Sudah lunas 100%.',
      },
      {
        id: 'bg-5',
        wedding_id: 'demo-wedding-1',
        item_name: 'Make Up Artist (MUA) & Gaun Pengantin + Orang Tua',
        category: 'Wedding Attire & Makeup',
        planned_cost: 18000000,
        actual_cost: 17500000,
        deposit_paid: 5000000,
        due_date: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
        payment_status: 'deposit_paid',
        notes: 'DP booking tanggal.',
      },
      {
        id: 'bg-6',
        wedding_id: 'demo-wedding-1',
        item_name: 'Undangan Cetak & Digital RSVP Platform',
        category: 'Invitations & Stationery',
        planned_cost: 4500000,
        actual_cost: 4000000,
        deposit_paid: 2000000,
        due_date: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
        payment_status: 'deposit_paid',
        notes: 'Proses cetak 200 hardcopy.',
      },
    ],
    guests: [
      {
        id: 'gst-1',
        wedding_id: 'demo-wedding-1',
        name: 'Bpk. Ir. Hendra Gunawan & Istri',
        contact: '081234567890',
        side: 'bride',
        invitation_status: 'delivered',
        rsvp_status: 'attending',
        attendees_count: 2,
        meal_preference: 'Normal / Halal',
        notes: 'Keluarga besar paman pihak wanita, meja VIP 1.',
      },
      {
        id: 'gst-2',
        wedding_id: 'demo-wedding-1',
        name: 'Dimas Aditya (Bestman)',
        contact: '081398765432',
        side: 'groom',
        invitation_status: 'sent',
        rsvp_status: 'attending',
        attendees_count: 1,
        meal_preference: 'Normal',
        notes: 'Pendamping pengantin pria.',
      },
      {
        id: 'gst-3',
        wedding_id: 'demo-wedding-1',
        name: 'dr. Ratna Suminar, Sp.A',
        contact: '081122334455',
        side: 'bride',
        invitation_status: 'sent',
        rsvp_status: 'pending',
        attendees_count: 2,
        meal_preference: 'Vegetarian',
        notes: 'Teman alumni kedokteran ibu Sarah.',
      },
      {
        id: 'gst-4',
        wedding_id: 'demo-wedding-1',
        name: 'Budi Santoso & Partner',
        contact: '085711223344',
        side: 'both',
        invitation_status: 'not_sent',
        rsvp_status: 'pending',
        attendees_count: 2,
        meal_preference: 'Normal',
        notes: 'Kolega kantor FinAgenda.',
      },
      {
        id: 'gst-5',
        wedding_id: 'demo-wedding-1',
        name: 'Prof. Bambang Sudiro',
        contact: '081688990011',
        side: 'groom',
        invitation_status: 'delivered',
        rsvp_status: 'declined',
        attendees_count: 1,
        meal_preference: 'Normal',
        notes: 'Sedang bertugas simposium di luar negeri, titip kado.',
      },
    ],
    vendors: [
      {
        id: 'vnd-1',
        wedding_id: 'demo-wedding-1',
        name: 'Grand Ballroom Mulia',
        category: 'Venue & Ceremony',
        contact_person: 'Ibu Maya (Event Manager)',
        phone: '08119988776',
        email: 'events@hotelmulia.example.com',
        quoted_price: 45000000,
        booking_status: 'booked',
        deposit_amount: 20000000,
        remaining_balance: 25000000,
        contract_ref: 'CTR-MULIA-2026-089',
        follow_up_date: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
        notes: 'Termasuk 2 kamar executive untuk pengantin & keluarga.',
      },
      {
        id: 'vnd-2',
        wedding_id: 'demo-wedding-1',
        name: 'Lumina Photography & Cinema',
        category: 'Photography & Videography',
        contact_person: 'Mas Bayu (Lead Director)',
        phone: '081233445566',
        email: 'contact@luminaphotos.example.com',
        quoted_price: 15000000,
        booking_status: 'booked',
        deposit_amount: 15000000,
        remaining_balance: 0,
        contract_ref: 'LUM-WED-2026-44',
        follow_up_date: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
        notes: '3 fotografer, 2 videografer, 1 operator drone.',
      },
      {
        id: 'vnd-3',
        wedding_id: 'demo-wedding-1',
        name: 'Dian MUA & Sanggar Rias Lestari',
        category: 'Wedding Attire & Makeup',
        contact_person: 'Mba Dian',
        phone: '081987654321',
        email: 'dianmua@example.com',
        quoted_price: 17500000,
        booking_status: 'booked',
        deposit_amount: 5000000,
        remaining_balance: 12500000,
        contract_ref: 'MUA-DL-2026-12',
        follow_up_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        notes: 'Rias akad, resepsi, touch up, dan 2 pasang ibu/bapak.',
      },
      {
        id: 'vnd-4',
        wedding_id: 'demo-wedding-1',
        name: 'Botanica Flora Decor',
        category: 'Decoration & Flowers',
        contact_person: 'Pak Andy',
        phone: '085612347890',
        email: 'hello@botanicaflora.example.com',
        quoted_price: 24000000,
        booking_status: 'in_discussion',
        deposit_amount: 10000000,
        remaining_balance: 14000000,
        contract_ref: 'DEC-BOT-991',
        follow_up_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
        notes: 'Revisi sketsa pelaminan konsep garden fairy lights.',
      },
    ],
    timelines: [
      {
        id: 'tml-1',
        wedding_id: 'demo-wedding-1',
        title: 'Technical Meeting & Food Tasting Katering',
        category: 'meeting',
        event_date: new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10),
        start_time: '14:00',
        end_time: '16:30',
        location: 'Restoran Prima Rasa Central',
        status: 'upcoming',
        notes: 'Dihadiri kedua calon mempelai dan perwakilan orang tua.',
      },
      {
        id: 'tml-2',
        wedding_id: 'demo-wedding-1',
        title: 'Fitting Baju Pengantin & Orang Tua',
        category: 'fitting',
        event_date: new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10),
        start_time: '10:00',
        end_time: '13:00',
        location: 'Sanggar Rias Lestari Kebayoran',
        status: 'upcoming',
        notes: 'Bawa sepatu hak tinggi yang akan dipakai hari-H.',
      },
      {
        id: 'tml-3',
        wedding_id: 'demo-wedding-1',
        title: 'Jatuh Tempo Pelunasan DP Venue H-90',
        category: 'payment',
        event_date: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
        start_time: '17:00',
        location: 'Bank Transfer Rekening Hotel Mulia',
        status: 'upcoming',
        notes: 'Nominal pelunasan termin ke-2 Rp 15.000.000.',
      },
      {
        id: 'tml-4',
        wedding_id: 'demo-wedding-1',
        title: 'Gladi Bersih & Briefing Wedding Organizer (H-1)',
        category: 'rehearsal',
        event_date: new Date(futureDate.getTime() - 86400000).toISOString().slice(0, 10),
        start_time: '19:00',
        end_time: '21:00',
        location: 'Grand Ballroom Hotel Mulia',
        status: 'upcoming',
        notes: 'Seluruh keluarga inti, MC, dan koordinator acara wajib hadir.',
      },
      {
        id: 'tml-5',
        wedding_id: 'demo-wedding-1',
        title: 'HARI-H: Akad Nikah Khidmat & Resepsi Pernikahan ðŸŽ‰',
        category: 'ceremony',
        event_date: dateStr.slice(0, 10),
        start_time: '08:00',
        end_time: '14:00',
        location: 'Masjid Al-Ikhlas (Akad) & Grand Ballroom (Resepsi)',
        status: 'upcoming',
        notes: 'Akad jam 08:30 - 10:00 WIB, Resepsi jam 11:00 - 14:00 WIB.',
      },
    ],
  };

  return {
    wedding: starterWedding,
    stats: calculateWeddingStats(starterWedding),
  };
}

// Local storage helpers
function loadLocalWedding(): WeddingOverviewData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.wedding) {
        parsed.stats = calculateWeddingStats(parsed.wedding);
        return parsed;
      }
    }
  } catch {}
  return null;
}

function saveLocalWedding(data: WeddingOverviewData): void {
  if (typeof window === 'undefined') return;
  try {
    data.stats = calculateWeddingStats(data.wedding);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export const weddingApi = {
  async getWedding(): Promise<WeddingOverviewData | null> {
    try {
      const res = await apiClient.get('/wedding');
      if (res.data?.data?.wedding) {
        const liveData: WeddingOverviewData = res.data.data;
        saveLocalWedding(liveData);
        return liveData;
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
      return null;
    } catch {
      // Fallback ke local storage jika server offline/error
      return loadLocalWedding();
    }
  },

  async createWedding(payload: {
    title: string;
    bride_name: string;
    groom_name: string;
    wedding_date: string;
    venue_name?: string;
    total_budget?: number;
    notes?: string;
    seed_template?: boolean;
  }): Promise<WeddingOverviewData | null> {
    await apiClient.post('/wedding', payload);
    return await this.getWedding();
  },

  async updateWedding(wedding: Wedding): Promise<WeddingOverviewData> {
    try {
      await apiClient.put('/wedding', wedding);
      const live = await this.getWedding();
      if (live) return live;
    } catch {
      // Fallback offline
    }
    const updatedData = { wedding, stats: calculateWeddingStats(wedding) };
    saveLocalWedding(updatedData);
    return updatedData;
  },

  async deleteWedding(id: string): Promise<WeddingOverviewData | null> {
    await apiClient.delete(`/wedding/${id}`);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    return await this.getWedding();
  },

  async getExistingWedding(): Promise<WeddingOverviewData> {
    const live = await this.getWedding();
    if (live) return live;
    const cached = loadLocalWedding();
    if (cached) return cached;
    return getStarterWeddingData();
  },

  // --- Checklist ---
  async addChecklist(weddingId: string, item: Omit<WeddingChecklist, 'id' | 'wedding_id'>): Promise<WeddingOverviewData> {
    try {
      await apiClient.post('/wedding/checklists', { ...item, wedding_id: weddingId });
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      const newItem: WeddingChecklist = {
        ...item,
        id: `chk-${Date.now()}`,
        wedding_id: weddingId,
      };
      data.wedding.checklists = [newItem, ...(data.wedding.checklists || [])];
      saveLocalWedding(data);
      return data;
    }
  },

  async updateChecklist(item: WeddingChecklist): Promise<WeddingOverviewData> {
    try {
      await apiClient.put(`/wedding/checklists/${item.id}`, item);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.checklists = (data.wedding.checklists || []).map((c) => (c.id === item.id ? item : c));
      saveLocalWedding(data);
      return data;
    }
  },

  async deleteChecklist(id: string, weddingId: string): Promise<WeddingOverviewData> {
    try {
      await apiClient.delete(`/wedding/checklists/${id}?wedding_id=${weddingId}`);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.checklists = (data.wedding.checklists || []).filter((c) => c.id !== id);
      saveLocalWedding(data);
      return data;
    }
  },

  // --- Budget ---
  async addBudget(weddingId: string, item: Omit<WeddingBudget, 'id' | 'wedding_id'>): Promise<WeddingOverviewData> {
    try {
      await apiClient.post('/wedding/budgets', { ...item, wedding_id: weddingId });
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      const newItem: WeddingBudget = {
        ...item,
        id: `bg-${Date.now()}`,
        wedding_id: weddingId,
      };
      data.wedding.budgets = [newItem, ...(data.wedding.budgets || [])];
      saveLocalWedding(data);
      return data;
    }
  },

  async updateBudget(item: WeddingBudget): Promise<WeddingOverviewData> {
    try {
      await apiClient.put(`/wedding/budgets/${item.id}`, item);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.budgets = (data.wedding.budgets || []).map((b) => (b.id === item.id ? item : b));
      saveLocalWedding(data);
      return data;
    }
  },

  async deleteBudget(id: string, weddingId: string): Promise<WeddingOverviewData> {
    try {
      await apiClient.delete(`/wedding/budgets/${id}?wedding_id=${weddingId}`);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.budgets = (data.wedding.budgets || []).filter((b) => b.id !== id);
      saveLocalWedding(data);
      return data;
    }
  },

  // --- Guests ---
  async addGuest(weddingId: string, item: Omit<WeddingGuest, 'id' | 'wedding_id'>): Promise<WeddingOverviewData> {
    try {
      await apiClient.post('/wedding/guests', { ...item, wedding_id: weddingId });
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      const newItem: WeddingGuest = {
        ...item,
        id: `gst-${Date.now()}`,
        wedding_id: weddingId,
      };
      data.wedding.guests = [newItem, ...(data.wedding.guests || [])];
      saveLocalWedding(data);
      return data;
    }
  },

  async updateGuest(item: WeddingGuest): Promise<WeddingOverviewData> {
    try {
      await apiClient.put(`/wedding/guests/${item.id}`, item);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.guests = (data.wedding.guests || []).map((g) => (g.id === item.id ? item : g));
      saveLocalWedding(data);
      return data;
    }
  },

  async deleteGuest(id: string, weddingId: string): Promise<WeddingOverviewData> {
    try {
      await apiClient.delete(`/wedding/guests/${id}?wedding_id=${weddingId}`);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.guests = (data.wedding.guests || []).filter((g) => g.id !== id);
      saveLocalWedding(data);
      return data;
    }
  },

  // --- Vendors ---
  async addVendor(weddingId: string, item: Omit<WeddingVendor, 'id' | 'wedding_id'>): Promise<WeddingOverviewData> {
    try {
      await apiClient.post('/wedding/vendors', { ...item, wedding_id: weddingId });
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      const newItem: WeddingVendor = {
        ...item,
        id: `vnd-${Date.now()}`,
        wedding_id: weddingId,
      };
      data.wedding.vendors = [newItem, ...(data.wedding.vendors || [])];
      saveLocalWedding(data);
      return data;
    }
  },

  async updateVendor(item: WeddingVendor): Promise<WeddingOverviewData> {
    try {
      await apiClient.put(`/wedding/vendors/${item.id}`, item);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.vendors = (data.wedding.vendors || []).map((v) => (v.id === item.id ? item : v));
      saveLocalWedding(data);
      return data;
    }
  },

  async deleteVendor(id: string, weddingId: string): Promise<WeddingOverviewData> {
    try {
      await apiClient.delete(`/wedding/vendors/${id}?wedding_id=${weddingId}`);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.vendors = (data.wedding.vendors || []).filter((v) => v.id !== id);
      saveLocalWedding(data);
      return data;
    }
  },

  // --- Timelines ---
  async addTimeline(weddingId: string, item: Omit<WeddingTimelineEvent, 'id' | 'wedding_id'>): Promise<WeddingOverviewData> {
    try {
      await apiClient.post('/wedding/timelines', { ...item, wedding_id: weddingId });
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      const newItem: WeddingTimelineEvent = {
        ...item,
        id: `tml-${Date.now()}`,
        wedding_id: weddingId,
      };
      data.wedding.timelines = [newItem, ...(data.wedding.timelines || [])];
      saveLocalWedding(data);
      return data;
    }
  },

  async updateTimeline(item: WeddingTimelineEvent): Promise<WeddingOverviewData> {
    try {
      await apiClient.put(`/wedding/timelines/${item.id}`, item);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.timelines = (data.wedding.timelines || []).map((t) => (t.id === item.id ? item : t));
      saveLocalWedding(data);
      return data;
    }
  },

  async deleteTimeline(id: string, weddingId: string): Promise<WeddingOverviewData> {
    try {
      await apiClient.delete(`/wedding/timelines/${id}?wedding_id=${weddingId}`);
      return await this.getExistingWedding();
    } catch {
      const data = await this.getExistingWedding();
      data.wedding.timelines = (data.wedding.timelines || []).filter((t) => t.id !== id);
      saveLocalWedding(data);
      return data;
    }
  },
};
