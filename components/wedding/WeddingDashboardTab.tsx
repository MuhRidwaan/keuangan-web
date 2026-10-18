'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  Wallet,
  Users,
  Building2,
  CalendarDays,
  Plus,
  ArrowRight,
  TrendingDown,
  AlertCircle,
  Receipt,
  FileCheck2,
} from 'lucide-react';
import { Wedding, WeddingStats, WeddingChecklist, WeddingTimelineEvent } from '@/lib/types';
import { formatIDR, formatDate } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface WeddingDashboardTabProps {
  wedding: Wedding;
  stats: WeddingStats;
  onNavigateTab: (tabKey: string) => void;
  onOpenAddTask: () => void;
  onOpenAddExpense: () => void;
  onOpenAddGuest: () => void;
  onOpenAddVendor: () => void;
  onOpenAddTimeline: () => void;
  onToggleTask: (task: WeddingChecklist) => void;
}

export const WeddingDashboardTab: React.FC<WeddingDashboardTabProps> = ({
  wedding,
  stats,
  onNavigateTab,
  onOpenAddTask,
  onOpenAddExpense,
  onOpenAddGuest,
  onOpenAddVendor,
  onOpenAddTimeline,
  onToggleTask,
}) => {
  // Ambil beberapa task upcoming
  const upcomingTasks = (wedding.checklists || [])
    .filter((t) => t.status !== 'completed')
    .slice(0, 5);

  // Ambil beberapa event jadwal terdekat
  const upcomingEvents = (wedding.timelines || [])
    .filter((t) => t.status !== 'completed')
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Quick Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/50 dark:bg-slate-900/40 backdrop-blur-md p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Aksi Cepat:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={onOpenAddTask} className="text-xs bg-amber-600 hover:bg-amber-500 shadow-amber-600/20">
            <Plus className="h-3.5 w-3.5 mr-1" />
            Tambah Tugas
          </Button>
          <Button size="sm" onClick={onOpenAddExpense} className="text-xs bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20">
            <Receipt className="h-3.5 w-3.5 mr-1" />
            Catat Biaya
          </Button>
          <Button size="sm" onClick={onOpenAddGuest} variant="outline" className="text-xs border-slate-300 dark:border-slate-700">
            <Users className="h-3.5 w-3.5 mr-1 text-indigo-500" />
            Tambah Tamu
          </Button>
          <Button size="sm" onClick={onOpenAddVendor} variant="outline" className="text-xs border-slate-300 dark:border-slate-700">
            <Building2 className="h-3.5 w-3.5 mr-1 text-amber-500" />
            Tambah Vendor
          </Button>
          <Button size="sm" onClick={onOpenAddTimeline} variant="outline" className="text-xs border-slate-300 dark:border-slate-700">
            <CalendarDays className="h-3.5 w-3.5 mr-1 text-rose-500" />
            Jadwal Acara
          </Button>
        </div>
      </div>

      {/* Grid Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Preparation Progress */}
        <Card gradientHover className="p-5">
          <div className="flex items-center justify-between pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Progres Persiapan</span>
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <FileCheck2 className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {stats.progress_percentage}%
              </span>
              <span className="text-xs font-medium text-slate-500">
                {stats.completed_tasks} dari {stats.total_tasks} selesai
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(stats.progress_percentage, 100)}%` }}
              />
            </div>
          </div>
        </Card>

        {/* 2. Total Wedding Budget */}
        <Card gradientHover className="p-5">
          <div className="flex items-center justify-between pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Anggaran Rencana</span>
            <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {formatIDR(stats.total_planned_budget)}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Terpakai {stats.budget_utilization_pct}% dari alokasi
            </p>
          </div>
        </Card>

        {/* 3. Total Actual Expenses & Remaining */}
        <Card gradientHover className="p-5">
          <div className="flex items-center justify-between pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Biaya Aktual & Sisa</span>
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {formatIDR(stats.total_actual_expense)}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Sisa Anggaran:</span>
              <span className={`font-semibold ${stats.remaining_budget >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                {formatIDR(stats.remaining_budget)}
              </span>
            </div>
          </div>
        </Card>

        {/* 4. Outstanding Payments */}
        <Card gradientHover className="p-5">
          <div className="flex items-center justify-between pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Sisa Pembayaran / Pelunasan</span>
            <div className="h-9 w-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {formatIDR(stats.outstanding_payments)}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              DP Terbayar: {formatIDR(stats.total_deposits_paid)}
            </p>
          </div>
        </Card>
      </div>

      {/* Second Row: Guest Breakdown & Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Guest RSVP Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Undangan & RSVP</h3>
            </div>
            <button
              onClick={() => onNavigateTab('guests')}
              className="text-xs text-indigo-500 hover:text-indigo-600 font-semibold flex items-center gap-1"
            >
              Lihat Semua <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                {stats.total_attending_pax}
              </div>
              <div className="text-[11px] font-medium text-slate-500">Hadir (Pax)</div>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <div className="text-lg font-bold text-amber-600 dark:text-amber-400">
                {stats.rsvp_pending_count}
              </div>
              <div className="text-[11px] font-medium text-slate-500">Menunggu</div>
            </div>
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
              <div className="text-lg font-bold text-rose-600 dark:text-rose-400">
                {stats.rsvp_declined_count}
              </div>
              <div className="text-[11px] font-medium text-slate-500">Batal</div>
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 flex justify-between items-center pt-2">
            <span>Total Undangan Terdaftar:</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">{stats.total_guests} Nama Undangan</span>
          </div>
        </Card>

        {/* Upcoming Tasks Section */}
        <Card className="p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Tugas Checklist Terdekat</h3>
            </div>
            <button
              onClick={() => onNavigateTab('checklist')}
              className="text-xs text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1"
            >
              Buka Checklist <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              Semua tugas checklist persiapan sudah terlaksana! 🎉
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-amber-500/30 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={task.status === 'completed'}
                      onChange={() => onToggleTask(task)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {task.title}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span>{task.category}</span>
                        {task.due_date && <span>• Deadline: {formatDate(task.due_date)}</span>}
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'neutral'}
                    className="text-[10px] shrink-0 uppercase"
                  >
                    {task.priority}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Third Row: Timeline & Vendors Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Timeline Snap */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-rose-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Jadwal & Agenda Penting</h3>
            </div>
            <button
              onClick={() => onNavigateTab('timeline')}
              className="text-xs text-rose-500 hover:text-rose-600 font-semibold flex items-center gap-1"
            >
              Lihat Kalender <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              Belum ada jadwal janji temu atau rundown yang tercatat.
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex flex-col items-center justify-center h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
                    <span className="text-[10px] font-bold uppercase">
                      {new Date(event.event_date).toLocaleString('id-ID', { month: 'short' })}
                    </span>
                    <span className="text-base font-black leading-none">
                      {new Date(event.event_date).getDate()}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {event.title}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                      {event.start_time && <span>⏰ {event.start_time} WIB</span>}
                      {event.location && <span>📍 {event.location}</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Vendor Snapshot */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-amber-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Status Vendor ({stats.total_vendors})</h3>
            </div>
            <button
              onClick={() => onNavigateTab('vendors')}
              className="text-xs text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1"
            >
              Kelola Vendor <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {(wedding.vendors || []).length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              Belum ada vendor yang ditambahkan.
            </div>
          ) : (
            <div className="space-y-2.5">
              {(wedding.vendors || []).slice(0, 4).map((vendor) => (
                <div
                  key={vendor.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {vendor.name}
                    </h5>
                    <p className="text-[11px] text-slate-500">{vendor.category}</p>
                  </div>

                  <div className="text-right">
                    <Badge
                      variant={
                        vendor.booking_status === 'booked'
                          ? 'success'
                          : vendor.booking_status === 'quoted'
                          ? 'warning'
                          : 'neutral'
                      }
                      className="text-[10px] uppercase font-semibold"
                    >
                      {vendor.booking_status}
                    </Badge>
                    <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mt-1">
                      {formatIDR(vendor.quoted_price)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
