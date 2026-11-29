export interface MetaResponse {
  code: number;
  status: string;
  message: string;
}

export interface APIResponse<T = any> {
  meta: MetaResponse;
  data: T;
}

export interface User {
  id: string;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export type CategoryType = 'income' | 'expense';

export interface Category {
  id: string;
  user_id?: string | null;
  name: string;
  type: CategoryType;
  icon?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type WalletType = 'cash' | 'bank' | 'ewallet' | 'investment' | 'other';

export interface Wallet {
  id: string;
  user_id: string;
  name: string;
  type: WalletType;
  initial_balance: number;
  color: string;
  icon: string;
  is_default: boolean;
  created_at?: string;
  updated_at?: string;
  // Computed by API
  current_balance?: number;
  total_income?: number;
  total_expense?: number;
}

export interface WalletTransfer {
  id: string;
  user_id: string;
  from_wallet_id: string;
  to_wallet_id: string;
  from_wallet?: Wallet;
  to_wallet?: Wallet;
  amount: number;
  admin_fee: number;
  date: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WalletListResponse {
  items: Wallet[];
  total_balance: number;
}

export interface Transaction {
  id: string;
  user_id: string;
  wallet_id?: string | null;
  wallet?: Wallet | null;
  category_id: string;
  category?: Category;
  amount: number;
  date: string;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id?: string | null;
  category?: Category | null;
  amount: number;
  month: number;
  year: number;
  spent_amount?: number; // Calculated dynamically on frontend/report
  created_at?: string;
  updated_at?: string;
}

export interface AgendaMember {
  id: string;
  agenda_id: string;
  user_id: string;
  user?: User;
  role: 'owner' | 'member';
  created_at?: string;
}

export type AgendaStatus = 'pending' | 'completed' | 'cancelled';

export interface Agenda {
  id: string;
  title: string;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  status: AgendaStatus;
  members?: AgendaMember[];
  created_at?: string;
  updated_at?: string;
}

export type ContributionType = 'in' | 'out';

export interface SavingContribution {
  id: string;
  goal_id: string;
  user_id: string;
  user?: User;
  amount: number;
  type: ContributionType;
  date: string;
  contributor_name?: string;
  created_at?: string;
}

export interface SavingMember {
  id: string;
  goal_id: string;
  user_id: string;
  user?: User;
  role: 'owner' | 'member';
  created_at?: string;
}

export interface SavingGoal {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  members?: SavingMember[];
  contributions?: SavingContribution[];
  created_at?: string;
  updated_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type?: string;
  is_read: boolean;
  created_at: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
}

export interface FinancialReportData {
  total_income: number;
  total_expense: number;
  net_income: number;
  transactions_count: number;
  daily_average_expense: number;
  category_breakdown: Array<{
    category_id: string;
    category_name: string;
    type: CategoryType;
    total: number;
    percentage: number;
  }>;
}

// Wedding Planner Types
export type WeddingChecklistCategory =
  | 'Venue & Ceremony'
  | 'Catering & Cake'
  | 'Decoration & Flowers'
  | 'Wedding Attire & Makeup'
  | 'Photography & Videography'
  | 'Invitations & Stationery'
  | 'Entertainment & Music'
  | 'Transportation & Accommodation'
  | 'Legal Documents'
  | 'Honeymoon & Misc'
  | string;

export type WeddingPriority = 'low' | 'medium' | 'high';
export type WeddingTaskStatus = 'pending' | 'in_progress' | 'completed';
export type WeddingPaymentStatus = 'unpaid' | 'deposit_paid' | 'paid';
export type WeddingGuestSide = 'bride' | 'groom' | 'both';
export type WeddingInvitationStatus = 'not_sent' | 'sent' | 'delivered';
export type WeddingRsvpStatus = 'pending' | 'attending' | 'declined';
export type WeddingVendorBookingStatus = 'in_discussion' | 'quoted' | 'booked' | 'completed' | 'cancelled';
export type WeddingTimelineCategory = 'task' | 'meeting' | 'fitting' | 'payment' | 'rehearsal' | 'ceremony' | 'appointment' | string;

export interface WeddingChecklist {
  id: string;
  wedding_id: string;
  title: string;
  description?: string | null;
  category: WeddingChecklistCategory;
  due_date?: string | null;
  priority: WeddingPriority;
  status: WeddingTaskStatus;
  estimated_cost?: number | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WeddingBudget {
  id: string;
  wedding_id: string;
  vendor_id?: string | null;
  item_name: string;
  category: string;
  planned_cost: number;
  actual_cost: number;
  deposit_paid: number;
  due_date?: string | null;
  payment_status: WeddingPaymentStatus;
  transaction_id?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WeddingGuest {
  id: string;
  wedding_id: string;
  name: string;
  contact?: string | null;
  side: WeddingGuestSide;
  invitation_status: WeddingInvitationStatus;
  rsvp_status: WeddingRsvpStatus;
  attendees_count: number;
  meal_preference?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WeddingVendor {
  id: string;
  wedding_id: string;
  name: string;
  category: string;
  contact_person?: string | null;
  phone?: string | null;
  email?: string | null;
  quoted_price: number;
  booking_status: WeddingVendorBookingStatus;
  deposit_amount: number;
  remaining_balance: number;
  contract_ref?: string | null;
  follow_up_date?: string | null;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface WeddingTimelineEvent {
  id: string;
  wedding_id: string;
  title: string;
  category: WeddingTimelineCategory;
  event_date: string;
  start_time?: string | null;
  end_time?: string | null;
  location?: string | null;
  status: 'upcoming' | 'completed' | 'overdue';
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Wedding {
  id: string;
  user_id: string;
  title: string;
  bride_name: string;
  groom_name: string;
  wedding_date: string;
  venue_name?: string | null;
  total_budget: number;
  notes?: string | null;
  status: string;
  checklists?: WeddingChecklist[];
  budgets?: WeddingBudget[];
  guests?: WeddingGuest[];
  vendors?: WeddingVendor[];
  timelines?: WeddingTimelineEvent[];
  created_at?: string;
  updated_at?: string;
}

export interface WeddingStats {
  countdown_days: number;
  total_tasks: number;
  completed_tasks: number;
  progress_percentage: number;
  total_planned_budget: number;
  total_actual_expense: number;
  remaining_budget: number;
  total_deposits_paid: number;
  outstanding_payments: number;
  budget_utilization_pct: number;
  total_guests: number;
  total_attending_pax: number;
  rsvp_attending_count: number;
  rsvp_pending_count: number;
  rsvp_declined_count: number;
  total_vendors: number;
  booked_vendors_count: number;
  upcoming_events_count: number;
}

export interface WeddingOverviewData {
  wedding: Wedding;
  stats: WeddingStats;
}

