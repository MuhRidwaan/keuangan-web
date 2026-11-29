'use client';

import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  ArrowLeftRight,
  Wallet as WalletIcon,
  Landmark,
  Smartphone,
  TrendingUp,
  Star,
  RefreshCw,
} from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/providers/ToastProvider';
import { formatIDR, formatDate } from '@/lib/utils';
import { walletApi, CreateWalletPayload, UpdateWalletPayload } from '@/lib/wallet-api';
import { Wallet, WalletTransfer } from '@/lib/types';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { DatePicker } from '@/components/ui/DatePicker';

const WALLET_TYPES = [
  { value: 'cash', label: 'Tunai / Cash' },
  { value: 'bank', label: 'Rekening Bank' },
  { value: 'ewallet', label: 'E-Wallet' },
  { value: 'investment', label: 'Investasi' },
  { value: 'other', label: 'Lainnya' },
];

const WALLET_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6', '#64748b', '#1e293b',
];

function getTypeLabel(type: string) {
  return WALLET_TYPES.find((t) => t.value === type)?.label ?? type;
}

function getTypeIcon(type: string) {
  switch (type) {
    case 'bank': return <Landmark className="h-5 w-5" />;
    case 'ewallet': return <Smartphone className="h-5 w-5" />;
    case 'investment': return <TrendingUp className="h-5 w-5" />;
    default: return <WalletIcon className="h-5 w-5" />;
  }
}

const defaultForm: CreateWalletPayload = {
  name: '',
  type: 'cash',
  initial_balance: 0,
  color: '#6366f1',
  icon: 'wallet',
  is_default: false,
};

const defaultTransferForm = {
  from_wallet_id: '',
  to_wallet_id: '',
  amount: '',
  admin_fee: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
};

export default function WalletsPage() {
  const { toast } = useToast();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [transfers, setTransfers] = useState<WalletTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Modals
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form
  const [walletForm, setWalletForm] = useState<CreateWalletPayload>(defaultForm);
  const [transferForm, setTransferForm] = useState(defaultTransferForm);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [walletRes, transferRes] = await Promise.all([
        walletApi.getAll(),
        walletApi.getTransfers(),
      ]);
      setWallets(walletRes.items ?? []);
      setTotalBalance(walletRes.total_balance ?? 0);
      setTransfers(transferRes);
    } catch (err: any) {
      toast('error', 'Gagal memuat data dompet');
    } finally {
      setLoading(false);
    }
  };

  // --- Wallet CRUD ---
  const handleOpenCreate = () => {
    setEditingWallet(null);
    setWalletForm(defaultForm);
    setIsWalletModalOpen(true);
  };

  const handleOpenEdit = (w: Wallet) => {
    setEditingWallet(w);
    setWalletForm({
      name: w.name,
      type: w.type,
      initial_balance: w.initial_balance,
      color: w.color,
      icon: w.icon,
      is_default: w.is_default,
    });
    setIsWalletModalOpen(true);
  };

  const handleSaveWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletForm.name) {
      toast('error', 'Nama dompet wajib diisi');
      return;
    }
    setIsSaving(true);
    try {
      if (editingWallet) {
        const payload: UpdateWalletPayload = {
          name: walletForm.name,
          type: walletForm.type,
          initial_balance: Number(walletForm.initial_balance),
          color: walletForm.color,
          icon: walletForm.icon,
          is_default: walletForm.is_default,
        };
        await walletApi.update(editingWallet.id, payload);
        toast('success', 'Dompet berhasil diperbarui');
      } else {
        await walletApi.create({
          ...walletForm,
          initial_balance: Number(walletForm.initial_balance),
        });
        toast('success', 'Dompet baru berhasil dibuat');
      }
      setIsWalletModalOpen(false);
      fetchData();
    } catch (err: any) {
      toast('error', err.message || 'Gagal menyimpan dompet');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWallet = async () => {
    if (!deletingId) return;
    try {
      await walletApi.delete(deletingId);
      toast('success', 'Dompet berhasil dihapus');
      setIsDeleteModalOpen(false);
      setDeletingId(null);
      fetchData();
    } catch (err: any) {
      toast('error', err.message || 'Gagal menghapus dompet');
    }
  };

  // --- Transfer ---
  const handleSaveTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferForm.from_wallet_id || !transferForm.to_wallet_id || !transferForm.amount) {
      toast('error', 'Lengkapi semua data transfer');
      return;
    }
    if (transferForm.from_wallet_id === transferForm.to_wallet_id) {
      toast('error', 'Dompet asal dan tujuan tidak boleh sama');
      return;
    }
    setIsSaving(true);
    try {
      await walletApi.transfer({
        from_wallet_id: transferForm.from_wallet_id,
        to_wallet_id: transferForm.to_wallet_id,
        amount: Number(transferForm.amount),
        admin_fee: Number(transferForm.admin_fee) || 0,
        date: transferForm.date,
        notes: transferForm.notes || undefined,
      });
      toast('success', 'Transfer antar dompet berhasil dicatat');
      setIsTransferModalOpen(false);
      setTransferForm(defaultTransferForm);
      fetchData();
    } catch (err: any) {
      toast('error', err.message || 'Gagal mencatat transfer');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return <PageSkeleton title="Memuat Dompet Saya..." />;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            Dompet Saya 👛
          </h1>
          <p className="text-xs text-slate-500 mt-1">Kelola rekening, e-wallet, dan saldo antar dompet Anda</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => {
            setTransferForm({ ...defaultTransferForm, from_wallet_id: wallets.find(w => w.is_default)?.id ?? '' });
            setIsTransferModalOpen(true);
          }}>
            <ArrowLeftRight className="h-4 w-4 mr-1 text-indigo-500" /> Transfer Dana
          </Button>
          <Button variant="secondary" size="sm" onClick={handleOpenCreate}>
            <Plus className="h-4 w-4 mr-1" /> Tambah Dompet
          </Button>
        </div>
      </div>

      {/* Total Balance Strip */}
      <Card className="p-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-0">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-indigo-200 font-semibold uppercase tracking-wider">Total Saldo Semua Dompet</p>
            <p className="text-3xl font-black mt-1">{formatIDR(totalBalance)}</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
            <WalletIcon className="h-7 w-7 text-white" />
          </div>
        </div>
        <p className="text-xs text-indigo-200 mt-2">{wallets.length} dompet terdaftar</p>
      </Card>

      {/* Wallet Cards */}
      {wallets.length === 0 ? (
        <Card className="p-10 text-center text-slate-400 text-sm">
          Belum ada dompet. Buat dompet pertama Anda!
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wallets.map((w) => (
            <Card key={w.id} className="p-5 space-y-4 relative overflow-hidden">
              {/* Color accent */}
              <div
                className="absolute top-0 left-0 right-0 h-1 rounded-t-xl"
                style={{ backgroundColor: w.color }}
              />

              <div className="flex items-start justify-between pt-1">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white shrink-0"
                    style={{ backgroundColor: w.color }}
                  >
                    {getTypeIcon(w.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{w.name}</p>
                      {w.is_default && (
                        <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{getTypeLabel(w.type)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(w)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  {!w.is_default && (
                    <button
                      onClick={() => { setDeletingId(w.id); setIsDeleteModalOpen(true); }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 mb-0.5">Saldo Saat Ini</p>
                <p
                  className="text-xl font-black"
                  style={{ color: w.color }}
                >
                  {formatIDR(w.current_balance ?? 0)}
                </p>
              </div>

              <div className="flex gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <p className="text-slate-400">Pemasukan</p>
                  <p className="font-semibold text-emerald-500">{formatIDR(w.total_income ?? 0)}</p>
                </div>
                <div>
                  <p className="text-slate-400">Pengeluaran</p>
                  <p className="font-semibold text-rose-500">{formatIDR(w.total_expense ?? 0)}</p>
                </div>
                <div>
                  <p className="text-slate-400">Saldo Awal</p>
                  <p className="font-semibold text-slate-500">{formatIDR(w.initial_balance)}</p>
                </div>
              </div>

              {w.is_default && (
                <Badge variant="info" className="text-[10px]">★ Dompet Utama</Badge>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Transfer History */}
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-indigo-500" /> Riwayat Transfer Antar Dompet
        </h2>
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="p-3.5">Tanggal</th>
                  <th className="p-3.5">Dari</th>
                  <th className="p-3.5">Ke</th>
                  <th className="p-3.5 text-right">Jumlah</th>
                  <th className="p-3.5 text-right">Biaya Admin</th>
                  <th className="p-3.5">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {transfers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      Belum ada riwayat transfer antar dompet
                    </td>
                  </tr>
                ) : (
                  transfers.map((tr) => (
                    <tr key={tr.id} className="hover:bg-slate-100/60 dark:hover:bg-slate-800/40 transition">
                      <td className="p-3.5 font-medium whitespace-nowrap">{formatDate(tr.date)}</td>
                      <td className="p-3.5">
                        <span className="font-semibold text-rose-500">{tr.from_wallet?.name ?? tr.from_wallet_id.slice(0, 8)}</span>
                      </td>
                      <td className="p-3.5">
                        <span className="font-semibold text-emerald-500">{tr.to_wallet?.name ?? tr.to_wallet_id.slice(0, 8)}</span>
                      </td>
                      <td className="p-3.5 text-right font-extrabold text-indigo-500">{formatIDR(tr.amount)}</td>
                      <td className="p-3.5 text-right text-slate-400">{tr.admin_fee > 0 ? formatIDR(tr.admin_fee) : '-'}</td>
                      <td className="p-3.5 text-slate-400 max-w-xs truncate">{tr.notes || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Modal Add / Edit Wallet */}
      <Modal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        title={editingWallet ? 'Edit Dompet' : 'Tambah Dompet Baru'}
      >
        <form onSubmit={handleSaveWallet} className="space-y-4">
          <Input
            label="Nama Dompet"
            type="text"
            placeholder="Contoh: BCA Utama, GoPay, Dompet Tunai"
            value={walletForm.name}
            onChange={(e) => setWalletForm({ ...walletForm, name: e.target.value })}
            required
          />

          <Select
            label="Tipe Dompet"
            value={walletForm.type}
            onChange={(e) => setWalletForm({ ...walletForm, type: e.target.value as any })}
            options={WALLET_TYPES}
          />

          <Input
            label="Saldo Awal (Rp)"
            type="number"
            placeholder="0"
            value={String(walletForm.initial_balance ?? 0)}
            onChange={(e) => setWalletForm({ ...walletForm, initial_balance: Number(e.target.value) })}
          />

          {/* Color Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">Warna Dompet</label>
            <div className="flex flex-wrap gap-2">
              {WALLET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setWalletForm({ ...walletForm, color: c })}
                  className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: walletForm.color === c ? 'white' : 'transparent',
                    outline: walletForm.color === c ? `2px solid ${c}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Is Default Toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={walletForm.is_default ?? false}
              onChange={(e) => setWalletForm({ ...walletForm, is_default: e.target.checked })}
              className="h-4 w-4 rounded accent-indigo-500"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">Jadikan sebagai Dompet Utama</span>
          </label>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsWalletModalOpen(false)}>Batal</Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              {editingWallet ? 'Simpan Perubahan' : 'Buat Dompet'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Transfer */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title="Transfer Antar Dompet"
      >
        <form onSubmit={handleSaveTransfer} className="space-y-4">
          <Select
            label="Dari Dompet"
            value={transferForm.from_wallet_id}
            onChange={(e) => setTransferForm({ ...transferForm, from_wallet_id: e.target.value })}
            options={wallets.map((w) => ({ value: w.id, label: `${w.name} (${formatIDR(w.current_balance ?? 0)})` }))}
            required
          />

          <Select
            label="Ke Dompet"
            value={transferForm.to_wallet_id}
            onChange={(e) => setTransferForm({ ...transferForm, to_wallet_id: e.target.value })}
            options={wallets.map((w) => ({ value: w.id, label: w.name }))}
            required
          />

          <Input
            label="Jumlah Transfer (Rp)"
            type="number"
            placeholder="0"
            value={transferForm.amount}
            onChange={(e) => setTransferForm({ ...transferForm, amount: e.target.value })}
            required
          />

          <Input
            label="Biaya Admin (Rp) — opsional"
            type="number"
            placeholder="0"
            value={transferForm.admin_fee}
            onChange={(e) => setTransferForm({ ...transferForm, admin_fee: e.target.value })}
          />

          <DatePicker
            label="Tanggal Transfer"
            value={transferForm.date}
            onChange={(val) => setTransferForm({ ...transferForm, date: val })}
            required
          />

          <Input
            label="Catatan (opsional)"
            type="text"
            placeholder="Contoh: Top up GoPay dari BCA"
            value={transferForm.notes}
            onChange={(e) => setTransferForm({ ...transferForm, notes: e.target.value })}
          />

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsTransferModalOpen(false)}>Batal</Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>Catat Transfer</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Confirm Delete */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Konfirmasi Hapus Dompet"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Apakah Anda yakin ingin menghapus dompet ini? Dompet hanya bisa dihapus jika tidak memiliki riwayat transaksi atau transfer.
          </p>
          <div className="flex justify-end gap-2 pt-4 border-t border-slate-800">
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Batal</Button>
            <Button variant="danger" onClick={handleDeleteWallet}>Ya, Hapus</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
