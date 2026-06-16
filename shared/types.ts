export interface Store {
  id: string;
  name: string;
  region: string;
  address: string;
  manager: string;
  phone: string;
}

export interface Drug {
  id: string;
  name: string;
  spec: string;
  manufacturer: string;
  batchNo: string;
  productionDate: string;
  expiryDate: string;
  stock: number;
  safetyStock: number;
  price: number;
  isRx: boolean;
  storeId: string;
  storeName?: string;
}

export interface Prescription {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  drugs: { drugId: string; drugName: string; quantity: number; dosage: string }[];
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'transferred';
  assignedPharmacistId: string | null;
  assignedPharmacistName?: string;
  submittedAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
  storeId: string;
  storeName?: string;
}

export interface Pharmacist {
  id: string;
  name: string;
  isOnline: boolean;
  currentLoad: number;
  maxLoad: number;
  storeId: string;
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  points: number;
  level: 'normal' | 'silver' | 'gold' | 'platinum';
  joinDate: string;
  allergyHistory: string[];
  medicationHistory: { drugId: string; drugName: string; purchaseDate: string }[];
}

export interface ReplenishmentOrder {
  id: string;
  storeId: string;
  storeName?: string;
  items: { drugId: string; drugName: string; requestedQty: number; approvedQty: number | null }[];
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  createdAt: string;
  approvedAt: string | null;
  approverNote: string | null;
}

export interface InsuranceSettlement {
  id: string;
  storeId: string;
  storeName?: string;
  settlementDate: string;
  insuranceAmount: number;
  storeAmount: number;
  difference: number;
  status: 'matched' | 'mismatched' | 'resolved';
  workOrderId: string | null;
}

export interface InspectionTask {
  id: string;
  storeId: string;
  storeName?: string;
  inspectorId: string;
  inspectorName?: string;
  cycle: 'weekly' | 'monthly' | 'quarterly';
  status: 'pending' | 'in_progress' | 'completed';
  startDate: string;
  dueDate: string;
  completedDate: string | null;
  findings: InspectionFinding[];
}

export interface InspectionFinding {
  id: string;
  taskId: string;
  type: 'expiry' | 'temperature' | 'other';
  description: string;
  photos: string[];
  rectificationDeadline: string;
  rectificationStatus: 'pending' | 'in_progress' | 'completed' | 'overdue';
  rectificationNote: string | null;
}

export interface DashboardMetrics {
  todaySales: number;
  salesGrowth: number;
  avgPrescriptionTime: number;
  prescriptionTimeTrend: number;
  inventoryTurnover: number;
  turnoverTrend: number;
  activeMembers: number;
  memberGrowth: number;
  salesTrend: { date: string; amount: number }[];
  storeRanking: { storeId: string; storeName: string; sales: number }[];
  prescriptionStatus: { status: string; label: string; count: number }[];
  inventoryDistribution: { storeId: string; storeName: string; normal: number; warning: number; critical: number }[];
}

export type Role = 'admin' | 'inspector' | 'manager' | 'pharmacist' | 'clerk';
