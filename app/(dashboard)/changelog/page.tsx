'use client';

import React from 'react';
import { Download, Smartphone, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

type ChangeType = 'feature' | 'bugfix' | 'improvement' | 'security';

interface ChangeItem {
  type: ChangeType;
  description: string;
}

interface ChangelogEntry {
  version: string;
  releaseDate: string;
  title: string;
  platforms: string[];
  isLatest?: boolean;
  isInitial?: boolean;
  changes: ChangeItem[];
}

const APP_VERSION = '1.1.0';

const changelogData: ChangelogEntry[] = [
  {
    version: '1.1.0',
    releaseDate: '29 November 2026',
    title: 'Halaman Notifikasi & Peningkatan Platform',
    platforms: ['Android', 'Web'],
    isLatest: true,
    changes: [
      { type: 'feature', description: 'Halaman Notifikasi penuh di website — lihat semua notifikasi, tandai dibaca, dan kelola riwayat notifikasi' },
      { type: 'feature', description: 'Badge notifikasi belum dibaca di Sidebar website dengan pembaruan otomatis setiap 30 detik' },
      { type: 'feature', description: 'Unread Badge yang dapat diklik di Header langsung mengarahkan ke halaman Notifikasi' },
    ],
  },
  {
    version: '1.0.0',
    releaseDate: '1 November 2026',
    title: 'Rilis Awal FinAgenda',
    platforms: ['Android'],
    isInitial: true,
    changes: [
      { type: 'feature', description: 'Dashboard ringkasan keuangan — total saldo, pemasukan & pengeluaran bulanan' },
      { type: 'feature', description: 'Manajemen Transaksi — catat pemasukan dan pengeluaran harian' },
      { type: 'feature', description: 'Budget Bulanan — atur anggaran per kategori' },
      { type: 'feature', description: 'Agenda & Jadwal — kelola jadwal dan pengingat keuangan' },
      { type: 'feature', description: 'Tabungan Bersama — kolaborasi tabungan dengan anggota keluarga atau tim' },
      { type: 'feature', description: 'Wedding Planner — rencanakan anggaran pernikahan lengkap dengan vendor, tamu, dan checklist' },
    ],
  },
];

const changeTypeConfig: Record<ChangeType, { label: string; className: string }> = {
  feature: {
    label: '✨ Fitur Baru',
    className: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20',
  },
  bugfix: {
    label: '🐛 Perbaikan Bug',
    className: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/20',
  },
  improvement: {
    label: '⚡ Peningkatan',
    className: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20',
  },
  security: {
    label: '🔒 Keamanan',
    className: 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/20',
  },
};

export default function ChangelogPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Changelog</h1>
          <p className="text-sm text-slate-500 mt-0.5">Riwayat pembaruan dan fitur terbaru FinAgenda</p>
        </div>
        {/* APK Download */}
        <a
          href="/finance_agenda_new.apk"
          download="FinAgenda.apk"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition shrink-0"
        >
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Download v{changelogData[0].version}</span>
          <span className="sm:hidden">APK</span>
        </a>
      </div>

      {/* Download Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 p-5 text-white flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
          <Smartphone className="h-6 w-6 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm">FinAgenda Mobile v{APP_VERSION}</p>
          <p className="text-xs text-indigo-200 mt-0.5">Tersedia untuk Android — gratis & terus diperbarui</p>
        </div>
        <a
          href="/finance_agenda_new.apk"
          download="FinAgenda.apk"
          className="shrink-0 px-4 py-2 rounded-xl bg-white text-indigo-600 text-xs font-bold hover:bg-indigo-50 transition"
        >
          Download
        </a>
      </div>

      {/* Changelog Entries */}
      <div className="space-y-4">
        {changelogData.map((entry) => (
          <div
            key={entry.version}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 overflow-hidden"
          >
            {/* Entry Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-start gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                    v{entry.version}
                  </span>
                  {entry.isLatest && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold">
                      <Sparkles className="h-2.5 w-2.5" />
                      Terbaru
                    </span>
                  )}
                  {entry.isInitial && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">
                      Rilis Awal
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5">{entry.title}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs text-slate-400">{entry.releaseDate}</span>
                  <div className="flex gap-1">
                    {entry.platforms.map((p) => (
                      <span
                        key={p}
                        className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-semibold"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Changes List */}
            <ul className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {entry.changes.map((change, idx) => {
                const config = changeTypeConfig[change.type];
                return (
                  <li key={idx} className="flex items-start gap-3 px-5 py-3">
                    <span className={cn('shrink-0 mt-0.5 px-2 py-0.5 rounded-lg text-[10px] font-bold whitespace-nowrap', config.className)}>
                      {config.label}
                    </span>
                    <span className="text-sm text-slate-600 dark:text-slate-400">{change.description}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
