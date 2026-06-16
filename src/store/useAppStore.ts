import { create } from 'zustand';
import api from '@/api/client';
import type {
  DashboardMetrics, Drug, Prescription, Pharmacist, Member,
  ReplenishmentOrder, InsuranceSettlement, InspectionTask, Store as StoreType
} from '@/types';

interface AppState {
  currentUser: { id: string; name: string; role: string } | null;
  selectedRegion: string | null;
  selectedDateRange: { start: string; end: string } | null;
  regions: string[];
  stores: StoreType[];

  dashboardMetrics: DashboardMetrics | null;
  isDashboardLoading: boolean;
  lastUpdated: string | null;

  drugs: Drug[];
  isDrugsLoading: boolean;

  prescriptions: Prescription[];
  pharmacists: Pharmacist[];
  isPrescriptionsLoading: boolean;

  members: Member[];
  isMembersLoading: boolean;

  replenishmentOrders: ReplenishmentOrder[];
  isReplenishmentLoading: boolean;

  insuranceSettlements: InsuranceSettlement[];
  isInsuranceLoading: boolean;

  inspectionTasks: InspectionTask[];
  isInspectionLoading: boolean;

  message: { type: 'success' | 'error' | 'info'; text: string } | null;

  setSelectedRegion: (region: string | null) => void;
  setSelectedDateRange: (range: { start: string; end: string } | null) => void;
  setMessage: (msg: { type: 'success' | 'error' | 'info'; text: string } | null) => void;

  fetchRegions: () => Promise<void>;
  fetchStores: () => Promise<void>;
  fetchDashboardMetrics: () => Promise<void>;
  fetchDrugs: (filters?: Record<string, string>) => Promise<void>;
  warehouseDrug: (data: Partial<Drug>) => Promise<void>;
  fetchPrescriptions: () => Promise<void>;
  fetchPharmacists: () => Promise<void>;
  assignPrescription: (id: string, pharmacistId: string) => Promise<void>;
  reviewPrescription: (id: string, result: 'approved' | 'rejected', note?: string) => Promise<void>;
  transferPrescription: (id: string) => Promise<void>;
  fetchMembers: (keyword?: string) => Promise<void>;
  fetchReplenishmentOrders: () => Promise<void>;
  approveReplenishment: (id: string, approved: boolean, note?: string, items?: { approvedQty: number }[]) => Promise<void>;
  fetchInsuranceSettlements: () => Promise<void>;
  fetchInspectionTasks: () => Promise<void>;
  reportFinding: (data: Record<string, unknown>) => Promise<void>;
  submitRectification: (id: string, note: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: { id: 'U001', name: '系统管理员', role: 'admin' },
  selectedRegion: null,
  selectedDateRange: null,
  regions: [],
  stores: [],

  dashboardMetrics: null,
  isDashboardLoading: false,
  lastUpdated: null,

  drugs: [],
  isDrugsLoading: false,

  prescriptions: [],
  pharmacists: [],
  isPrescriptionsLoading: false,

  members: [],
  isMembersLoading: false,

  replenishmentOrders: [],
  isReplenishmentLoading: false,

  insuranceSettlements: [],
  isInsuranceLoading: false,

  inspectionTasks: [],
  isInspectionLoading: false,

  message: null,

  setSelectedRegion: (region) => set({ selectedRegion: region }),
  setSelectedDateRange: (range) => set({ selectedDateRange: range }),
  setMessage: (msg) => { set({ message: msg }); if (msg) setTimeout(() => set({ message: null }), 3000); },

  fetchRegions: async () => {
    try {
      const data = await api.get<string[]>('/stores/regions');
      set({ regions: data });
    } catch (e) { console.error(e); }
  },

  fetchStores: async () => {
    try {
      const data = await api.get<StoreType[]>('/stores');
      set({ stores: data });
    } catch (e) { console.error(e); }
  },

  fetchDashboardMetrics: async () => {
    set({ isDashboardLoading: true });
    try {
      const { selectedRegion, selectedDateRange } = get();
      const params = new URLSearchParams();
      if (selectedRegion) params.set('region', selectedRegion);
      if (selectedDateRange) params.set('dateRange', JSON.stringify(selectedDateRange));
      const data = await api.get<DashboardMetrics & { timestamp: string }>(`/dashboard/metrics?${params}`);
      set({ dashboardMetrics: data, lastUpdated: data.timestamp, isDashboardLoading: false });
    } catch (e) {
      set({ isDashboardLoading: false });
      console.error(e);
    }
  },

  fetchDrugs: async (filters) => {
    set({ isDrugsLoading: true });
    try {
      const params = new URLSearchParams(filters || {});
      const data = await api.get<Drug[]>(`/drugs?${params}`);
      set({ drugs: data, isDrugsLoading: false });
    } catch (e) {
      set({ isDrugsLoading: false });
      console.error(e);
    }
  },

  warehouseDrug: async (data) => {
    try {
      const result = await api.post<Drug>('/drugs/warehouse', data);
      get().setMessage({ type: 'success', text: '药品入库成功' });
      set({ drugs: [result, ...get().drugs] });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },

  fetchPrescriptions: async () => {
    set({ isPrescriptionsLoading: true });
    try {
      const data = await api.get<Prescription[]>('/prescriptions');
      set({ prescriptions: data, isPrescriptionsLoading: false });
    } catch (e) {
      set({ isPrescriptionsLoading: false });
      console.error(e);
    }
  },

  fetchPharmacists: async () => {
    try {
      const data = await api.get<Pharmacist[]>('/stores/pharmacists');
      set({ pharmacists: data });
    } catch (e) { console.error(e); }
  },

  assignPrescription: async (id, pharmacistId) => {
    try {
      const result = await api.put<Prescription>(`/prescriptions/${id}/assign`, { pharmacistId });
      const list = get().prescriptions.map(p => p.id === id ? result : p);
      set({ prescriptions: list });
      get().setMessage({ type: 'success', text: '处方已分配' });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },

  reviewPrescription: async (id, result, note) => {
    try {
      await api.put(`/prescriptions/${id}/review`, { result, note });
      get().fetchPrescriptions();
      get().setMessage({ type: 'success', text: result === 'approved' ? '处方审核通过，库存已锁定' : '处方已驳回' });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },

  transferPrescription: async (id) => {
    try {
      const result = await api.post<Prescription>(`/prescriptions/${id}/transfer`, {});
      const list = get().prescriptions.map(p => p.id === id ? result : p);
      set({ prescriptions: list });
      get().setMessage({ type: 'info', text: '处方已转派给空闲药师' });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },

  fetchMembers: async (keyword) => {
    set({ isMembersLoading: true });
    try {
      const params = new URLSearchParams();
      if (keyword) params.set('keyword', keyword);
      const data = await api.get<Member[]>(`/members?${params}`);
      set({ members: data, isMembersLoading: false });
    } catch (e) {
      set({ isMembersLoading: false });
      console.error(e);
    }
  },

  fetchReplenishmentOrders: async () => {
    set({ isReplenishmentLoading: true });
    try {
      const data = await api.get<ReplenishmentOrder[]>('/replenishment');
      set({ replenishmentOrders: data, isReplenishmentLoading: false });
    } catch (e) {
      set({ isReplenishmentLoading: false });
      console.error(e);
    }
  },

  approveReplenishment: async (id, approved, note, items) => {
    try {
      await api.put(`/replenishment/${id}/approve`, { approved, note, items });
      get().fetchReplenishmentOrders();
      get().setMessage({ type: 'success', text: approved ? '补货单已批准' : '补货单已驳回' });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },

  fetchInsuranceSettlements: async () => {
    set({ isInsuranceLoading: true });
    try {
      const data = await api.get<InsuranceSettlement[]>('/insurance/settlements');
      set({ insuranceSettlements: data, isInsuranceLoading: false });
    } catch (e) {
      set({ isInsuranceLoading: false });
      console.error(e);
    }
  },

  fetchInspectionTasks: async () => {
    set({ isInspectionLoading: true });
    try {
      const data = await api.get<InspectionTask[]>('/inspection/tasks');
      set({ inspectionTasks: data, isInspectionLoading: false });
    } catch (e) {
      set({ isInspectionLoading: false });
      console.error(e);
    }
  },

  reportFinding: async (data) => {
    try {
      await api.post('/inspection/findings', data);
      get().fetchInspectionTasks();
      get().setMessage({ type: 'success', text: '隐患已上报' });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },

  submitRectification: async (id, note) => {
    try {
      await api.put(`/inspection/findings/${id}/rectify`, { note });
      get().fetchInspectionTasks();
      get().setMessage({ type: 'success', text: '整改结果已提交' });
    } catch (e) {
      get().setMessage({ type: 'error', text: (e as Error).message });
    }
  },
}));
