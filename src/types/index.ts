export * from '../../shared/types';

export interface Reorder {
  id: string;
  label: string;
  icon: string;
  path: string;
}

export interface ReminderItem {
  id: string;
  drugId: string;
  drugName: string;
  lastPurchaseDate: string;
  reminderDate: string;
  isOverdue: boolean;
}

export interface WorkOrder {
  id: string;
  settlementId: string;
  storeId: string;
  storeName: string;
  settlementDate: string;
  difference: number;
  status: string;
  assignee: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
