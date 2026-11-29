'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Bell } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Notification } from '@/lib/types';
import { formatNotificationDate, getIconForType } from '@/lib/notification-utils';
import { cn } from '@/lib/utils';

export default function NotificationsPage() {
  // State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [markingAllRead, setMarkingAllRead] = useState(false);
  const [markAllError, setMarkAllError] = useState<string | null>(null);

  // Fetch
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/notifications');
      if (res.data?.data) {
        setNotifications(res.data.data);
      }
    } catch (err: any) {
      setError(err.message || 'Gagal memuat notifikasi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Mark single as read (optimistic)
  const handleMarkRead = async (id: string) => {
    const previous = notifications;
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    try {
      await apiClient.put(`/notifications/${id}/read`);
    } catch {
      setNotifications(previous); // rollback
    }
  };

  // Mark all as read
  const handleMarkAllRead = async () => {
    setMarkingAllRead(true);
    setMarkAllError(null);
    try {
      await apiClient.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err: any) {
      setMarkAllError(err.message || 'Gagal menandai semua notifikasi dibaca');
    } finally {
      setMarkingAllRead(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // --- RENDER ---

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Notifikasi</h1>
          <p className="text-sm text-slate-500 mt-0.5">Semua notifikasi dan pembaruan akun Anda</p>
        </div>
        <div className="flex items-center gap-2">
          {unreadCount >= 1 && (
            <button
              onClick={handleMarkAllRead}
              disabled={markingAllRead}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 transition disabled:opacity-50"
            >
              {markingAllRead ? 'Menandai...' : 'Tandai Semua Dibaca'}
            </button>
          )}
          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="flex items-center justify-center h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-500 hover:text-indigo-500 transition disabled:opacity-40"
            title="Refresh"
          >
            <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} />
          </button>
        </div>
      </div>

      {/* Mark all error */}
      {markAllError && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm text-rose-600 dark:text-rose-400">
          {markAllError}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-4 animate-pulse">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-3 w-1/3 rounded bg-slate-100 dark:bg-slate-800" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 p-8 flex flex-col items-center gap-3 text-center">
          <Bell className="h-10 w-10 text-rose-400" />
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400">Data tidak dapat dimuat</p>
          <p className="text-xs text-rose-500">{error}</p>
          <button
            onClick={fetchNotifications}
            className="mt-1 px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold hover:bg-rose-600 transition"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && notifications.length === 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 p-12 flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
            <Bell className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Belum ada notifikasi</p>
          <p className="text-xs text-slate-400">Notifikasi baru akan muncul di sini</p>
        </div>
      )}

      {/* Notifications list */}
      {!loading && !error && notifications.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/60">
          {notifications.map((n) => {
            const Icon = getIconForType(n.type);
            const isUnread = !n.is_read;
            return (
              <div
                key={n.id}
                onClick={() => { if (isUnread) handleMarkRead(n.id); }}
                className={cn(
                  'flex items-start gap-3 p-4 transition-colors',
                  isUnread
                    ? 'bg-indigo-50/70 dark:bg-indigo-500/10 cursor-pointer hover:bg-indigo-100/70 dark:hover:bg-indigo-500/15'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                )}
              >
                {/* Icon */}
                <div className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  isUnread
                    ? 'bg-indigo-100 dark:bg-indigo-500/20'
                    : 'bg-slate-100 dark:bg-slate-800'
                )}>
                  <Icon className={cn('h-5 w-5', isUnread ? 'text-indigo-500' : 'text-slate-400')} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'text-sm text-slate-900 dark:text-slate-100',
                    isUnread ? 'font-semibold' : 'font-medium'
                  )}>
                    {n.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                    {formatNotificationDate(n.created_at)}
                  </p>
                </div>

                {/* Unread dot */}
                {isUnread && (
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
