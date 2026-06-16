import { useState, useEffect, useMemo } from 'react';
import {
  Package, AlertTriangle, Plus, Search, Store as StoreIcon,
  Pill, Calendar, Hash, Building2, ShieldCheck, DollarSign,
  Filter, ChevronDown
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import { useAppStore } from '@/store/useAppStore';
import {
  formatCurrency, daysUntil, getExpiryLevel, formatDate
} from '@/utils/format';
import type { Drug } from '@/types';

type TabKey = 'inventory' | 'expiry' | 'warehouse';
type ExpiryFilter = 'all' | '90' | '60' | '30';

const expiryRowBg: Record<string, string> = {
  'warning-90': 'bg-orange-50/70',
  'warning-60': 'bg-amber-50/80',
  'warning-30': 'bg-red-50/80',
  'critical': 'bg-red-100/80',
};

function ExpiryBadge({ expiryDate }: { expiryDate: string }) {
  const level = getExpiryLevel(expiryDate);
  const days = daysUntil(expiryDate);
  let variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'critical' = 'success';
  let label = '正常';
  if (level === 'critical') { variant = 'critical'; label = '已过期'; }
  else if (level === 'warning-30') { variant = 'danger'; label = `${days}天后到期`; }
  else if (level === 'warning-60') { variant = 'warning'; label = `${days}天后到期`; }
  else if (level === 'warning-90') { variant = 'info'; label = `${days}天后到期`; }
  return <Badge variant={variant}>{label}</Badge>;
}

function ReplenishmentStatusBadge({ drugId, storeId, availableStock, safetyStock, replenishmentOrders }: {
  drugId: string;
  storeId: string;
  availableStock: number;
  safetyStock: number;
  replenishmentOrders: ReturnType<typeof useAppStore.getState>['replenishmentOrders'];
}) {
  const pendingOrder = replenishmentOrders.find(o =>
    o.storeId === storeId &&
    (o.status === 'draft' || o.status === 'submitted') &&
    o.items.some(i => i.drugId === drugId)
  );
  const approvedOrder = replenishmentOrders.find(o =>
    o.storeId === storeId &&
    o.status === 'approved' &&
    o.items.some(i => i.drugId === drugId)
  );

  if (pendingOrder) {
    return <Badge variant="warning">补货待审批</Badge>;
  }
  if (approvedOrder) {
    return <Badge variant="info">补货已批准</Badge>;
  }
  if (availableStock < safetyStock) {
    return <Badge variant="danger">库存不足</Badge>;
  }
  return <Badge variant="success">库存正常</Badge>;
}

export default function DrugsPage() {
  const {
    drugs, stores, replenishmentOrders, fetchDrugs, warehouseDrug, isDrugsLoading, fetchStores, fetchReplenishmentOrders
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabKey>('inventory');

  const [storeFilter, setStoreFilter] = useState<string>('');
  const [keyword, setKeyword] = useState<string>('');
  const [expiryFilter, setExpiryFilter] = useState<ExpiryFilter>('all');

  const [form, setForm] = useState({
    name: '',
    spec: '',
    manufacturer: '',
    batchNo: '',
    productionDate: '',
    expiryDate: '',
    stock: 0,
    safetyStock: 0,
    price: 0,
    isRx: false,
    storeId: '',
  });

  useEffect(() => {
    fetchDrugs();
    fetchStores();
    fetchReplenishmentOrders();
  }, [fetchDrugs, fetchStores, fetchReplenishmentOrders]);

  const filteredDrugs = useMemo(() => {
    let list = [...drugs];
    if (storeFilter) list = list.filter(d => d.storeId === storeFilter);
    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      list = list.filter(d =>
        d.name.toLowerCase().includes(kw) ||
        d.manufacturer.toLowerCase().includes(kw) ||
        d.batchNo.toLowerCase().includes(kw)
      );
    }
    if (expiryFilter !== 'all') {
      const threshold = parseInt(expiryFilter, 10);
      list = list.filter(d => {
        const days = daysUntil(d.expiryDate);
        return days >= 0 && days <= threshold;
      });
    }
    return list;
  }, [drugs, storeFilter, keyword, expiryFilter]);

  const expiryDrugs = useMemo(() => {
    return [...drugs]
      .filter(d => daysUntil(d.expiryDate) >= 0 && daysUntil(d.expiryDate) <= 90)
      .sort((a, b) => daysUntil(a.expiryDate) - daysUntil(b.expiryDate));
  }, [drugs]);

  const expiryStats = useMemo(() => {
    const within30 = drugs.filter(d => { const days = daysUntil(d.expiryDate); return days >= 0 && days <= 30; }).length;
    const within60 = drugs.filter(d => { const days = daysUntil(d.expiryDate); return days >= 0 && days <= 60; }).length;
    const within90 = drugs.filter(d => { const days = daysUntil(d.expiryDate); return days >= 0 && days <= 90; }).length;
    return { within30, within60, within90 };
  }, [drugs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.batchNo || !form.storeId) return;
    await warehouseDrug({
      ...form,
      stock: Number(form.stock),
      safetyStock: Number(form.safetyStock),
      price: Number(form.price),
    });
    setForm({
      name: '', spec: '', manufacturer: '', batchNo: '',
      productionDate: '', expiryDate: '', stock: 0,
      safetyStock: 0, price: 0, isRx: false, storeId: '',
    });
    setActiveTab('inventory');
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'inventory', label: '库存列表', icon: <Package className="w-4 h-4" /> },
    { key: 'expiry', label: '近效期预警', icon: <AlertTriangle className="w-4 h-4" /> },
    { key: 'warehouse', label: '入库登记', icon: <Plus className="w-4 h-4" /> },
  ];

  const renderInventory = () => (
    <Card>
      <Card.Header>
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <StoreIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={storeFilter}
                onChange={(e) => setStoreFilter(e.target.value)}
                className="pl-9 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
              >
                <option value="">全部门店</option>
                {stores.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={expiryFilter}
                onChange={(e) => setExpiryFilter(e.target.value as ExpiryFilter)}
                className="pl-9 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
              >
                <option value="all">全部效期</option>
                <option value="90">90天内</option>
                <option value="60">60天内</option>
                <option value="30">30天内</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索药品名称/厂家/批号..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </Card.Header>
      <Card.Body className="p-0">
        <Table>
          <Table.Head>
            <Table.Row hover={false}>
              <Table.Cell header>药品名称</Table.Cell>
              <Table.Cell header>规格</Table.Cell>
              <Table.Cell header>生产厂家</Table.Cell>
              <Table.Cell header>批号</Table.Cell>
              <Table.Cell header>生产日期</Table.Cell>
              <Table.Cell header>有效期至</Table.Cell>
              <Table.Cell header>总库存</Table.Cell>
              <Table.Cell header>锁定库存</Table.Cell>
              <Table.Cell header>可用库存</Table.Cell>
              <Table.Cell header>安全库存</Table.Cell>
              <Table.Cell header>单价</Table.Cell>
              <Table.Cell header>所属门店</Table.Cell>
              <Table.Cell header>效期状态</Table.Cell>
              <Table.Cell header>补货状态</Table.Cell>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {isDrugsLoading ? (
              <Table.Row hover={false}>
                <Table.Cell className="text-center py-8 text-gray-400" colSpan={14}>加载中...</Table.Cell>
              </Table.Row>
            ) : filteredDrugs.length === 0 ? (
              <Table.Row hover={false}>
                <Table.Cell className="text-center py-8 text-gray-400" colSpan={14}>暂无数据</Table.Cell>
              </Table.Row>
            ) : filteredDrugs.map((d: Drug) => {
              const level = getExpiryLevel(d.expiryDate);
              const lockedStock = d.lockedStock || 0;
              const availableStock = d.stock - lockedStock;
              const lowAvailableStock = availableStock < d.safetyStock;
              let rowClass = expiryRowBg[level] || '';
              if (lowAvailableStock) {
                rowClass = rowClass ? `${rowClass} bg-red-50` : 'bg-red-50';
              }
              return (
                <Table.Row key={d.id} className={rowClass}>
                  <Table.Cell className="font-medium text-gray-900">
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-primary-500" />
                      {d.name}
                      {d.isRx && <Badge variant="danger">Rx</Badge>}
                    </div>
                  </Table.Cell>
                  <Table.Cell>{d.spec}</Table.Cell>
                  <Table.Cell>{d.manufacturer}</Table.Cell>
                  <Table.Cell className="font-mono text-xs">{d.batchNo}</Table.Cell>
                  <Table.Cell>{formatDate(d.productionDate)}</Table.Cell>
                  <Table.Cell>{formatDate(d.expiryDate)}</Table.Cell>
                  <Table.Cell>
                    <span className="font-medium">{d.stock}</span>
                  </Table.Cell>
                  <Table.Cell>
                    {lockedStock > 0 ? (
                      <Badge variant="danger">{lockedStock}</Badge>
                    ) : (
                      <span className="text-gray-400">0</span>
                    )}
                  </Table.Cell>
                  <Table.Cell>
                    <span className={`text-lg font-bold ${lowAvailableStock ? 'text-red-600' : 'text-gray-900'}`}>
                      {availableStock}
                    </span>
                  </Table.Cell>
                  <Table.Cell>{d.safetyStock}</Table.Cell>
                  <Table.Cell>{formatCurrency(d.price)}</Table.Cell>
                  <Table.Cell>
                    <div className="flex items-center gap-1">
                      <StoreIcon className="w-3 h-3 text-gray-400" />
                      {d.storeName || stores.find(s => s.id === d.storeId)?.name || '-'}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <ExpiryBadge expiryDate={d.expiryDate} />
                  </Table.Cell>
                  <Table.Cell>
                    <ReplenishmentStatusBadge
                      drugId={d.id}
                      storeId={d.storeId}
                      availableStock={availableStock}
                      safetyStock={d.safetyStock}
                      replenishmentOrders={replenishmentOrders}
                    />
                  </Table.Cell>
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>
      </Card.Body>
    </Card>
  );

  const renderExpiry = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border border-red-100">
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">30天内到期</p>
                <p className="text-3xl font-bold text-red-700 mt-1">{expiryStats.within30}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </Card.Body>
        </Card>
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-100">
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-700 font-medium">60天内到期</p>
                <p className="text-3xl font-bold text-amber-800 mt-1">{expiryStats.within60}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </Card.Body>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-100">
          <Card.Body>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-700 font-medium">90天内到期</p>
                <p className="text-3xl font-bold text-blue-800 mt-1">{expiryStats.within90}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>

      <Card>
        <Card.Header>
          <h3 className="font-semibold text-gray-800">近效期药品列表（按剩余天数升序）</h3>
        </Card.Header>
        <Card.Body className="p-0">
          <Table>
            <Table.Head>
              <Table.Row hover={false}>
                <Table.Cell header>剩余天数</Table.Cell>
                <Table.Cell header>药品名称</Table.Cell>
                <Table.Cell header>规格</Table.Cell>
                <Table.Cell header>批号</Table.Cell>
                <Table.Cell header>有效期至</Table.Cell>
                <Table.Cell header>总库存</Table.Cell>
                <Table.Cell header>锁定库存</Table.Cell>
                <Table.Cell header>可用库存</Table.Cell>
                <Table.Cell header>所属门店</Table.Cell>
                <Table.Cell header>效期状态</Table.Cell>
                <Table.Cell header>补货状态</Table.Cell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {expiryDrugs.length === 0 ? (
                <Table.Row hover={false}>
                  <Table.Cell className="text-center py-8 text-gray-400" colSpan={11}>暂无近效期药品</Table.Cell>
                </Table.Row>
              ) : expiryDrugs.map((d: Drug) => {
                const level = getExpiryLevel(d.expiryDate);
                const lockedStock = d.lockedStock || 0;
                const availableStock = d.stock - lockedStock;
                const lowAvailableStock = availableStock < d.safetyStock;
                let rowClass = expiryRowBg[level] || '';
                if (lowAvailableStock) {
                  rowClass = rowClass ? `${rowClass} bg-red-50` : 'bg-red-50';
                }
                const days = daysUntil(d.expiryDate);
                return (
                  <Table.Row key={d.id} className={rowClass}>
                    <Table.Cell>
                      <span className={`font-bold ${days <= 30 ? 'text-red-600' : days <= 60 ? 'text-amber-600' : 'text-blue-600'}`}>
                        {days}天
                      </span>
                    </Table.Cell>
                    <Table.Cell className="font-medium text-gray-900">{d.name}</Table.Cell>
                    <Table.Cell>{d.spec}</Table.Cell>
                    <Table.Cell className="font-mono text-xs">{d.batchNo}</Table.Cell>
                    <Table.Cell>{formatDate(d.expiryDate)}</Table.Cell>
                    <Table.Cell>
                      <span className="font-medium">{d.stock}</span>
                    </Table.Cell>
                    <Table.Cell>
                      {lockedStock > 0 ? (
                        <Badge variant="danger">{lockedStock}</Badge>
                      ) : (
                        <span className="text-gray-400">0</span>
                      )}
                    </Table.Cell>
                    <Table.Cell>
                      <span className={`text-lg font-bold ${lowAvailableStock ? 'text-red-600' : 'text-gray-900'}`}>
                        {availableStock}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <div className="flex items-center gap-1">
                        <StoreIcon className="w-3 h-3 text-gray-400" />
                        {d.storeName || stores.find(s => s.id === d.storeId)?.name || '-'}
                      </div>
                    </Table.Cell>
                    <Table.Cell>
                      <ExpiryBadge expiryDate={d.expiryDate} />
                    </Table.Cell>
                    <Table.Cell>
                      <ReplenishmentStatusBadge
                        drugId={d.id}
                        storeId={d.storeId}
                        availableStock={availableStock}
                        safetyStock={d.safetyStock}
                        replenishmentOrders={replenishmentOrders}
                      />
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </Card.Body>
      </Card>
    </div>
  );

  const renderWarehouse = () => (
    <Card>
      <Card.Header>
        <h3 className="font-semibold text-gray-800">药品入库登记</h3>
        <p className="text-sm text-gray-500 mt-1">填写药品信息完成入库登记</p>
      </Card.Header>
      <Card.Body>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Pill className="w-4 h-4 text-primary-500" />
              药品名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="请输入药品名称"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Hash className="w-4 h-4 text-primary-500" />
              规格
            </label>
            <input
              type="text"
              value={form.spec}
              onChange={(e) => setForm({ ...form, spec: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="如：0.25g*12片/盒"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Building2 className="w-4 h-4 text-primary-500" />
              生产厂家
            </label>
            <input
              type="text"
              value={form.manufacturer}
              onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="请输入生产厂家"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Hash className="w-4 h-4 text-primary-500" />
              批号 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.batchNo}
              onChange={(e) => setForm({ ...form, batchNo: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="请输入生产批号"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Calendar className="w-4 h-4 text-primary-500" />
              生产日期
            </label>
            <input
              type="date"
              value={form.productionDate}
              onChange={(e) => setForm({ ...form, productionDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Calendar className="w-4 h-4 text-primary-500" />
              有效期至
            </label>
            <input
              type="date"
              value={form.expiryDate}
              onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <Package className="w-4 h-4 text-primary-500" />
              入库数量
            </label>
            <input
              type="number"
              min="0"
              value={form.stock || ''}
              onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="请输入入库数量"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-primary-500" />
              安全库存
            </label>
            <input
              type="number"
              min="0"
              value={form.safetyStock || ''}
              onChange={(e) => setForm({ ...form, safetyStock: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="请输入安全库存阈值"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <DollarSign className="w-4 h-4 text-primary-500" />
              单价 (元)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price || ''}
              onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="请输入单价"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
              <StoreIcon className="w-4 h-4 text-primary-500" />
              所属门店 <span className="text-red-500">*</span>
            </label>
            <select
              value={form.storeId}
              onChange={(e) => setForm({ ...form, storeId: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">请选择门店</option>
              {stores.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50">
              <input
                type="checkbox"
                checked={form.isRx}
                onChange={(e) => setForm({ ...form, isRx: e.target.checked })}
                className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700">是否为处方药 (Rx)</span>
            </label>
          </div>
          <div className="md:col-span-2 lg:col-span-3 flex justify-end pt-4">
            <Button
              type="button"
              variant="secondary"
              className="mr-2"
              onClick={() => setForm({
                name: '', spec: '', manufacturer: '', batchNo: '',
                productionDate: '', expiryDate: '', stock: 0,
                safetyStock: 0, price: 0, isRx: false, storeId: '',
              })}
            >
              重置
            </Button>
            <Button type="submit" icon={<Plus className="w-4 h-4" />}>
              提交入库
            </Button>
          </div>
        </form>
      </Card.Body>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">药品进销存管理</h1>
          <p className="text-sm text-gray-500 mt-1">管理药品库存、效期预警与入库登记</p>
        </div>
      </div>

      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'inventory' && renderInventory()}
      {activeTab === 'expiry' && renderExpiry()}
      {activeTab === 'warehouse' && renderWarehouse()}
    </div>
  );
}
