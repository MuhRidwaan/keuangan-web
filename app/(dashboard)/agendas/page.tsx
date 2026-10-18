'use client';
import { PageSkeleton } from '@/components/ui/Skeleton';

import React, { useEffect, useState, useMemo } from 'react';
import { Calendar as CalendarIcon, Plus, CheckCircle2, Clock, Trash2, Edit2, UserPlus, Users, List, CalendarDays, XCircle, CalendarOff } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Calendar, type CalendarEvent } from '@/components/ui/Calendar';
import { useToast } from '@/components/providers/ToastProvider';
import { formatDate, cn } from '@/lib/utils';
import { apiClient } from '@/lib/api';
import { Agenda, AgendaStatus } from '@/lib/types';

const STATUS_META: Record<AgendaStatus, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  completed: { label: 'Terlaksana', variant: 'success' },
  cancelled: { label: 'Tidak Terlaksana', variant: 'danger' },
};

export default function AgendasPage() {
  const { toast } = useToast();
  const [agendas, setAgendas] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  // Filter state
  const [upcomingOnly, setUpcomingOnly] = useState(true);
  const [hideCompleted, setHideCompleted] = useState(true);

  // Modal Agenda
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<Agenda | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    status: 'pending' as AgendaStatus,
  });

  // Invite Member Modal
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedAgendaId, setSelectedAgendaId] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');

  useEffect(() => {
    fetchAgendas();
  }, []);

  const fetchAgendas = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/agendas');
      const rawAgendas = res.data?.data; setAgendas(Array.isArray(rawAgendas) ? rawAgendas : (rawAgendas?.items || []));
    } catch (err) {
      toast('error', 'Gagal memuat agenda');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingAgenda(null);
    setFormData({
      title: '',
      description: '',
      start_date: '',
      end_date: '',
      status: 'pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (a: Agenda) => {
    setEditingAgenda(a);
    setFormData({
      title: a.title,
      description: a.description || '',
      start_date: a.start_date ? a.start_date.slice(0, 16) : '',
      end_date: a.end_date ? a.end_date.slice(0, 16) : '',
      status: (a.status as AgendaStatus) || 'pending',
    });
    setIsModalOpen(true);
  };

  const handleSaveAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      toast('error', 'Silakan isi judul agenda');
      return;
    }

    const payload = {
      title: formData.title,
      description: formData.description,
      start_date: formData.start_date ? new Date(formData.start_date).toISOString() : '',
      end_date: formData.end_date ? new Date(formData.end_date).toISOString() : '',
      status: formData.status,
    };

    try {
      if (editingAgenda) {
        await apiClient.put(`/agendas/${editingAgenda.id}`, payload);
        toast('success', 'Agenda berhasil diperbarui');
      } else {
        await apiClient.post('/agendas', payload);
        toast('success', 'Agenda baru berhasil dibuat');
      }
      setIsModalOpen(false);
      fetchAgendas();
    } catch (err: any) {
      toast('error', err.message || 'Gagal menyimpan agenda');
    }
  };

  const cycleStatus = async (agenda: Agenda) => {
    // pending -> completed -> cancelled -> pending
    const order: AgendaStatus[] = ['pending', 'completed', 'cancelled'];
    const idx = order.indexOf(agenda.status as AgendaStatus);
    const nextStatus = order[(idx + 1) % order.length];
    try {
      await apiClient.put(`/agendas/${agenda.id}/status`, { status: nextStatus });
      toast('success', `Status agenda diubah menjadi ${STATUS_META[nextStatus].label}`);
      fetchAgendas();
    } catch (err: any) {
      toast('error', err.message || 'Gagal memperbarui status');
    }
  };

  const setStatus = async (agenda: Agenda, status: AgendaStatus) => {
    try {
      await apiClient.put(`/agendas/${agenda.id}/status`, { status });
      toast('success', `Status agenda diubah menjadi ${STATUS_META[status].label}`);
      fetchAgendas();
    } catch (err: any) {
      toast('error', err.message || 'Gagal memperbarui status');
    }
  };

  const handleDeleteAgenda = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus agenda ini?')) return;
    try {
      await apiClient.delete(`/agendas/${id}`);
      toast('success', 'Agenda berhasil dihapus');
      fetchAgendas();
    } catch (err: any) {
      toast('error', err.message || 'Gagal menghapus agenda');
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgendaId || !inviteEmail) return;
    try {
      await apiClient.post(`/agendas/${selectedAgendaId}/members`, { email: inviteEmail });
      toast('success', `Undangan berhasil dikirim ke ${inviteEmail}`);
      setIsInviteModalOpen(false);
      setInviteEmail('');
      fetchAgendas();
    } catch (err: any) {
      toast('error', err.message || 'Gagal mengundang anggota');
    }
  };

  // Plan-only agendas (no date yet)
  const planAgendas = useMemo(() => agendas.filter((a) => !a.start_date), [agendas]);

  // Today midnight for upcoming comparison
  const todayMidnight = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // Filtered scheduled agendas (has start_date)
  const filteredScheduled = useMemo(() => {
    return agendas.filter((a) => {
      if (!a.start_date) return false;
      if (hideCompleted && (a.status === 'completed' || a.status === 'cancelled')) return false;
      if (upcomingOnly) {
        const d = new Date(a.start_date);
        if (d < todayMidnight) return false;
      }
      return true;
    });
  }, [agendas, hideCompleted, upcomingOnly, todayMidnight]);

  // Hidden count — so user knows something is hidden
  const hiddenCount = useMemo(() => {
    return agendas.filter((a) => {
      if (!a.start_date) return false;
      if (hideCompleted && (a.status === 'completed' || a.status === 'cancelled')) return true;
      if (upcomingOnly) {
        const d = new Date(a.start_date);
        if (d < todayMidnight) return true;
      }
      return false;
    }).length;
  }, [agendas, hideCompleted, upcomingOnly, todayMidnight]);

  // Build calendar events from filtered scheduled agendas
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    const evs: CalendarEvent[] = [];
    for (const a of filteredScheduled) {
      if (!a.start_date) continue;
      evs.push({
        id: a.id,
        title: a.title,
        date: a.start_date.slice(0, 10),
        status: a.status as AgendaStatus,
      });
    }
    return evs;
  }, [filteredScheduled]);

  if (loading) return <PageSkeleton title="Memuat Data Agenda & Kalender..." />;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            Kalender & Agenda Management 📅
          </h1>
          <p className="text-xs text-slate-500 mt-1">Jadwalkan kegiatan, undang anggota, dan tandai tugas selesai</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={cn(
                'p-1.5 rounded-lg transition flex items-center gap-1',
                viewMode === 'calendar' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
              title="Tampilan Kalender"
            >
              <CalendarDays className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-1.5 rounded-lg transition flex items-center gap-1',
                viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
              title="Tampilan List"
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <Button variant="primary" size="sm" onClick={handleOpenCreate}>
            <Plus className="h-4 w-4 mr-1" /> Tambah Agenda
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-semibold uppercase tracking-wider">Filter:</span>

            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={upcomingOnly}
                onChange={(e) => setUpcomingOnly(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500/20"
              />
              <span className="text-slate-600 dark:text-slate-300">Hanya yang akan datang</span>
            </label>

            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideCompleted}
                onChange={(e) => setHideCompleted(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-500 focus:ring-indigo-500/20"
              />
              <span className="text-slate-600 dark:text-slate-300">Sembunyikan yang sudah terlaksana</span>
            </label>
          </div>

          {hiddenCount > 0 && (
            <span className="text-slate-400">
              {hiddenCount} agenda tersembunyi
            </span>
          )}
        </div>
      </Card>

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <Card className="p-4 sm:p-6">
          <Calendar
            events={calendarEvents}
            onEventClick={(id) => {
              const a = agendas.find((x) => x.id === id);
              if (a) handleOpenEdit(a);
            }}
          />
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
              <span className="text-slate-500">Pending</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="text-slate-500">Terlaksana</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              <span className="text-slate-500">Tidak Terlaksana</span>
            </div>
          </div>
        </Card>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <>
          {filteredScheduled.length === 0 ? (
            <Card className="text-center py-12">
              <CalendarIcon className="h-12 w-12 text-slate-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {agendas.filter((a) => a.start_date).length === 0
                  ? 'Belum Ada Agenda Terjadwal'
                  : 'Semua Agenda Tersembunyi'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                {agendas.filter((a) => a.start_date).length === 0
                  ? 'Buat agenda kegiatan baru untuk memantau rapat, pembayaran, atau acara bersama.'
                  : 'Coba nonaktifkan filter untuk melihat semua agenda.'}
              </p>
              {agendas.filter((a) => a.start_date).length === 0 && (
                <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                  Buat Agenda Pertama
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredScheduled.map((a) => (
                <AgendaCard
                  key={a.id}
                  agenda={a}
                  onEdit={handleOpenEdit}
                  onDelete={handleDeleteAgenda}
                  onCycleStatus={cycleStatus}
                  onInvite={() => {
                    setSelectedAgendaId(a.id);
                    setIsInviteModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Rencana Section: agenda without date */}
      {planAgendas.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <CalendarOff className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Rencana (Belum Ada Waktu)
            </h2>
            <Badge variant="warning">{planAgendas.length}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {planAgendas.map((a) => (
              <AgendaCard
                key={a.id}
                agenda={a}
                compact
                onEdit={handleOpenEdit}
                onDelete={handleDeleteAgenda}
                onCycleStatus={cycleStatus}
                onInvite={() => {
                  setSelectedAgendaId(a.id);
                  setIsInviteModalOpen(true);
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Modal Add/Edit Agenda */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAgenda ? 'Edit Agenda' : 'Tambah Agenda Baru'}
      >
        <form onSubmit={handleSaveAgenda} className="space-y-4">
          <Input
            label="Judul Agenda"
            type="text"
            placeholder="Contoh: Rapat Evaluasi Bulanan"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <Input
            label="Deskripsi / Catatan"
            type="text"
            placeholder="Contoh: Membahas alokasi kas & budget"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-amber-700 dark:text-amber-400">
            💡 Kosongkan waktu mulai &amp; selesai untuk membuat agenda "baru rencana" yang belum memiliki waktu pasti.
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Waktu Mulai (opsional)"
              type="datetime-local"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            />

            <Input
              label="Waktu Selesai (opsional)"
              type="datetime-local"
              value={formData.end_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            />
          </div>

          {editingAgenda && (
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as AgendaStatus })}
              options={[
                { value: 'pending', label: 'Pending' },
                { value: 'completed', label: 'Terlaksana' },
                { value: 'cancelled', label: 'Tidak Terlaksana' },
              ]}
            />
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Simpan Agenda
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Invite Member */}
      <Modal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        title="Undang Anggota ke Agenda"
      >
        <form onSubmit={handleInviteMember} className="space-y-4">
          <Input
            label="Email Anggota"
            type="email"
            placeholder="nama.teman@email.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsInviteModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" variant="secondary">
              Kirim Undangan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// --- AgendaCard sub-component ---
interface AgendaCardProps {
  agenda: Agenda;
  compact?: boolean;
  onEdit: (a: Agenda) => void;
  onDelete: (id: string) => void;
  onCycleStatus: (a: Agenda) => void;
  onInvite: () => void;
}

function AgendaCard({ agenda, compact, onEdit, onDelete, onCycleStatus, onInvite }: AgendaCardProps) {
  const status = (agenda.status as AgendaStatus) || 'pending';
  const meta = STATUS_META[status];
  const isCompleted = status === 'completed';
  const isCancelled = status === 'cancelled';

  return (
    <Card gradientHover className={cn('space-y-4 relative overflow-hidden', compact && 'p-4')}>
      <div className="flex items-start justify-between">
        <div className="space-y-1 flex-1 min-w-0">
          <h3
            className={cn(
              'font-bold text-base truncate',
              isCompleted ? 'line-through text-slate-400' : isCancelled ? 'line-through text-rose-400' : 'text-slate-900 dark:text-slate-100'
            )}
          >
            {agenda.title}
          </h3>
          {agenda.start_date ? (
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
              {formatDate(agenda.start_date)}
            </p>
          ) : (
            <p className="text-xs text-amber-500 flex items-center gap-1.5">
              <CalendarOff className="h-3.5 w-3.5 shrink-0" />
              Belum ada waktu
            </p>
          )}
        </div>
        <button
          onClick={() => onCycleStatus(agenda)}
          className={cn(
            'p-2 rounded-xl transition shrink-0',
            isCompleted
              ? 'bg-emerald-500/20 text-emerald-400'
              : isCancelled
              ? 'bg-rose-500/20 text-rose-400'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 hover:text-indigo-400'
          )}
          title={`Status: ${meta.label} (klik untuk ganti)`}
        >
          {isCancelled ? <XCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
        </button>
      </div>

      {agenda.description && <p className="text-xs text-slate-400 leading-relaxed">{agenda.description}</p>}

      {/* Members list */}
      {agenda.members && agenda.members.length > 0 && (
        <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/60">
          <Users className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-[11px] text-slate-400 font-medium">{agenda.members.length} Anggota Terlibat</span>
        </div>
      )}

      {/* Footer Controls */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800/80">
        <Badge variant={meta.variant}>{meta.label}</Badge>

        <div className="flex items-center gap-1">
          <button
            onClick={onInvite}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-indigo-500 transition"
            title="Undang Anggota"
          >
            <UserPlus className="h-4 w-4" />
          </button>
          <button
            onClick={() => onEdit(agenda)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-indigo-500 transition"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(agenda.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Card>
  );
}


