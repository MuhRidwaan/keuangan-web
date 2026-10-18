'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit2,
  Phone,
  Mail,
  UserCheck,
  UserX,
  Clock,
  Utensils,
} from 'lucide-react';
import { WeddingGuest, WeddingStats } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface WeddingGuestsTabProps {
  guests: WeddingGuest[];
  stats: WeddingStats;
  onOpenAddGuest: () => void;
  onOpenEditGuest: (guest: WeddingGuest) => void;
  onDeleteGuest: (guest: WeddingGuest) => void;
}

export const WeddingGuestsTab: React.FC<WeddingGuestsTabProps> = ({
  guests,
  stats,
  onOpenAddGuest,
  onOpenEditGuest,
  onDeleteGuest,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSide, setSelectedSide] = useState<string>('all');
  const [selectedRsvp, setSelectedRsvp] = useState<string>('all');

  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      const matchSearch =
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (g.contact && g.contact.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (g.notes && g.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (g.meal_preference && g.meal_preference.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchSide = selectedSide === 'all' || g.side === selectedSide;
      const matchRsvp = selectedRsvp === 'all' || g.rsvp_status === selectedRsvp;

      return matchSearch && matchSide && matchRsvp;
    });
  }, [guests, searchQuery, selectedSide, selectedRsvp]);

  return (
    <div className="space-y-6">
      {/* RSVP Summary Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-4 text-center">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            Total Undangan
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
            {stats.total_guests}
          </div>
          <span className="text-[11px] text-slate-400">Nama Terdaftar</span>
        </Card>

        <Card className="p-4 text-center bg-emerald-500/5 border-emerald-500/20">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">
            Konfirmasi Hadir
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {stats.total_attending_pax}
          </div>
          <span className="text-[11px] text-slate-500">{stats.rsvp_attending_count} Undangan (Pax)</span>
        </Card>

        <Card className="p-4 text-center bg-amber-500/5 border-amber-500/20">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
            Menunggu Respon
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {stats.rsvp_pending_count}
          </div>
          <span className="text-[11px] text-slate-500">Belum konfirmasi</span>
        </Card>

        <Card className="p-4 text-center bg-rose-500/5 border-rose-500/20">
          <div className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1">
            Berhalangan
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {stats.rsvp_declined_count}
          </div>
          <span className="text-[11px] text-slate-500">Menyatakan batal</span>
        </Card>
      </div>

      {/* Search & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/60 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[220px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari nama tamu, kontak..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <select
            value={selectedSide}
            onChange={(e) => setSelectedSide(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="all">Semua Pihak Keluarga</option>
            <option value="bride">Pihak Mempelai Wanita</option>
            <option value="groom">Pihak Mempelai Pria</option>
            <option value="both">Kolega / Sahabat Bersama</option>
          </select>

          <select
            value={selectedRsvp}
            onChange={(e) => setSelectedRsvp(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="all">Semua Status RSVP</option>
            <option value="attending">Pasti Hadir</option>
            <option value="pending">Menunggu Konfirmasi</option>
            <option value="declined">Tidak Hadir</option>
          </select>
        </div>

        <Button onClick={onOpenAddGuest} size="sm" className="bg-indigo-600 hover:bg-indigo-500 text-xs shrink-0">
          <Plus className="h-4 w-4 mr-1.5" />
          Tambah Tamu
        </Button>
      </div>

      {/* Guest Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="p-3.5 pl-6">Nama Tamu</th>
                <th className="p-3.5">Kontak</th>
                <th className="p-3.5">Pihak</th>
                <th className="p-3.5 text-center">Status Undangan</th>
                <th className="p-3.5 text-center">Status RSVP</th>
                <th className="p-3.5 text-center">Jumlah Pax</th>
                <th className="p-3.5">Preferensi Makanan & Catatan</th>
                <th className="p-3.5 pr-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredGuests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400">
                    Belum ada tamu yang terdaftar atau sesuai kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredGuests.map((guest) => {
                  return (
                    <tr
                      key={guest.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="p-3.5 pl-6 font-bold text-slate-900 dark:text-slate-100">
                        {guest.name}
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                        {guest.contact || '-'}
                      </td>
                      <td className="p-3.5">
                        <Badge
                          variant={
                            guest.side === 'bride'
                              ? 'warning'
                              : guest.side === 'groom'
                              ? 'info'
                              : 'neutral'
                          }
                          className="text-[10px] uppercase font-semibold"
                        >
                          {guest.side === 'bride'
                            ? 'Wanita'
                            : guest.side === 'groom'
                            ? 'Pria'
                            : 'Bersama'}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                          {guest.invitation_status === 'delivered'
                            ? 'Terkirim (Diterima)'
                            : guest.invitation_status === 'sent'
                            ? 'Sudah Dikirim'
                            : 'Belum Dikirim'}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <Badge
                          variant={
                            guest.rsvp_status === 'attending'
                              ? 'success'
                              : guest.rsvp_status === 'declined'
                              ? 'danger'
                              : 'warning'
                          }
                          className="text-[10px] uppercase font-bold"
                        >
                          {guest.rsvp_status === 'attending'
                            ? 'Hadir'
                            : guest.rsvp_status === 'declined'
                            ? 'Batal'
                            : 'Pending'}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-center font-bold text-slate-900 dark:text-slate-100">
                        {guest.attendees_count || 1} Pax
                      </td>
                      <td className="p-3.5 text-slate-600 dark:text-slate-300">
                        <div className="flex flex-col gap-0.5">
                          {guest.meal_preference && (
                            <span className="text-[11px] flex items-center gap-1 text-amber-600 dark:text-amber-400">
                              <Utensils className="h-3 w-3" />
                              {guest.meal_preference}
                            </span>
                          )}
                          {guest.notes && (
                            <span className="text-[11px] text-slate-400 italic">
                              "{guest.notes}"
                            </span>
                          )}
                          {!guest.meal_preference && !guest.notes && '-'}
                        </div>
                      </td>
                      <td className="p-3.5 pr-6 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onOpenEditGuest(guest)}
                            className="p-1 rounded text-slate-400 hover:text-indigo-500"
                            title="Ubah Tamu"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteGuest(guest)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500"
                            title="Hapus Tamu"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
