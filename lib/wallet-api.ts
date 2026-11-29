import { apiClient } from './api';
import { Wallet, WalletListResponse, WalletTransfer } from './types';

export interface CreateWalletPayload {
  name: string;
  type?: 'cash' | 'bank' | 'ewallet' | 'investment' | 'other';
  initial_balance?: number;
  color?: string;
  icon?: string;
  is_default?: boolean;
}

export interface UpdateWalletPayload {
  name?: string;
  type?: 'cash' | 'bank' | 'ewallet' | 'investment' | 'other';
  initial_balance?: number;
  color?: string;
  icon?: string;
  is_default?: boolean;
}

export interface CreateTransferPayload {
  from_wallet_id: string;
  to_wallet_id: string;
  amount: number;
  admin_fee?: number;
  date: string;
  notes?: string;
}

export const walletApi = {
  getAll: async (): Promise<WalletListResponse> => {
    const res = await apiClient.get('/wallets');
    return res.data?.data;
  },

  create: async (payload: CreateWalletPayload): Promise<Wallet> => {
    const res = await apiClient.post('/wallets', payload);
    return res.data?.data;
  },

  update: async (id: string, payload: UpdateWalletPayload): Promise<Wallet> => {
    const res = await apiClient.put(`/wallets/${id}`, payload);
    return res.data?.data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/wallets/${id}`);
  },

  transfer: async (payload: CreateTransferPayload): Promise<WalletTransfer> => {
    const res = await apiClient.post('/wallets/transfer', payload);
    return res.data?.data;
  },

  getTransfers: async (): Promise<WalletTransfer[]> => {
    const res = await apiClient.get('/wallets/transfers');
    const data = res.data?.data;
    return Array.isArray(data) ? data : [];
  },
};
