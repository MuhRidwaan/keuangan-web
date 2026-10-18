'use client';

import React, { useState, useMemo } from 'react';
import {
  CalendarDays,
  List,
  Plus,
  Clock,
  MapPin,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { WeddingTimelineEvent } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface WeddingTimelineTabProps {
  timelines: WeddingTimelineEvent[];
  weddingDate: string;
  onOpenAddTimeline: () => void;
  onOpenEditTimeline: (event: WeddingTimelineEvent) => void;
  onDeleteTimeline: (event: WeddingTimelineEvent) => void;
  onToggleStatus: (event: WeddingTimelineEvent) => void;
}

export const WeddingTimelineTab: React.FC<WeddingTimelineTabProps> = ({
  timelines,
  weddingDate,
  onOpenAddTimeline,
  onOpenEditTimeline,
  onDeleteTimeline,
  onToggleStatus,
}) => {
  const [viewMode, setViewMode] = useState<'timeline' | 'calendar'>('timeline');
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(weddingDate || Date.now()));

  // Categorize & sort events
  const sortedEvents = useMemo(() => {
    return [...timelines].sort((a, b) => {
      const dateA = new Date(a.event_date).getTime();
      const dateB = new Date(b.event_date).getTime();
      return dateA - dateB;
    });
  }, [timelines]);

  // Calendar calculations
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const getEventsForDay = (day: number) => {
    const checkStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return sortedEvents.filter((e) => e.event_date.startsWith(checkStr));
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/60 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Jadwal, Janji Temu & Rundown Hari-H</span>
            <Badge variant="warning" className="text-xs">
              {timelines.length} Agenda Terjadwal
            </Badge>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau fitting gaun, meeting vendor, deadline pembayaran, gladi bersih hingga acara akad & resepsi.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Toggle View */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('timeline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Timeline List</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Kalender</span>
            </button>
          </div>

          <Button onClick={onOpenAddTimeline} size="sm" className="bg-rose-600 hover:bg-rose-500 text-xs">
            <Plus className="h-4 w-4 mr-1.5" />
            Tambah Jadwal
          </Button>
        </div>
      </div>

      {/* VIEW: Timeline / List View */}
      {viewMode === 'timeline' && (
        <div className="space-y-4">
          {sortedEvents.length === 0 ? (
            <Card className="p-12 text-center text-slate-400">
              <p className="text-sm font-semibold">Belum ada agenda atau jadwal yang ditambahkan.</p>
              <p className="text-xs mt-1">Tambahkan jadwal meeting vendor, fitting busana, atau rundown hari-H.</p>
            </Card>
          ) : (
            <div className="relative border-l-2 border-amber-500/30 dark:border-amber-500/20 ml-4 pl-6 space-y-6">
              {sortedEvents.map((event) => {
                const isCeremony = event.category === 'ceremony';
                const isCompleted = event.status === 'completed';
                const eventDateObj = new Date(event.event_date);
                const isOverdue = !isCompleted && eventDateObj < new Date(new Date().setHours(0, 0, 0, 0));

                return (
                  <div key={event.id} className="relative group">
                    {/* Timeline bullet dot */}
                    <div
                      className={`absolute -left-[35px] top-1.5 h-6 w-6 rounded-full border-2 flex items-center justify-center transition ${
                        isCompleted
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : isCeremony
                          ? 'bg-amber-500 border-amber-500 text-white animate-bounce'
                          : isOverdue
                          ? 'bg-rose-500 border-rose-500 text-white'
                          : 'bg-white dark:bg-slate-900 border-amber-500 text-amber-500'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : isCeremony ? (
                        <Sparkles className="h-3.5 w-3.5" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-current" />
                      )}
                    </div>

                    <Card
                      className={`p-4 md:p-5 transition-all ${
                        isCeremony
                          ? 'border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-transparent'
                          : isCompleted
                          ? 'opacity-80 bg-slate-50/50 dark:bg-slate-950/40'
                          : 'hover:border-amber-500/30'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-md">
                              {formatDate(event.event_date)}
                            </span>
                            {event.start_time && (
                              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {event.start_time} {event.end_time ? `- ${event.end_time}` : ''} WIB
                              </span>
                            )}
                            <Badge variant="neutral" className="text-[10px] uppercase">
                              {event.category}
                            </Badge>
                            {isOverdue && (
                              <Badge variant="danger" className="text-[10px] uppercase">
                                Terlewat
                              </Badge>
                            )}
                          </div>

                          <h4
                            className={`text-sm md:text-base font-bold ${
                              isCompleted
                                ? 'line-through text-slate-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {event.title}
                          </h4>

                          {event.location && (
                            <p className="text-xs text-slate-500 flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                              <span>{event.location}</span>
                            </p>
                          )}

                          {event.notes && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 italic pt-1">
                              "{event.notes}"
                            </p>
                          )}
                        </div>

                        {/* Status Toggle & Actions */}
                        <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0">
                          <Button
                            variant={isCompleted ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => onToggleStatus(event)}
                            className="text-xs h-8"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                            {isCompleted ? 'Selesai' : 'Tandai Selesai'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onOpenEditTimeline(event)}
                            className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-500"
                            title="Ubah"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteTimeline(event)}
                            className="h-8 w-8 p-0 text-slate-400 hover:text-rose-500"
                            title="Hapus"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW: Calendar Month View */}
      {viewMode === 'calendar' && (
        <Card className="p-6 space-y-4">
          {/* Month Navigator */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {currentMonth.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevMonth} className="h-8 w-8 p-0">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentMonth(new Date())}
                className="text-xs h-8 px-2.5"
              >
                Bulan Ini
              </Button>
              <Button variant="outline" size="sm" onClick={handleNextMonth} className="h-8 w-8 p-0">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 py-2">
            <div>Min</div>
            <div>Sen</div>
            <div>Sel</div>
            <div>Rab</div>
            <div>Kam</div>
            <div>Jum</div>
            <div>Sab</div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {/* Empty offset spaces */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`offset-${i}`} className="min-h-[85px] rounded-xl bg-slate-50/30 dark:bg-slate-900/20" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvents = getEventsForDay(day);
              const isToday =
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <div
                  key={`day-${day}`}
                  className={`min-h-[85px] p-1.5 rounded-xl border text-left flex flex-col justify-between transition ${
                    isToday
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20'
                      : 'border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        isToday ? 'bg-indigo-600 text-white' : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {day}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="text-[10px] font-bold text-amber-500">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 mt-1 overflow-y-auto max-h-[50px]">
                    {dayEvents.map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => onOpenEditTimeline(ev)}
                        className="text-[10px] p-1 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-medium truncate cursor-pointer hover:bg-amber-500/20 transition"
                        title={`${ev.title} (${ev.start_time || ''})`}
                      >
                        {ev.start_time ? `${ev.start_time} ` : ''}
                        {ev.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
