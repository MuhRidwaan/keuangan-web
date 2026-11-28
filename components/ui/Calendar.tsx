'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  status?: 'pending' | 'completed' | 'cancelled';
}

interface CalendarProps {
  events: CalendarEvent[];
  onDateClick?: (dateISO: string) => void;
  onEventClick?: (eventId: string) => void;
  className?: string;
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const STATUS_DOT: Record<string, string> = {
  pending: 'bg-indigo-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-rose-500',
};

export function Calendar({ events, onDateClick, onEventClick, className }: CalendarProps) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  // Index events by date for quick lookup
  const eventsByDate = React.useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    for (const ev of events) {
      if (!ev.date) continue;
      const key = ev.date.slice(0, 10);
      (map[key] = map[key] || []).push(ev);
    }
    return map;
  }, [events]);

  const firstDay = new Date(viewYear, viewMonth, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(viewYear, viewMonth, d));
  while (cells.length % 7 !== 0) cells.push(null);

  const isToday = (d: Date | null) =>
    d && d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  };
  const goToday = () => {
    setViewMonth(today.getMonth());
    setViewYear(today.getFullYear());
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Calendar Header */}
      <div className="flex items-center justify-between px-2 pb-3">
        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 px-2 min-w-[120px] text-center">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </h3>
          <button onClick={nextMonth} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={goToday}
          className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 transition px-2 py-1 rounded-lg hover:bg-indigo-500/10"
        >
          Hari ini
        </button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 px-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-400 py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 px-1">
        {cells.map((cell, i) => {
          if (!cell) return <div key={i} className="min-h-[88px]" />;
          const dateISO = toISODate(cell);
          const dayEvents = eventsByDate[dateISO] || [];
          const todayCell = isToday(cell);

          return (
            <button
              key={i}
              onClick={() => onDateClick?.(dateISO)}
              className={cn(
                'min-h-[88px] rounded-lg border p-1.5 text-left transition-all flex flex-col gap-1',
                'hover:border-indigo-400 hover:bg-indigo-500/5',
                todayCell
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-slate-200 dark:border-slate-800'
              )}
            >
              <span
                className={cn(
                  'text-xs font-bold',
                  todayCell ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-300'
                )}
              >
                {cell.getDate()}
              </span>

              <div className="flex flex-col gap-0.5 overflow-hidden">
                {dayEvents.slice(0, 3).map((ev) => (
                  <button
                    key={ev.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick?.(ev.id);
                    }}
                    className={cn(
                      'text-[10px] leading-tight truncate px-1.5 py-0.5 rounded text-left transition-colors',
                      ev.status === 'completed'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : ev.status === 'cancelled'
                        ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 line-through'
                        : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                    )}
                  >
                    {ev.title}
                  </button>
                ))}
                {dayEvents.length > 3 && (
                  <span className="text-[10px] text-slate-400 px-1">+{dayEvents.length - 3} lagi</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

Calendar.displayName = 'Calendar';
