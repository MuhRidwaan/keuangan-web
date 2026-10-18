'use client';

import React, { useState, useMemo } from 'react';
import {
  Wallet,
  TrendingDown,
  AlertCircle,
  Plus,
  Search,
  Filter,
  Trash2,
  Edit2,
  Calendar,
  PieChart as PieIcon,
  CheckCircle2,
  Clock,
  ArrowUpDown,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { WeddingBudget, WeddingStats } from '@/lib/types';
import { formatIDR, formatDate } from '@/lib/utils';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CHECKLIST_CATEGORIES } from './WeddingChecklistTab';

interface WeddingBudgetTabProps {
  budgets: WeddingBudget[];
  stats: WeddingStats;
  onOpenAddExpense: () => void;
  onOpenEditExpense: (item: WeddingBudget) => void;
  onDeleteExpense: (item: WeddingBudget) => void;
}

const CHART_COLORS = [
  '#f59e0b', // amber
  '#10b981', // emerald
  '#6366f1', // indigo
  '#ec4899', // pink
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#f97316', // orange
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#e11d48', // rose
];

export const WeddingBudgetTab: React.FC<WeddingBudgetTabProps> = ({
  budgets,
  stats,
  onOpenAddExpense,
  onOpenEditExpense,
  onDeleteExpense,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'actual' | 'date'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Chart Data preparation
  const categoryChartData = useMemo(() => {
    const map = new Map<string, number>();
    budgets.forEach((b) => {
      const current = map.get(b.category) || 0;
      map.set(b.category, current + (b.actual_cost || b.planned_cost || 0));
    });

    const data: Array<{ name: string; value: number }> = [];
    map.forEach((value, name) => {
      if (value > 0) {
        data.push({ name, value });
      }
    });
    return data.sort((a, b) => b.value - a.value);
  }, [budgets]);

  // Filtered & Sorted budgets
  const filteredBudgets = useMemo(() => {
    return budgets
      .filter((item) => {
        const matchSearch =
          item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchCat = selectedCategory === 'all' || item.category === selectedCategory;
        const matchStatus = selectedStatus === 'all' || item.payment_status === selectedStatus;

        return matchSearch && matchCat && matchStatus;
      })
      .sort((a, b) => {
        let diff = 0;
        if (sortBy === 'name') {
          diff = a.item_name.localeCompare(b.item_name);
        } else if (sortBy === 'actual') {
          diff = (a.actual_cost || 0) - (b.actual_cost || 0);
        } else if (sortBy === 'date') {
          const dateA = a.due_date ? new Date(a.due_date).getTime() : 0;
          const dateB = b.due_date ? new Date(b.due_date).getTime() : 0;
          diff = dateA - dateB;
        }
        return sortOrder === 'asc' ? diff : -diff;
      });
  }, [budgets, searchQuery, selectedCategory, selectedStatus, sortBy, sortOrder]);

  const toggleSort = (type: 'name' | 'actual' | 'date') => {
    if (sortBy === type) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(type);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-6">
      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="p-5 border-amber-500/20 bg-amber-500/5">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Anggaran Rencana</span>
            <Wallet className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
            {formatIDR(stats.total_planned_budget)}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex justify-between">
            <span>Sisa Tersedia:</span>
            <span className={`font-bold ${stats.remaining_budget >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
              {formatIDR(stats.remaining_budget)}
            </span>
          </div>
        </Card>

        <Card className="p-5 border-rose-500/20 bg-rose-500/5">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Biaya Aktual</span>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {formatIDR(stats.total_actual_expense)}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex justify-between">
            <span>Utilisasi Anggaran:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {stats.budget_utilization_pct}%
            </span>
          </div>
        </Card>

        <Card className="p-5 border-indigo-500/20 bg-indigo-500/5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pelunasan Tertunda</span>
            <AlertCircle className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {formatIDR(stats.outstanding_payments)}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex justify-between">
            <span>DP Sudah Terbayar:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {formatIDR(stats.total_deposits_paid)}
            </span>
          </div>
        </Card>
      </div>

      {/* Chart & Category Breakdown Section */}
      {categoryChartData.length > 0 && (
        <Card className="p-6">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <PieIcon className="h-5 w-5 text-amber-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Distribusi Pengeluaran Per Kategori
              </h3>
            </div>
            <span className="text-xs text-slate-400">Berdasarkan Biaya Aktual</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Chart */}
            <div className="lg:col-span-6 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => [formatIDR(Number(value) || 0), 'Pengeluaran']}
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.95)',
                      borderRadius: '12px',
                      border: '1px solid #334155',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Category breakdown legend list */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {categoryChartData.map((cat, idx) => {
                const totalExp = stats.total_actual_expense || 1;
                const pct = Math.round((cat.value / totalExp) * 100);

                return (
                  <div
                    key={cat.name}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className="h-3 w-3 rounded-full shrink-0"
                        style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-300 truncate">
                        {cat.name}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {formatIDR(cat.value)}
                      </span>
                      <span className="text-[10px] text-slate-400 block">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      )}

      {/* Action and Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/60 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          {/* Search */}
          <div className="relative min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari item pengeluaran..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="all">Semua Kategori</option>
            {CHECKLIST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Payment Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          >
            <option value="all">Semua Status Bayar</option>
            <option value="unpaid">Belum Dibayar (Unpaid)</option>
            <option value="deposit_paid">DP Terbayar (Deposit)</option>
            <option value="paid">Lunas (Paid in Full)</option>
          </select>
        </div>

        <Button onClick={onOpenAddExpense} size="sm" className="bg-emerald-600 hover:bg-emerald-500 text-xs shrink-0">
          <Plus className="h-4 w-4 mr-1.5" />
          Tambah Pengeluaran
        </Button>
      </div>

      {/* Detailed Expense Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/75 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <th className="p-3.5 pl-6 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100" onClick={() => toggleSort('name')}>
                  <div className="flex items-center gap-1.5">
                    <span>Pos / Pengeluaran</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 text-right">Rencana Biaya</th>
                <th className="p-3.5 text-right cursor-pointer hover:text-slate-900 dark:hover:text-slate-100" onClick={() => toggleSort('actual')}>
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Biaya Aktual</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="p-3.5 text-right">DP Dibayar</th>
                <th className="p-3.5 text-right">Sisa Tagihan</th>
                <th className="p-3.5 cursor-pointer hover:text-slate-900 dark:hover:text-slate-100" onClick={() => toggleSort('date')}>
                  <div className="flex items-center gap-1.5">
                    <span>Jatuh Tempo</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </div>
                </th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 pr-6 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredBudgets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-slate-400">
                    Belum ada data pengeluaran pernikahan. Klik tombol "Tambah Pengeluaran" di atas.
                  </td>
                </tr>
              ) : (
                filteredBudgets.map((item) => {
                  const balance = (item.actual_cost || 0) - (item.deposit_paid || 0);

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition"
                    >
                      <td className="p-3.5 pl-6 font-bold text-slate-900 dark:text-slate-100">
                        {item.item_name}
                        {item.notes && (
                          <span className="block text-[11px] font-normal text-slate-400 mt-0.5">
                            {item.notes}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <Badge variant="neutral" className="text-[10px]">
                          {item.category}
                        </Badge>
                      </td>
                      <td className="p-3.5 text-right font-medium text-slate-500">
                        {formatIDR(item.planned_cost)}
                      </td>
                      <td className="p-3.5 text-right font-bold text-slate-900 dark:text-slate-100">
                        {formatIDR(item.actual_cost)}
                      </td>
                      <td className="p-3.5 text-right font-medium text-emerald-600 dark:text-emerald-400">
                        {formatIDR(item.deposit_paid)}
                      </td>
                      <td className="p-3.5 text-right font-bold text-amber-600 dark:text-amber-400">
                        {formatIDR(balance)}
                      </td>
                      <td className="p-3.5 text-slate-500 whitespace-nowrap">
                        {formatDate(item.due_date || '')}
                      </td>
                      <td className="p-3.5 text-center">
                        <Badge
                          variant={
                            item.payment_status === 'paid'
                              ? 'success'
                              : item.payment_status === 'deposit_paid'
                              ? 'warning'
                              : 'danger'
                          }
                          className="text-[10px] uppercase font-bold"
                        >
                          {item.payment_status === 'paid'
                            ? 'Lunas'
                            : item.payment_status === 'deposit_paid'
                            ? 'DP Terbayar'
                            : 'Belum Bayar'}
                        </Badge>
                      </td>
                      <td className="p-3.5 pr-6 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onOpenEditExpense(item)}
                            className="p-1 rounded text-slate-400 hover:text-indigo-500"
                            title="Ubah"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteExpense(item)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500"
                            title="Hapus"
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
