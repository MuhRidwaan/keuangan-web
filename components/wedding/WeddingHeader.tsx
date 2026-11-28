'use client';

import React from 'react';
import { Calendar, MapPin, Heart, Edit3, Trash2, Clock, Sparkles } from 'lucide-react';
import { Wedding, WeddingStats } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface WeddingHeaderProps {
  wedding: Wedding;
  stats: WeddingStats;
  onEditWedding: () => void;
  onDeleteWedding: () => void;
}

export const WeddingHeader: React.FC<WeddingHeaderProps> = ({ wedding, stats, onEditWedding, onDeleteWedding }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl glass-card border border-amber-500/20 bg-gradient-to-br from-amber-500/5 via-rose-500/5 to-emerald-500/5 p-6 md:p-8 transition-all">
      {/* Decorative background glow */}
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="warning" className="border-amber-400/30 bg-amber-400/10 text-amber-700 dark:text-amber-300 font-semibold px-3 py-1 text-xs">
              <Sparkles className="h-3 w-3 mr-1 text-amber-500" />
              Wedding Planner
            </Badge>
            <Badge variant="info" className="px-3 py-1 text-xs">
              {wedding.status === 'completed' ? 'Selesai' : 'Perencanaan Aktif'}
            </Badge>
          </div>

          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 font-serif">
              {wedding.title || `${wedding.bride_name} & ${wedding.groom_name}`}
            </h1>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
              <Heart className="h-4 w-4 text-rose-500 fill-rose-500/30" />
              <span>{wedding.bride_name}</span>
              <span className="text-amber-500 font-serif">&</span>
              <span>{wedding.groom_name}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 pt-1">
            <div className="flex items-center gap-1.5 bg-white/60 dark:bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <Calendar className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span>{formatDate(wedding.wedding_date)}</span>
            </div>
            {wedding.venue_name && (
              <div className="flex items-center gap-1.5 bg-white/60 dark:bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="truncate max-w-[220px]">{wedding.venue_name}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right side: Countdown & Action */}
        <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-4 shrink-0">
          <div className="flex items-center gap-3 bg-gradient-to-r from-amber-500/10 to-rose-500/10 border border-amber-500/20 px-5 py-3.5 rounded-2xl shadow-sm">
            <Clock className="h-6 w-6 text-amber-600 dark:text-amber-400 animate-pulse" />
            <div>
              <div className="text-xs uppercase font-bold text-amber-800 dark:text-amber-300 tracking-wider">
                Hitung Mundur
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-100 leading-none">
                {stats.countdown_days}{' '}
                <span className="text-xs font-semibold text-slate-500">Hari Lagi</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onEditWedding}
              className="border-slate-300 dark:border-slate-700 hover:border-amber-500/50 hover:bg-amber-500/10 text-xs"
            >
              <Edit3 className="h-3.5 w-3.5 mr-1.5 text-amber-500" />
              Ubah Info Acara
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onDeleteWedding}
              className="border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:border-rose-500 hover:bg-rose-500/10 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1.5" />
              Hapus Project
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
