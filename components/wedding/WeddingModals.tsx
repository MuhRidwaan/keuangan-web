'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { CHECKLIST_CATEGORIES } from './WeddingChecklistTab';

// 1. Edit Wedding Modal
interface EditWeddingModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: {
    title: string;
    bride_name: string;
    groom_name: string;
    wedding_date: string;
    venue_name: string;
    total_budget: string;
    notes: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSave: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export const EditWeddingModal: React.FC<EditWeddingModalProps> = ({
  isOpen,
  onClose,
  formData,
  setFormData,
  onSave,
  isSaving,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ubah Informasi Pernikahan">
      <form onSubmit={onSave} className="space-y-4">
        <Input
          label="Judul Acara Pernikahan"
          placeholder="Contoh: The Wedding of Sarah & Rizky"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Nama Pengantin Wanita"
            placeholder="Sarah Amanda"
            value={formData.bride_name}
            onChange={(e) => setFormData({ ...formData, bride_name: e.target.value })}
            required
          />
          <Input
            label="Nama Pengantin Pria"
            placeholder="Rizky Pratama"
            value={formData.groom_name}
            onChange={(e) => setFormData({ ...formData, groom_name: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="date"
            label="Tanggal Hari-H"
            value={formData.wedding_date}
            onChange={(e) => setFormData({ ...formData, wedding_date: e.target.value })}
            required
          />
          <Input
            type="number"
            label="Total Anggaran (IDR)"
            placeholder="150000000"
            value={formData.total_budget}
            onChange={(e) => setFormData({ ...formData, total_budget: e.target.value })}
            required
          />
        </div>
        <Input
          label="Lokasi / Venue Acara"
          placeholder="Grand Ballroom Hotel Mulia & Masjid Al-Ikhlas"
          value={formData.venue_name}
          onChange={(e) => setFormData({ ...formData, venue_name: e.target.value })}
        />
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Catatan / Konsep Acara
          </label>
          <textarea
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            rows={3}
            placeholder="Tema dekorasi, busana, atau pesan khusus..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSaving} className="bg-amber-600 hover:bg-amber-500">
            Simpan Perubahan
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// 2. Checklist Modal
interface ChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  formData: {
    title: string;
    description: string;
    category: string;
    due_date: string;
    priority: string;
    status: string;
    estimated_cost: string;
    notes: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSave: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export const ChecklistModal: React.FC<ChecklistModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  formData,
  setFormData,
  onSave,
  isSaving,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Ubah Tugas Checklist' : 'Tambah Tugas Checklist Baru'}>
      <form onSubmit={onSave} className="space-y-4">
        <Input
          label="Judul Tugas Persiapan"
          placeholder="Contoh: Booking Venue & Bayar DP"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Kategori"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={CHECKLIST_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Prioritas"
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            options={[
              { value: 'high', label: 'Tinggi (High)' },
              { value: 'medium', label: 'Sedang (Medium)' },
              { value: 'low', label: 'Rendah (Low)' },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="date"
            label="Target Selesai (Due Date)"
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
          />
          <Input
            type="number"
            label="Estimasi Biaya (Opsional)"
            placeholder="0"
            value={formData.estimated_cost}
            onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
          />
        </div>
        <Select
          label="Status Pengerjaan"
          value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          options={[
            { value: 'pending', label: 'Belum Dimulai (Pending)' },
            { value: 'in_progress', label: 'Sedang Dikerjakan (In Progress)' },
            { value: 'completed', label: 'Sudah Selesai (Completed)' },
          ]}
        />
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Deskripsi / Catatan Tugas
          </label>
          <textarea
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 px-4 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-amber-500 focus:outline-none"
            rows={2}
            placeholder="Rincian checklist, syarat, PIC..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSaving} className="bg-amber-600 hover:bg-amber-500">
            {isEdit ? 'Perbarui Tugas' : 'Simpan Tugas'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// 3. Budget Modal
interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  formData: {
    item_name: string;
    category: string;
    planned_cost: string;
    actual_cost: string;
    deposit_paid: string;
    due_date: string;
    payment_status: string;
    notes: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSave: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  formData,
  setFormData,
  onSave,
  isSaving,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Ubah Pengeluaran Wedding' : 'Catat Pengeluaran Wedding Baru'}>
      <form onSubmit={onSave} className="space-y-4">
        <Input
          label="Nama Pos / Vendor Pengeluaran"
          placeholder="Contoh: Katering Prima Rasa (800 Pax)"
          value={formData.item_name}
          onChange={(e) => setFormData({ ...formData, item_name: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Kategori"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={CHECKLIST_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Status Pembayaran"
            value={formData.payment_status}
            onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })}
            options={[
              { value: 'unpaid', label: 'Belum Dibayar (Unpaid)' },
              { value: 'deposit_paid', label: 'DP Terbayar (Deposit)' },
              { value: 'paid', label: 'Lunas Penuh (Paid)' },
            ]}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Input
            type="number"
            label="Rencana Biaya (IDR)"
            placeholder="0"
            value={formData.planned_cost}
            onChange={(e) => setFormData({ ...formData, planned_cost: e.target.value })}
            required
          />
          <Input
            type="number"
            label="Biaya Aktual (IDR)"
            placeholder="0"
            value={formData.actual_cost}
            onChange={(e) => setFormData({ ...formData, actual_cost: e.target.value })}
            required
          />
          <Input
            type="number"
            label="DP Terbayar (IDR)"
            placeholder="0"
            value={formData.deposit_paid}
            onChange={(e) => setFormData({ ...formData, deposit_paid: e.target.value })}
          />
        </div>
        <Input
          type="date"
          label="Jatuh Tempo Pembayaran"
          value={formData.due_date}
          onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
        />
        <Input
          label="Catatan Pembayaran (Opsional)"
          placeholder="Nomor rekening, termin kedua, garansi..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSaving} className="bg-emerald-600 hover:bg-emerald-500">
            {isEdit ? 'Perbarui Biaya' : 'Simpan Biaya'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// 4. Guest Modal
interface GuestModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  formData: {
    name: string;
    contact: string;
    side: string;
    invitation_status: string;
    rsvp_status: string;
    attendees_count: number;
    meal_preference: string;
    notes: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSave: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export const GuestModal: React.FC<GuestModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  formData,
  setFormData,
  onSave,
  isSaving,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Ubah Data Tamu' : 'Tambah Tamu Undangan'}>
      <form onSubmit={onSave} className="space-y-4">
        <Input
          label="Nama Lengkap Tamu"
          placeholder="Contoh: Bpk. Ir. Hendra Gunawan & Istri"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Nomor WhatsApp / Kontak"
            placeholder="08123456789"
            value={formData.contact}
            onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
          />
          <Select
            label="Pihak Keluarga"
            value={formData.side}
            onChange={(e) => setFormData({ ...formData, side: e.target.value })}
            options={[
              { value: 'bride', label: 'Mempelai Wanita (Bride)' },
              { value: 'groom', label: 'Mempelai Pria (Groom)' },
              { value: 'both', label: 'Sahabat / Kolega Bersama' },
            ]}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Select
            label="Status Undangan"
            value={formData.invitation_status}
            onChange={(e) => setFormData({ ...formData, invitation_status: e.target.value })}
            options={[
              { value: 'not_sent', label: 'Belum Dikirim' },
              { value: 'sent', label: 'Sudah Dikirim' },
              { value: 'delivered', label: 'Terkirim / Diterima' },
            ]}
          />
          <Select
            label="Status RSVP"
            value={formData.rsvp_status}
            onChange={(e) => setFormData({ ...formData, rsvp_status: e.target.value })}
            options={[
              { value: 'pending', label: 'Menunggu (Pending)' },
              { value: 'attending', label: 'Hadir (Attending)' },
              { value: 'declined', label: 'Batal (Declined)' },
            ]}
          />
          <Input
            type="number"
            min={1}
            label="Jumlah Hadir (Pax)"
            value={formData.attendees_count}
            onChange={(e) => setFormData({ ...formData, attendees_count: parseInt(e.target.value) || 1 })}
            required
          />
        </div>
        <Input
          label="Preferensi Makanan"
          placeholder="Normal, Vegetarian, Bebas Alergen, Halal..."
          value={formData.meal_preference}
          onChange={(e) => setFormData({ ...formData, meal_preference: e.target.value })}
        />
        <Input
          label="Catatan Khusus (Opsional)"
          placeholder="Meja VIP, perwakilan keluarga, titip amplop..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSaving} className="bg-indigo-600 hover:bg-indigo-500">
            {isEdit ? 'Perbarui Tamu' : 'Simpan Tamu'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// 5. Vendor Modal
interface VendorModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  formData: {
    name: string;
    category: string;
    contact_person: string;
    phone: string;
    email: string;
    quoted_price: string;
    booking_status: string;
    deposit_amount: string;
    contract_ref: string;
    follow_up_date: string;
    notes: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSave: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export const VendorModal: React.FC<VendorModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  formData,
  setFormData,
  onSave,
  isSaving,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Ubah Data Vendor' : 'Tambah Vendor Rekanan Baru'}>
      <form onSubmit={onSave} className="space-y-4">
        <Input
          label="Nama Vendor / Rekanan"
          placeholder="Contoh: Grand Ballroom Hotel Mulia"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Kategori Vendor"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={CHECKLIST_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Status Booking"
            value={formData.booking_status}
            onChange={(e) => setFormData({ ...formData, booking_status: e.target.value })}
            options={[
              { value: 'in_discussion', label: 'Tahap Diskusi (In Discussion)' },
              { value: 'quoted', label: 'Penawaran Diterima (Quoted)' },
              { value: 'booked', label: 'Resmi Booking (Booked / DP)' },
              { value: 'completed', label: 'Pekerjaan Selesai (Completed)' },
              { value: 'cancelled', label: 'Dibatalkan (Cancelled)' },
            ]}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Input
            label="Person in Charge (PIC)"
            placeholder="Ibu Maya"
            value={formData.contact_person}
            onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
          />
          <Input
            label="Nomor Telepon / WA"
            placeholder="0811998877"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label="Email"
            placeholder="event@hotel.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            label="Harga Penawaran / Kontrak (IDR)"
            placeholder="0"
            value={formData.quoted_price}
            onChange={(e) => setFormData({ ...formData, quoted_price: e.target.value })}
            required
          />
          <Input
            type="number"
            label="DP Yang Sudah Dibayar (IDR)"
            placeholder="0"
            value={formData.deposit_amount}
            onChange={(e) => setFormData({ ...formData, deposit_amount: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Nomor Referensi Kontrak"
            placeholder="CTR-2026-001"
            value={formData.contract_ref}
            onChange={(e) => setFormData({ ...formData, contract_ref: e.target.value })}
          />
          <Input
            type="date"
            label="Tanggal Follow-up Berikutnya"
            value={formData.follow_up_date}
            onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
          />
        </div>
        <Input
          label="Catatan Tambahan (Opsional)"
          placeholder="Rincian paket, ketentuan revisi..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSaving} className="bg-amber-600 hover:bg-amber-500">
            {isEdit ? 'Perbarui Vendor' : 'Simpan Vendor'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// 6. Timeline Modal
interface TimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEdit: boolean;
  formData: {
    title: string;
    category: string;
    event_date: string;
    start_time: string;
    end_time: string;
    location: string;
    status: string;
    notes: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  onSave: (e: React.FormEvent) => void;
  isSaving: boolean;
}

export const TimelineModal: React.FC<TimelineModalProps> = ({
  isOpen,
  onClose,
  isEdit,
  formData,
  setFormData,
  onSave,
  isSaving,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Ubah Jadwal Acara' : 'Tambah Jadwal / Agenda Acara'}>
      <form onSubmit={onSave} className="space-y-4">
        <Input
          label="Judul Jadwal / Agenda"
          placeholder="Contoh: Fitting Baju Pengantin & Orang Tua"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Kategori Agenda"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={[
              { value: 'task', label: 'Tugas Persiapan (Task)' },
              { value: 'meeting', label: 'Meeting Vendor' },
              { value: 'fitting', label: 'Fitting Gaun / Busana' },
              { value: 'payment', label: 'Jatuh Tempo Pembayaran' },
              { value: 'rehearsal', label: 'Gladi Bersih (Rehearsal)' },
              { value: 'ceremony', label: 'Akad Nikah / Resepsi (Hari-H)' },
              { value: 'appointment', label: 'Janji Temu Keluarga' },
            ]}
          />
          <Input
            type="date"
            label="Tanggal Agenda"
            value={formData.event_date}
            onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            type="time"
            label="Waktu Mulai"
            value={formData.start_time}
            onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
          />
          <Input
            type="time"
            label="Waktu Selesai (Opsional)"
            value={formData.end_time}
            onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
          />
        </div>
        <Input
          label="Lokasi / Tempat"
          placeholder="Sanggar Rias Lestari / Hotel Mulia"
          value={formData.location}
          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
        />
        <Input
          label="Catatan Jadwal (Opsional)"
          placeholder="Perlengkapan yang dibawa, PIC..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button type="submit" isLoading={isSaving} className="bg-rose-600 hover:bg-rose-500">
            {isEdit ? 'Perbarui Jadwal' : 'Simpan Jadwal'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// 7. Delete Confirm Modal
interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  itemName: string;
  onConfirm: () => void;
  isDeleting: boolean;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  title,
  itemName,
  onConfirm,
  isDeleting,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Apakah Anda yakin ingin menghapus <span className="font-bold text-slate-900 dark:text-slate-100">"{itemName}"</span>?
          Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose} disabled={isDeleting}>
            Batal
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={isDeleting}>
            Hapus Sekarang
          </Button>
        </div>
      </div>
    </Modal>
  );
};
