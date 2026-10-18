'use client';

import React, { useState, useMemo } from 'react';
import {
  Building2,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit2,
  Phone,
  Mail,
  User,
  Calendar,
  FileText,
  CheckCircle2,
  Clock,
  Banknote,
} from 'lucide-react';
import { WeddingVendor } from '@/lib/types';
import { formatIDR, formatDate } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CHECKLIST_CATEGORIES } from './WeddingChecklistTab';

interface WeddingVendorsTabProps {
  vendors: WeddingVendor[];
  onOpenAddVendor: () => void;
  onOpenEditVendor: (vendor: WeddingVendor) => void;
  onDeleteVendor: (vendor: WeddingVendor) => void;
}

export const WeddingVendorsTab: React.FC<WeddingVendorsTabProps> = ({
  vendors,
  onOpenAddVendor,
  onOpenEditVendor,
  onDeleteVendor,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      const matchSearch =
        v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (v.contact_person && v.contact_person.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (v.notes && v.notes.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (v.contract_ref && v.contract_ref.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchCat = selectedCategory === 'all' || v.category === selectedCategory;
      const matchStatus = selectedStatus === 'all' || v.booking_status === selectedStatus;

      return matchSearch && matchCat && matchStatus;
    });
  }, [vendors, searchQuery, selectedCategory, selectedStatus]);

  const bookedCount = vendors.filter(
    (v) => v.booking_status === 'booked' || v.booking_status === 'completed'
  ).length;

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/60 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span>Manajemen Vendor & Rekanan Pernikahan</span>
            <Badge variant="success" className="text-xs">
              {bookedCount} dari {vendors.length} Terkonfirmasi
            </Badge>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola kontrak, biaya penawaran (quote), status booking, dan tanggal follow-up rekanan.
          </p>
        </div>

        <Button onClick={onOpenAddVendor} size="sm" className="bg-amber-600 hover:bg-amber-500 text-xs shrink-0">
          <Plus className="h-4 w-4 mr-1.5" />
          Tambah Vendor
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama vendor, PIC, kontrak..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
        >
          <option value="all">Semua Kategori</option>
          {CHECKLIST_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
        >
          <option value="all">Semua Status Booking</option>
          <option value="in_discussion">Tahap Diskusi (In Discussion)</option>
          <option value="quoted">Penawaran Diterima (Quoted)</option>
          <option value="booked">Resmi Booking (Booked / DP)</option>
          <option value="completed">Pekerjaan Selesai (Completed)</option>
          <option value="cancelled">Dibatalkan (Cancelled)</option>
        </select>
      </div>

      {/* Vendor Grid Cards */}
      {filteredVendors.length === 0 ? (
        <Card className="p-12 text-center text-slate-400">
          <p className="text-sm font-semibold">Belum ada vendor terdaftar atau sesuai kriteria.</p>
          <p className="text-xs mt-1">Tambahkan vendor venue, katering, foto, atau rias Anda.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVendors.map((vendor) => {
            const isBooked = vendor.booking_status === 'booked';
            const isCompleted = vendor.booking_status === 'completed';

            return (
              <Card
                key={vendor.id}
                className="p-5 flex flex-col justify-between space-y-4 hover:border-amber-500/40 hover:shadow-lg transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="neutral" className="text-[10px] mb-1">
                        {vendor.category}
                      </Badge>
                      <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                        {vendor.name}
                      </h4>
                    </div>

                    <Badge
                      variant={
                        isCompleted
                          ? 'success'
                          : isBooked
                          ? 'success'
                          : vendor.booking_status === 'quoted'
                          ? 'warning'
                          : vendor.booking_status === 'cancelled'
                          ? 'danger'
                          : 'info'
                      }
                      className="text-[10px] uppercase font-bold shrink-0"
                    >
                      {vendor.booking_status}
                    </Badge>
                  </div>

                  {/* Financial snapshot */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Harga Penawaran:</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {formatIDR(vendor.quoted_price)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">DP Terbayar:</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatIDR(vendor.deposit_amount)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-800 pt-1">
                      <span className="text-slate-500">Sisa Pelunasan:</span>
                      <span className="font-bold text-amber-600 dark:text-amber-400">
                        {formatIDR(vendor.remaining_balance)}
                      </span>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {vendor.contact_person && (
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>{vendor.contact_person}</span>
                      </div>
                    )}
                    {vendor.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-mono text-[11px]">{vendor.phone}</span>
                      </div>
                    )}
                    {vendor.email && (
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{vendor.email}</span>
                      </div>
                    )}
                    {vendor.contract_ref && (
                      <div className="flex items-center gap-2 text-[11px] text-indigo-500">
                        <FileText className="h-3.5 w-3.5 shrink-0" />
                        <span>Ref: {vendor.contract_ref}</span>
                      </div>
                    )}
                    {vendor.follow_up_date && (
                      <div className="flex items-center gap-2 text-[11px] text-amber-600 dark:text-amber-400">
                        <Calendar className="h-3.5 w-3.5 shrink-0" />
                        <span>Follow-up: {formatDate(vendor.follow_up_date)}</span>
                      </div>
                    )}
                    {vendor.notes && (
                      <p className="text-[11px] text-slate-400 italic pt-1">
                        "{vendor.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer action buttons */}
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenEditVendor(vendor)}
                    className="text-xs h-8 px-2.5"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Ubah
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteVendor(vendor)}
                    className="text-xs h-8 px-2.5 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Hapus
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
