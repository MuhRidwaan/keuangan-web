'use client';

import React, { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  AlertCircle,
  Banknote,
} from 'lucide-react';
import { WeddingChecklist, WeddingPriority, WeddingTaskStatus } from '@/lib/types';
import { formatIDR, formatDate } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const CHECKLIST_CATEGORIES = [
  'Venue & Ceremony',
  'Catering & Cake',
  'Decoration & Flowers',
  'Wedding Attire & Makeup',
  'Photography & Videography',
  'Invitations & Stationery',
  'Entertainment & Music',
  'Transportation & Accommodation',
  'Legal Documents',
  'Honeymoon & Misc',
];

interface WeddingChecklistTabProps {
  checklists: WeddingChecklist[];
  onOpenAddTask: () => void;
  onOpenEditTask: (task: WeddingChecklist) => void;
  onDeleteTask: (task: WeddingChecklist) => void;
  onToggleTask: (task: WeddingChecklist) => void;
}

export const WeddingChecklistTab: React.FC<WeddingChecklistTabProps> = ({
  checklists,
  onOpenAddTask,
  onOpenEditTask,
  onDeleteTask,
  onToggleTask,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');

  // Filtered Checklist
  const filteredList = useMemo(() => {
    return checklists.filter((item) => {
      const matchSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCategory =
        selectedCategory === 'all' || item.category === selectedCategory;

      const matchStatus =
        selectedStatus === 'all' || item.status === selectedStatus;

      const matchPriority =
        selectedPriority === 'all' || item.priority === selectedPriority;

      return matchSearch && matchCategory && matchStatus && matchPriority;
    });
  }, [checklists, searchQuery, selectedCategory, selectedStatus, selectedPriority]);

  const completedCount = checklists.filter((c) => c.status === 'completed').length;
  const progressPct = checklists.length > 0 ? Math.round((completedCount / checklists.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Progress Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Checklist Persiapan Pernikahan</span>
            <Badge variant="warning" className="text-xs">{completedCount}/{checklists.length} Selesai</Badge>
          </h2>
          <p className="text-xs text-slate-500">
            Centang tugas yang sudah beres untuk memperbarui persentase kesiapan acara.
          </p>
        </div>

        <Button onClick={onOpenAddTask} size="sm" className="bg-amber-600 hover:bg-amber-500 shadow-amber-600/20 text-xs shrink-0">
          <Plus className="h-4 w-4 mr-1.5" />
          Tambah Tugas
        </Button>
      </div>

      {/* Progress Bar Banner */}
      <div className="bg-slate-100 dark:bg-slate-900/90 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-slate-600 dark:text-slate-400">Total Kesiapan Persiapan</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-bold">{progressPct}%</span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-gradient-to-r from-amber-500 via-teal-500 to-emerald-500 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari tugas, deskripsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-700 dark:text-slate-300"
        >
          <option value="all">Semua Kategori (10 Pos)</option>
          {CHECKLIST_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-700 dark:text-slate-300"
        >
          <option value="all">Semua Status</option>
          <option value="pending">Belum Dimulai (Pending)</option>
          <option value="in_progress">Sedang Dikerjakan (In Progress)</option>
          <option value="completed">Sudah Selesai (Completed)</option>
        </select>

        {/* Priority Filter */}
        <select
          value={selectedPriority}
          onChange={(e) => setSelectedPriority(e.target.value)}
          className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-700 dark:text-slate-300"
        >
          <option value="all">Semua Prioritas</option>
          <option value="high">Prioritas Tinggi (High)</option>
          <option value="medium">Prioritas Sedang (Medium)</option>
          <option value="low">Prioritas Rendah (Low)</option>
        </select>
      </div>

      {/* Task List */}
      {filteredList.length === 0 ? (
        <Card className="p-12 text-center text-slate-400">
          <p className="text-sm font-semibold">Tidak ada tugas checklist yang sesuai filter.</p>
          <p className="text-xs mt-1">Coba sesuaikan kata kunci pencarian atau tambah tugas baru.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredList.map((item) => {
            const isDone = item.status === 'completed';

            return (
              <div
                key={item.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border transition-all ${
                  isDone
                    ? 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/60 opacity-80'
                    : 'glass-card border-slate-200 dark:border-slate-800 hover:border-amber-500/40 hover:shadow-md'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    onClick={() => onToggleTask(item)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-500 transition shrink-0"
                    title={isDone ? 'Tandai belum selesai' : 'Tandai selesai'}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-500 fill-emerald-500/10" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400 hover:text-amber-500" />
                    )}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-bold ${
                          isDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </span>

                      <Badge
                        variant={
                          item.priority === 'high'
                            ? 'danger'
                            : item.priority === 'medium'
                            ? 'warning'
                            : 'neutral'
                        }
                        className="text-[10px] uppercase font-bold"
                      >
                        {item.priority}
                      </Badge>

                      <Badge variant="neutral" className="text-[10px]">
                        {item.category}
                      </Badge>
                    </div>

                    {item.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {item.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                      {item.due_date && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-amber-500" />
                          Target: {formatDate(item.due_date)}
                        </span>
                      )}
                      {item.estimated_cost && item.estimated_cost > 0 && (
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <Banknote className="h-3 w-3" />
                          Est: {formatIDR(item.estimated_cost)}
                        </span>
                      )}
                      {item.notes && <span className="italic">"{item.notes}"</span>}
                    </div>
                  </div>
                </div>

                {/* Right action buttons */}
                <div className="flex items-center justify-end gap-1 mt-3 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenEditTask(item)}
                    className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-500"
                    title="Ubah Tugas"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteTask(item)}
                    className="h-8 w-8 p-0 text-slate-400 hover:text-rose-500"
                    title="Hapus Tugas"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
