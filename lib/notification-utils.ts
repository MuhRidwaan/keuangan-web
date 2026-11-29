import { Bell, CalendarDays, PiggyBank, Receipt } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Format ISO 8601 datetime string ke format "DD MMMM YYYY, HH.mm WIB" (UTC+7).
 * Contoh: "2026-11-29T10:30:00Z" → "29 November 2026, 17.30 WIB"
 */
export function formatNotificationDate(isoString: string): string {
  const date = new Date(isoString);
  
  // Convert to UTC+7 (WIB)
  const wibOffset = 7 * 60; // minutes
  const utcMinutes = date.getUTCHours() * 60 + date.getUTCMinutes();
  const wibMinutes = utcMinutes + wibOffset;
  
  const wibDay = new Date(date);
  wibDay.setUTCMinutes(date.getUTCMinutes() + wibOffset);
  
  const day = wibDay.getUTCDate();
  const monthIndex = wibDay.getUTCMonth();
  const year = wibDay.getUTCFullYear();
  const hours = Math.floor(wibMinutes / 60) % 24;
  const minutes = wibMinutes % 60;

  // Handle day rollover when wibMinutes >= 24*60
  const totalWibMinutes = date.getUTCHours() * 60 + date.getUTCMinutes() + wibOffset;
  const finalDate = new Date(date.getTime() + wibOffset * 60 * 1000);
  
  const finalDay = finalDate.getUTCDate();
  const finalMonth = finalDate.getUTCMonth();
  const finalYear = finalDate.getUTCFullYear();
  const finalHours = finalDate.getUTCHours();
  const finalMinutes = finalDate.getUTCMinutes();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const hh = String(finalHours).padStart(2, '0');
  const mm = String(finalMinutes).padStart(2, '0');

  return `${finalDay} ${monthNames[finalMonth]} ${finalYear}, ${hh}.${mm} WIB`;
}

/**
 * Kembalikan ikon lucide yang sesuai berdasarkan notification type.
 * Selalu mengembalikan nilai non-null.
 */
export function getIconForType(type?: string): LucideIcon {
  switch (type) {
    case 'savings':
      return PiggyBank;
    case 'agenda':
      return CalendarDays;
    case 'transaction':
      return Receipt;
    default:
      return Bell;
  }
}

/**
 * Format unread badge count. Jangan panggil bila count === 0.
 */
export function formatBadgeCount(count: number): string {
  return count > 99 ? '99+' : String(count);
}
