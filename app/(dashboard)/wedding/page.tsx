'use client';

import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Wallet,
  Users,
  Building2,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';
import { PageSkeleton } from '@/components/ui/Skeleton';
import {
  Wedding,
  WeddingStats,
  WeddingOverviewData,
  WeddingChecklist,
  WeddingBudget,
  WeddingGuest,
  WeddingVendor,
  WeddingTimelineEvent,
} from '@/lib/types';
import { weddingApi } from '@/lib/wedding-api';
import { WeddingHeader } from '@/components/wedding/WeddingHeader';
import { WeddingDashboardTab } from '@/components/wedding/WeddingDashboardTab';
import { WeddingChecklistTab } from '@/components/wedding/WeddingChecklistTab';
import { WeddingBudgetTab } from '@/components/wedding/WeddingBudgetTab';
import { WeddingGuestsTab } from '@/components/wedding/WeddingGuestsTab';
import { WeddingVendorsTab } from '@/components/wedding/WeddingVendorsTab';
import { WeddingTimelineTab } from '@/components/wedding/WeddingTimelineTab';
import {
  EditWeddingModal,
  ChecklistModal,
  BudgetModal,
  GuestModal,
  VendorModal,
  TimelineModal,
  DeleteConfirmModal,
} from '@/components/wedding/WeddingModals';

type TabKey = 'overview' | 'checklist' | 'budget' | 'guests' | 'vendors' | 'timeline';

export default function WeddingPlannerPage() {
  const { toast } = useToast();
  const [data, setData] = useState<WeddingOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [isSaving, setIsSaving] = useState(false);

  // Modals state
  const [isEditWeddingOpen, setIsEditWeddingOpen] = useState(false);
  const [weddingForm, setWeddingForm] = useState({
    title: '',
    bride_name: '',
    groom_name: '',
    wedding_date: '',
    venue_name: '',
    total_budget: '',
    notes: '',
  });

  // Checklist modal state
  const [isChecklistModalOpen, setIsChecklistModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<WeddingChecklist | null>(null);
  const [checklistForm, setChecklistForm] = useState({
    title: '',
    description: '',
    category: 'Venue & Ceremony',
    due_date: '',
    priority: 'medium',
    status: 'pending',
    estimated_cost: '',
    notes: '',
  });

  // Budget modal state
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<WeddingBudget | null>(null);
  const [budgetForm, setBudgetForm] = useState({
    item_name: '',
    category: 'Venue & Ceremony',
    planned_cost: '',
    actual_cost: '',
    deposit_paid: '',
    due_date: '',
    payment_status: 'unpaid',
    notes: '',
  });

  // Guest modal state
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<WeddingGuest | null>(null);
  const [guestForm, setGuestForm] = useState({
    name: '',
    contact: '',
    side: 'both',
    invitation_status: 'not_sent',
    rsvp_status: 'pending',
    attendees_count: 1,
    meal_preference: '',
    notes: '',
  });

  // Vendor modal state
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<WeddingVendor | null>(null);
  const [vendorForm, setVendorForm] = useState({
    name: '',
    category: 'Venue & Ceremony',
    contact_person: '',
    phone: '',
    email: '',
    quoted_price: '',
    booking_status: 'in_discussion',
    deposit_amount: '',
    contract_ref: '',
    follow_up_date: '',
    notes: '',
  });

  // Timeline modal state
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);
  const [editingTimeline, setEditingTimeline] = useState<WeddingTimelineEvent | null>(null);
  const [timelineForm, setTimelineForm] = useState({
    title: '',
    category: 'task',
    event_date: '',
    start_time: '',
    end_time: '',
    location: '',
    status: 'upcoming',
    notes: '',
  });

  // Delete confirm modal state
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    title: string;
    itemName: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    itemName: '',
    onConfirm: () => {},
  });

  useEffect(() => {
    fetchWedding();
  }, []);

  const fetchWedding = async () => {
    setLoading(true);
    try {
      const res = await weddingApi.getWedding();
      setData(res);
      if (res?.wedding) {
        setWeddingForm({
          title: res.wedding.title || '',
          bride_name: res.wedding.bride_name || '',
          groom_name: res.wedding.groom_name || '',
          wedding_date: res.wedding.wedding_date?.slice(0, 10) || '',
          venue_name: res.wedding.venue_name || '',
          total_budget: (res.wedding.total_budget || 0).toString(),
          notes: res.wedding.notes || '',
        });
      }
    } catch {
      toast('error', 'Gagal memuat data Wedding Planner');
    } finally {
      setLoading(false);
    }
  };

  // --- Handlers: Wedding Project Details ---
  const handleOpenEditWedding = () => {
    if (data?.wedding) {
      setWeddingForm({
        title: data.wedding.title || '',
        bride_name: data.wedding.bride_name || '',
        groom_name: data.wedding.groom_name || '',
        wedding_date: data.wedding.wedding_date?.slice(0, 10) || '',
        venue_name: data.wedding.venue_name || '',
        total_budget: (data.wedding.total_budget || 0).toString(),
        notes: data.wedding.notes || '',
      });
    }
    setIsEditWeddingOpen(true);
  };

  const handleSaveWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.wedding) return;
    setIsSaving(true);
    try {
      const updated = {
        ...data.wedding,
        title: weddingForm.title,
        bride_name: weddingForm.bride_name,
        groom_name: weddingForm.groom_name,
        wedding_date: new Date(weddingForm.wedding_date).toISOString(),
        venue_name: weddingForm.venue_name,
        total_budget: parseFloat(weddingForm.total_budget) || 0,
        notes: weddingForm.notes,
      };
      const res = await weddingApi.updateWedding(updated);
      setData(res);
      setIsEditWeddingOpen(false);
      toast('success', 'Informasi pernikahan berhasil diperbarui');
    } catch {
      toast('error', 'Gagal memperbarui informasi pernikahan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWedding = () => {
    if (!data?.wedding) return;
    setDeleteModal({
      isOpen: true,
      title: 'Hapus Project Wedding Planner',
      itemName: data.wedding.title || `${data.wedding.bride_name} & ${data.wedding.groom_name}`,
      onConfirm: async () => {
        try {
          const res = await weddingApi.deleteWedding(data.wedding.id);
          setData(res);
          setDeleteModal((prev) => ({ ...prev, isOpen: false }));
          toast('success', 'Project Wedding Planner berhasil dihapus');
        } catch {
          toast('error', 'Gagal menghapus Wedding Planner (hanya owner yang dapat menghapus)');
        }
      },
    });
  };

  // --- Handlers: Checklist ---
  const handleOpenAddTask = () => {
    setEditingTask(null);
    setChecklistForm({
      title: '',
      description: '',
      category: 'Venue & Ceremony',
      due_date: new Date().toISOString().slice(0, 10),
      priority: 'medium',
      status: 'pending',
      estimated_cost: '',
      notes: '',
    });
    setIsChecklistModalOpen(true);
  };

  const handleOpenEditTask = (task: WeddingChecklist) => {
    setEditingTask(task);
    setChecklistForm({
      title: task.title,
      description: task.description || '',
      category: task.category,
      due_date: task.due_date?.slice(0, 10) || '',
      priority: task.priority,
      status: task.status,
      estimated_cost: task.estimated_cost ? task.estimated_cost.toString() : '',
      notes: task.notes || '',
    });
    setIsChecklistModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.wedding) return;
    setIsSaving(true);
    try {
      if (editingTask) {
        const updatedTask: WeddingChecklist = {
          ...editingTask,
          title: checklistForm.title,
          description: checklistForm.description,
          category: checklistForm.category,
          due_date: checklistForm.due_date || null,
          priority: checklistForm.priority as any,
          status: checklistForm.status as any,
          estimated_cost: checklistForm.estimated_cost ? parseFloat(checklistForm.estimated_cost) : null,
          notes: checklistForm.notes,
        };
        const res = await weddingApi.updateChecklist(updatedTask);
        setData(res);
        toast('success', 'Tugas berhasil diperbarui');
      } else {
        const res = await weddingApi.addChecklist(data.wedding.id, {
          title: checklistForm.title,
          description: checklistForm.description,
          category: checklistForm.category,
          due_date: checklistForm.due_date || null,
          priority: checklistForm.priority as any,
          status: checklistForm.status as any,
          estimated_cost: checklistForm.estimated_cost ? parseFloat(checklistForm.estimated_cost) : null,
          notes: checklistForm.notes,
        });
        setData(res);
        toast('success', 'Tugas baru berhasil ditambahkan');
      }
      setIsChecklistModalOpen(false);
    } catch {
      toast('error', 'Gagal menyimpan tugas');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleTask = async (task: WeddingChecklist) => {
    if (!data) return;
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    const updated = { ...task, status: newStatus as any };
    try {
      const res = await weddingApi.updateChecklist(updated);
      setData(res);
      toast('success', newStatus === 'completed' ? 'Tugas diselesaikan! 🎉' : 'Tugas dibuka kembali');
    } catch {
      toast('error', 'Gagal mengubah status tugas');
    }
  };

  const handleDeleteTask = (task: WeddingChecklist) => {
    if (!data?.wedding) return;
    setDeleteModal({
      isOpen: true,
      title: 'Hapus Tugas Checklist',
      itemName: task.title,
      onConfirm: async () => {
        setIsSaving(true);
        try {
          const res = await weddingApi.deleteChecklist(task.id, data.wedding.id);
          setData(res);
          setDeleteModal((prev) => ({ ...prev, isOpen: false }));
          toast('success', 'Tugas berhasil dihapus');
        } catch {
          toast('error', 'Gagal menghapus tugas');
        } finally {
          setIsSaving(false);
        }
      },
    });
  };

  // --- Handlers: Budget ---
  const handleOpenAddExpense = () => {
    setEditingBudget(null);
    setBudgetForm({
      item_name: '',
      category: 'Venue & Ceremony',
      planned_cost: '',
      actual_cost: '',
      deposit_paid: '',
      due_date: new Date().toISOString().slice(0, 10),
      payment_status: 'unpaid',
      notes: '',
    });
    setIsBudgetModalOpen(true);
  };

  const handleOpenEditExpense = (item: WeddingBudget) => {
    setEditingBudget(item);
    setBudgetForm({
      item_name: item.item_name,
      category: item.category,
      planned_cost: item.planned_cost.toString(),
      actual_cost: item.actual_cost.toString(),
      deposit_paid: item.deposit_paid.toString(),
      due_date: item.due_date?.slice(0, 10) || '',
      payment_status: item.payment_status,
      notes: item.notes || '',
    });
    setIsBudgetModalOpen(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.wedding) return;
    setIsSaving(true);
    try {
      const payload = {
        item_name: budgetForm.item_name,
        category: budgetForm.category,
        planned_cost: parseFloat(budgetForm.planned_cost) || 0,
        actual_cost: parseFloat(budgetForm.actual_cost) || 0,
        deposit_paid: parseFloat(budgetForm.deposit_paid) || 0,
        due_date: budgetForm.due_date || null,
        payment_status: budgetForm.payment_status as any,
        notes: budgetForm.notes,
      };

      if (editingBudget) {
        const res = await weddingApi.updateBudget({ ...editingBudget, ...payload });
        setData(res);
        toast('success', 'Biaya pengeluaran berhasil diperbarui');
      } else {
        const res = await weddingApi.addBudget(data.wedding.id, payload);
        setData(res);
        toast('success', 'Pos pengeluaran baru berhasil dicatat');
      }
      setIsBudgetModalOpen(false);
    } catch {
      toast('error', 'Gagal menyimpan pengeluaran');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteExpense = (item: WeddingBudget) => {
    if (!data?.wedding) return;
    setDeleteModal({
      isOpen: true,
      title: 'Hapus Pos Pengeluaran',
      itemName: item.item_name,
      onConfirm: async () => {
        setIsSaving(true);
        try {
          const res = await weddingApi.deleteBudget(item.id, data.wedding.id);
          setData(res);
          setDeleteModal((prev) => ({ ...prev, isOpen: false }));
          toast('success', 'Pos pengeluaran berhasil dihapus');
        } catch {
          toast('error', 'Gagal menghapus pos pengeluaran');
        } finally {
          setIsSaving(false);
        }
      },
    });
  };

  // --- Handlers: Guests ---
  const handleOpenAddGuest = () => {
    setEditingGuest(null);
    setGuestForm({
      name: '',
      contact: '',
      side: 'both',
      invitation_status: 'not_sent',
      rsvp_status: 'pending',
      attendees_count: 1,
      meal_preference: '',
      notes: '',
    });
    setIsGuestModalOpen(true);
  };

  const handleOpenEditGuest = (guest: WeddingGuest) => {
    setEditingGuest(guest);
    setGuestForm({
      name: guest.name,
      contact: guest.contact || '',
      side: guest.side,
      invitation_status: guest.invitation_status,
      rsvp_status: guest.rsvp_status,
      attendees_count: guest.attendees_count,
      meal_preference: guest.meal_preference || '',
      notes: guest.notes || '',
    });
    setIsGuestModalOpen(true);
  };

  const handleSaveGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.wedding) return;
    setIsSaving(true);
    try {
      const payload = {
        name: guestForm.name,
        contact: guestForm.contact,
        side: guestForm.side as any,
        invitation_status: guestForm.invitation_status as any,
        rsvp_status: guestForm.rsvp_status as any,
        attendees_count: guestForm.attendees_count,
        meal_preference: guestForm.meal_preference,
        notes: guestForm.notes,
      };

      if (editingGuest) {
        const res = await weddingApi.updateGuest({ ...editingGuest, ...payload });
        setData(res);
        toast('success', 'Data tamu berhasil diperbarui');
      } else {
        const res = await weddingApi.addGuest(data.wedding.id, payload);
        setData(res);
        toast('success', 'Tamu berhasil ditambahkan ke daftar');
      }
      setIsGuestModalOpen(false);
    } catch {
      toast('error', 'Gagal menyimpan tamu');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteGuest = (guest: WeddingGuest) => {
    if (!data?.wedding) return;
    setDeleteModal({
      isOpen: true,
      title: 'Hapus Tamu Undangan',
      itemName: guest.name,
      onConfirm: async () => {
        setIsSaving(true);
        try {
          const res = await weddingApi.deleteGuest(guest.id, data.wedding.id);
          setData(res);
          setDeleteModal((prev) => ({ ...prev, isOpen: false }));
          toast('success', 'Tamu berhasil dihapus dari daftar');
        } catch {
          toast('error', 'Gagal menghapus tamu');
        } finally {
          setIsSaving(false);
        }
      },
    });
  };

  // --- Handlers: Vendors ---
  const handleOpenAddVendor = () => {
    setEditingVendor(null);
    setVendorForm({
      name: '',
      category: 'Venue & Ceremony',
      contact_person: '',
      phone: '',
      email: '',
      quoted_price: '',
      booking_status: 'in_discussion',
      deposit_amount: '',
      contract_ref: '',
      follow_up_date: '',
      notes: '',
    });
    setIsVendorModalOpen(true);
  };

  const handleOpenEditVendor = (vendor: WeddingVendor) => {
    setEditingVendor(vendor);
    setVendorForm({
      name: vendor.name,
      category: vendor.category,
      contact_person: vendor.contact_person || '',
      phone: vendor.phone || '',
      email: vendor.email || '',
      quoted_price: vendor.quoted_price.toString(),
      booking_status: vendor.booking_status,
      deposit_amount: vendor.deposit_amount.toString(),
      contract_ref: vendor.contract_ref || '',
      follow_up_date: vendor.follow_up_date?.slice(0, 10) || '',
      notes: vendor.notes || '',
    });
    setIsVendorModalOpen(true);
  };

  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.wedding) return;
    setIsSaving(true);
    try {
      const qPrice = parseFloat(vendorForm.quoted_price) || 0;
      const dAmount = parseFloat(vendorForm.deposit_amount) || 0;
      const payload = {
        name: vendorForm.name,
        category: vendorForm.category,
        contact_person: vendorForm.contact_person,
        phone: vendorForm.phone,
        email: vendorForm.email,
        quoted_price: qPrice,
        booking_status: vendorForm.booking_status as any,
        deposit_amount: dAmount,
        remaining_balance: qPrice - dAmount,
        contract_ref: vendorForm.contract_ref,
        follow_up_date: vendorForm.follow_up_date || null,
        notes: vendorForm.notes,
      };

      if (editingVendor) {
        const res = await weddingApi.updateVendor({ ...editingVendor, ...payload });
        setData(res);
        toast('success', 'Data vendor berhasil diperbarui');
      } else {
        const res = await weddingApi.addVendor(data.wedding.id, payload);
        setData(res);
        toast('success', 'Vendor baru berhasil ditambahkan');
      }
      setIsVendorModalOpen(false);
    } catch {
      toast('error', 'Gagal menyimpan vendor');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteVendor = (vendor: WeddingVendor) => {
    if (!data?.wedding) return;
    setDeleteModal({
      isOpen: true,
      title: 'Hapus Vendor Rekanan',
      itemName: vendor.name,
      onConfirm: async () => {
        setIsSaving(true);
        try {
          const res = await weddingApi.deleteVendor(vendor.id, data.wedding.id);
          setData(res);
          setDeleteModal((prev) => ({ ...prev, isOpen: false }));
          toast('success', 'Vendor berhasil dihapus');
        } catch {
          toast('error', 'Gagal menghapus vendor');
        } finally {
          setIsSaving(false);
        }
      },
    });
  };

  // --- Handlers: Timelines ---
  const handleOpenAddTimeline = () => {
    setEditingTimeline(null);
    setTimelineForm({
      title: '',
      category: 'task',
      event_date: new Date().toISOString().slice(0, 10),
      start_time: '09:00',
      end_time: '12:00',
      location: '',
      status: 'upcoming',
      notes: '',
    });
    setIsTimelineModalOpen(true);
  };

  const handleOpenEditTimeline = (event: WeddingTimelineEvent) => {
    setEditingTimeline(event);
    setTimelineForm({
      title: event.title,
      category: event.category,
      event_date: event.event_date.slice(0, 10),
      start_time: event.start_time || '',
      end_time: event.end_time || '',
      location: event.location || '',
      status: event.status,
      notes: event.notes || '',
    });
    setIsTimelineModalOpen(true);
  };

  const handleSaveTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.wedding) return;
    setIsSaving(true);
    try {
      const payload = {
        title: timelineForm.title,
        category: timelineForm.category,
        event_date: timelineForm.event_date,
        start_time: timelineForm.start_time || null,
        end_time: timelineForm.end_time || null,
        location: timelineForm.location || null,
        status: timelineForm.status as any,
        notes: timelineForm.notes,
      };

      if (editingTimeline) {
        const res = await weddingApi.updateTimeline({ ...editingTimeline, ...payload });
        setData(res);
        toast('success', 'Jadwal berhasil diperbarui');
      } else {
        const res = await weddingApi.addTimeline(data.wedding.id, payload);
        setData(res);
        toast('success', 'Jadwal baru berhasil ditambahkan');
      }
      setIsTimelineModalOpen(false);
    } catch {
      toast('error', 'Gagal menyimpan jadwal');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleTimelineStatus = async (event: WeddingTimelineEvent) => {
    const newStatus = event.status === 'completed' ? 'upcoming' : 'completed';
    try {
      const res = await weddingApi.updateTimeline({ ...event, status: newStatus as any });
      setData(res);
      toast('success', newStatus === 'completed' ? 'Acara selesai terlaksana' : 'Acara dibuka kembali');
    } catch {
      toast('error', 'Gagal mengubah status jadwal');
    }
  };

  const handleDeleteTimeline = (event: WeddingTimelineEvent) => {
    if (!data?.wedding) return;
    setDeleteModal({
      isOpen: true,
      title: 'Hapus Jadwal Acara',
      itemName: event.title,
      onConfirm: async () => {
        setIsSaving(true);
        try {
          const res = await weddingApi.deleteTimeline(event.id, data.wedding.id);
          setData(res);
          setDeleteModal((prev) => ({ ...prev, isOpen: false }));
          toast('success', 'Jadwal berhasil dihapus');
        } catch {
          toast('error', 'Gagal menghapus jadwal');
        } finally {
          setIsSaving(false);
        }
      },
    });
  };

  const handleCreateWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await weddingApi.createWedding({
        title: weddingForm.title,
        bride_name: weddingForm.bride_name,
        groom_name: weddingForm.groom_name,
        wedding_date: new Date(weddingForm.wedding_date).toISOString(),
        venue_name: weddingForm.venue_name || undefined,
        total_budget: parseFloat(weddingForm.total_budget) || 0,
        notes: weddingForm.notes || undefined,
        seed_template: true,
      });
      setData(res);
      setIsEditWeddingOpen(false);
      toast('success', 'Project Wedding Planner berhasil dibuat');
    } catch {
      toast('error', 'Gagal membuat Project Wedding Planner');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  if (!data || !data.wedding) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 animate-in fade-in duration-300">
        <div className="glass-card rounded-3xl border border-amber-500/20 p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-amber-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold font-serif text-slate-900 dark:text-slate-100">
              Belum Ada Project Wedding Planner
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Mulai rencanakan pernikahan Anda: kelola checklist persiapan, anggaran, daftar tamu, vendor, hingga jadwal rundown acara.
            </p>
          </div>
          <button
            onClick={() => {
              setWeddingForm({
                title: '',
                bride_name: '',
                groom_name: '',
                wedding_date: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
                venue_name: '',
                total_budget: '',
                notes: '',
              });
              setIsEditWeddingOpen(true);
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-lg shadow-amber-600/25 transition-all"
          >
            <Sparkles className="h-4 w-4" />
            Buat Project Wedding Planner
          </button>
        </div>

        <EditWeddingModal
          isOpen={isEditWeddingOpen}
          onClose={() => setIsEditWeddingOpen(false)}
          formData={weddingForm}
          setFormData={setWeddingForm}
          onSave={handleCreateWedding}
          isSaving={isSaving}
        />
      </div>
    );
  }

  const { wedding, stats } = data;

  const tabs: Array<{ key: TabKey; label: string; icon: React.ElementType; badge?: number }> = [
    { key: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
    { key: 'checklist', label: 'Checklist Persiapan', icon: CheckSquare, badge: stats.total_tasks },
    { key: 'budget', label: 'Anggaran & Biaya', icon: Wallet },
    { key: 'guests', label: 'Daftar Tamu (RSVP)', icon: Users, badge: stats.total_guests },
    { key: 'vendors', label: 'Vendor & Rekanan', icon: Building2, badge: stats.total_vendors },
    { key: 'timeline', label: 'Jadwal & Rundown', icon: CalendarDays, badge: stats.upcoming_events_count },
  ];

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Wedding Header Banner */}
      <WeddingHeader
        wedding={wedding}
        stats={stats}
        onEditWedding={handleOpenEditWedding}
        onDeleteWedding={handleDeleteWedding}
      />

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800/80 no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all duration-200 ${
                isActive
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/25'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <WeddingDashboardTab
          wedding={wedding}
          stats={stats}
          onNavigateTab={(k) => setActiveTab(k as TabKey)}
          onOpenAddTask={handleOpenAddTask}
          onOpenAddExpense={handleOpenAddExpense}
          onOpenAddGuest={handleOpenAddGuest}
          onOpenAddVendor={handleOpenAddVendor}
          onOpenAddTimeline={handleOpenAddTimeline}
          onToggleTask={handleToggleTask}
        />
      )}

      {activeTab === 'checklist' && (
        <WeddingChecklistTab
          checklists={wedding.checklists || []}
          onOpenAddTask={handleOpenAddTask}
          onOpenEditTask={handleOpenEditTask}
          onDeleteTask={handleDeleteTask}
          onToggleTask={handleToggleTask}
        />
      )}

      {activeTab === 'budget' && (
        <WeddingBudgetTab
          budgets={wedding.budgets || []}
          stats={stats}
          onOpenAddExpense={handleOpenAddExpense}
          onOpenEditExpense={handleOpenEditExpense}
          onDeleteExpense={handleDeleteExpense}
        />
      )}

      {activeTab === 'guests' && (
        <WeddingGuestsTab
          guests={wedding.guests || []}
          stats={stats}
          onOpenAddGuest={handleOpenAddGuest}
          onOpenEditGuest={handleOpenEditGuest}
          onDeleteGuest={handleDeleteGuest}
        />
      )}

      {activeTab === 'vendors' && (
        <WeddingVendorsTab
          vendors={wedding.vendors || []}
          onOpenAddVendor={handleOpenAddVendor}
          onOpenEditVendor={handleOpenEditVendor}
          onDeleteVendor={handleDeleteVendor}
        />
      )}

      {activeTab === 'timeline' && (
        <WeddingTimelineTab
          timelines={wedding.timelines || []}
          weddingDate={wedding.wedding_date}
          onOpenAddTimeline={handleOpenAddTimeline}
          onOpenEditTimeline={handleOpenEditTimeline}
          onDeleteTimeline={handleDeleteTimeline}
          onToggleStatus={handleToggleTimelineStatus}
        />
      )}

      {/* MODALS */}
      <EditWeddingModal
        isOpen={isEditWeddingOpen}
        onClose={() => setIsEditWeddingOpen(false)}
        formData={weddingForm}
        setFormData={setWeddingForm}
        onSave={handleSaveWedding}
        isSaving={isSaving}
      />

      <ChecklistModal
        isOpen={isChecklistModalOpen}
        onClose={() => setIsChecklistModalOpen(false)}
        isEdit={!!editingTask}
        formData={checklistForm}
        setFormData={setChecklistForm}
        onSave={handleSaveTask}
        isSaving={isSaving}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        isEdit={!!editingBudget}
        formData={budgetForm}
        setFormData={setBudgetForm}
        onSave={handleSaveExpense}
        isSaving={isSaving}
      />

      <GuestModal
        isOpen={isGuestModalOpen}
        onClose={() => setIsGuestModalOpen(false)}
        isEdit={!!editingGuest}
        formData={guestForm}
        setFormData={setGuestForm}
        onSave={handleSaveGuest}
        isSaving={isSaving}
      />

      <VendorModal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        isEdit={!!editingVendor}
        formData={vendorForm}
        setFormData={setVendorForm}
        onSave={handleSaveVendor}
        isSaving={isSaving}
      />

      <TimelineModal
        isOpen={isTimelineModalOpen}
        onClose={() => setIsTimelineModalOpen(false)}
        isEdit={!!editingTimeline}
        formData={timelineForm}
        setFormData={setTimelineForm}
        onSave={handleSaveTimeline}
        isSaving={isSaving}
      />

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
        title={deleteModal.title}
        itemName={deleteModal.itemName}
        onConfirm={deleteModal.onConfirm}
        isDeleting={isSaving}
      />
    </div>
  );
}
