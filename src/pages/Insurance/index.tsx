import { useEffect, useMemo, useState } from 'react';
import {
  DollarSign,
  FileText,
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Search,
  Calendar,
  MapPin,
  Filter,
  X,
  Eye,
  Clock,
  User,
  FileCheck,
  AlertTriangle,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';
import type { InsuranceSettlement, WorkOrder } from '@/types';

type TabKey = 'settlements' | 'workorders';
type SettlementStatus = 'all' | 'matched' | 'mismatched' | 'resolved';

interface SettlementDetail {
  drugName: string;
  insuranceAmount: number;
  storeAmount: number;
  difference: number;
  reason: string;
}

function StatusBadge({ status }: { status: InsuranceSettlement['status'] }) {
  const config = {
    matched: { variant: 'success' as const, label: '一致' },
    mismatched: { variant: 'danger' as const, label: '不一致' },
    resolved: { variant: 'info' as const, label: '已处理' },
  };
  const { variant, label } = config[status];
  return <Badge variant={variant}>{label}</Badge>;
}

function WorkOrderStatusBadge({ status }: { status: string }) {
  const config: Record<string, { variant: 'success' | 'danger' | 'info' | 'warning' | 'default'; label: string }> = {
    pending: { variant: 'warning', label: '待处理' },
    processing: { variant: 'info', label: '处理中' },
    resolved: { variant: 'success', label: '已完成' },
    mismatched: { variant: 'danger', label: '待处理' },
  };
  const { variant, label } = config[status] || { variant: 'default', label: status };
  return <Badge variant={variant}>{label}</Badge>;
}

function StatCard({
  title,
  value,
  icon,
  gradientFrom,
  gradientTo,
  subtitle,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  subtitle?: string;
}) {
  return (
    <div
      className="relative rounded-xl p-6 text-white overflow-hidden shadow-lg"
      style={{
        background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)`,
      }}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
      <div className="relative flex justify-between items-start">
        <div>
          <span className="text-white/80 text-sm font-medium">{title}</span>
          <div className="mt-3 text-3xl font-bold tracking-tight">{value}</div>
          {subtitle && <div className="mt-2 text-white/70 text-xs">{subtitle}</div>}
        </div>
        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
          {icon}
        </div>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      {Array.from({ length: 7 }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

export default function InsurancePage() {
  const {
    insuranceSettlements,
    isInsuranceLoading,
    stores,
    fetchInsuranceSettlements,
    fetchStores,
    setMessage,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabKey>('settlements');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<SettlementStatus>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  useEffect(() => {
    fetchInsuranceSettlements();
    fetchStores();
  }, [fetchInsuranceSettlements, fetchStores]);

  const filteredSettlements = useMemo(() => {
    return insuranceSettlements.filter((s) => {
      if (selectedStoreId && s.storeId !== selectedStoreId) return false;
      if (dateStart && new Date(s.settlementDate) < new Date(dateStart)) return false;
      if (dateEnd && new Date(s.settlementDate) > new Date(dateEnd)) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      return true;
    });
  }, [insuranceSettlements, selectedStoreId, dateStart, dateEnd, statusFilter]);

  const stats = useMemo(() => {
    const total = insuranceSettlements.reduce((sum, s) => sum + s.insuranceAmount, 0);
    const diffCount = insuranceSettlements.filter((s) => s.status === 'mismatched').length;
    const resolvedDiff = insuranceSettlements
      .filter((s) => s.status === 'resolved')
      .reduce((sum, s) => sum + Math.abs(s.difference), 0);
    const pendingWorkOrders = insuranceSettlements.filter((s) => s.status === 'mismatched').length;
    return { total, diffCount, resolvedDiff, pendingWorkOrders };
  }, [insuranceSettlements]);

  const workOrders = useMemo((): WorkOrder[] => {
    return insuranceSettlements
      .filter((s) => s.status === 'mismatched' || s.status === 'resolved')
      .map((s) => ({
        id: s.workOrderId || `WO-${s.id}`,
        settlementId: s.id,
        storeId: s.storeId,
        storeName: s.storeName || '',
        settlementDate: s.settlementDate,
        difference: s.difference,
        status: s.status === 'resolved' ? 'resolved' : 'pending',
        assignee: s.status === 'resolved' ? '财务专员-小王' : '待分配',
        createdAt: s.settlementDate,
      }))
      .filter((wo) => wo.id);
  }, [insuranceSettlements]);

  const generateMockDetails = (settlement: InsuranceSettlement): SettlementDetail[] => {
    const count = Math.max(1, Math.floor(Math.abs(settlement.difference) / 50) + 1);
    return Array.from({ length: Math.min(count, 5) }, (_, i) => ({
      drugName: ['阿莫西林胶囊', '布洛芬缓释片', '复方甘草片', '维生素C片', '感冒灵颗粒'][i % 5],
      insuranceAmount: Math.round((100 + i * 30) * 100) / 100,
      storeAmount: Math.round((100 + i * 30 + (Math.random() > 0.5 ? 1 : -1) * (5 + i * 2)) * 100) / 100,
      difference: 0,
      reason: ['药品编码不一致', '报销比例差异', '数量录入错误', '价格更新延迟', '系统对账偏差'][i % 5],
    })).map((d) => ({
      ...d,
      difference: Math.round((d.insuranceAmount - d.storeAmount) * 100) / 100,
    }));
  };

  const handleResolveWorkOrder = (workOrderId: string) => {
    setMessage({ type: 'success', text: '工单已处理完成' });
    setShowDetailModal(false);
    setSelectedWorkOrder(null);
  };

  const resetFilters = () => {
    setSelectedStoreId('');
    setDateStart('');
    setDateEnd('');
    setStatusFilter('all');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="总结算金额"
          value={formatCurrency(stats.total)}
          icon={<DollarSign className="w-6 h-6" />}
          gradientFrom="#1677ff"
          gradientTo="#69b1ff"
          subtitle="本期医保结算总额"
        />
        <StatCard
          title="差异单数"
          value={stats.diffCount + ' 笔'}
          icon={<AlertCircle className="w-6 h-6" />}
          gradientFrom="#fa8c16"
          gradientTo="#ffc069"
          subtitle="金额不一致的结算单"
        />
        <StatCard
          title="已对账差异总额"
          value={formatCurrency(stats.resolvedDiff)}
          icon={<CheckCircle className="w-6 h-6" />}
          gradientFrom="#52c41a"
          gradientTo="#95de64"
          subtitle="已完成处理的差异金额"
        />
        <StatCard
          title="待处理工单"
          value={stats.pendingWorkOrders + ' 个'}
          icon={<FileText className="w-6 h-6" />}
          gradientFrom="#722ed1"
          gradientTo="#b37feb"
          subtitle="需要人工介入的工单"
        />
      </div>

      <Card>
        <Card.Header>
          <div className="flex items-center gap-2 border-b border-gray-100 -mx-6 -mt-4 px-6">
            <button
              onClick={() => setActiveTab('settlements')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'settlements'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                结算记录
              </span>
            </button>
            <button
              onClick={() => setActiveTab('workorders')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'workorders'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                对账工单
                {stats.pendingWorkOrders > 0 && (
                  <span className="bg-danger text-white text-xs px-1.5 py-0.5 rounded-full">
                    {stats.pendingWorkOrders}
                  </span>
                )}
              </span>
            </button>
          </div>
        </Card.Header>
        <Card.Body>
          {activeTab === 'settlements' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Filter className="w-4 h-4" />
                  筛选条件：
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={selectedStoreId}
                    onChange={(e) => setSelectedStoreId(e.target.value)}
                    className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none cursor-pointer min-w-[140px]"
                  >
                    <option value="">全部门店</option>
                    {stores.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="date"
                    value={dateStart}
                    onChange={(e) => setDateStart(e.target.value)}
                    className="pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <span className="text-gray-400">—</span>
                <input
                  type="date"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                  className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as SettlementStatus)}
                    className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none cursor-pointer min-w-[130px]"
                  >
                    <option value="all">全部状态</option>
                    <option value="matched">一致</option>
                    <option value="mismatched">不一致</option>
                    <option value="resolved">已处理</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>

                <Button variant="ghost" size="sm" icon={<X className="w-4 h-4" />} onClick={resetFilters}>
                  重置
                </Button>
              </div>

              <Table>
                <Table.Head>
                  <Table.Row hover={false}>
                    <Table.Cell header></Table.Cell>
                    <Table.Cell header>结算日期</Table.Cell>
                    <Table.Cell header>门店名称</Table.Cell>
                    <Table.Cell header>医保金额</Table.Cell>
                    <Table.Cell header>门店金额</Table.Cell>
                    <Table.Cell header>差异金额</Table.Cell>
                    <Table.Cell header>状态</Table.Cell>
                    <Table.Cell header>关联工单号</Table.Cell>
                  </Table.Row>
                </Table.Head>
                <Table.Body>
                  {isInsuranceLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                  ) : filteredSettlements.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                        暂无结算记录
                      </td>
                    </tr>
                  ) : (
                    filteredSettlements.map((s) => {
                      const isExpanded = expandedRowId === s.id;
                      const isMismatched = s.status === 'mismatched';
                      return (
                        <>
                          <Table.Row
                            key={s.id}
                            className={cn(
                              'cursor-pointer transition-colors',
                              isMismatched && 'bg-red-50 hover:bg-red-50/80'
                            )}
                            onClick={() => setExpandedRowId(isExpanded ? null : s.id)}
                          >
                            <Table.Cell>
                              {isMismatched && (
                                <span className="text-gray-400">
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </span>
                              )}
                            </Table.Cell>
                            <Table.Cell>{formatDate(s.settlementDate)}</Table.Cell>
                            <Table.Cell className="font-medium text-gray-800">
                              {s.storeName}
                            </Table.Cell>
                            <Table.Cell>{formatCurrency(s.insuranceAmount)}</Table.Cell>
                            <Table.Cell>{formatCurrency(s.storeAmount)}</Table.Cell>
                            <Table.Cell
                              className={cn(
                                'font-semibold',
                                s.difference > 0
                                  ? 'text-danger'
                                  : s.difference < 0
                                  ? 'text-warning'
                                  : 'text-gray-600'
                              )}
                            >
                              {s.difference > 0 ? '+' : ''}
                              {formatCurrency(s.difference)}
                            </Table.Cell>
                            <Table.Cell>
                              <StatusBadge status={s.status} />
                            </Table.Cell>
                            <Table.Cell>
                              {s.workOrderId ? (
                                <span className="text-primary-600 hover:underline font-mono text-xs">
                                  {s.workOrderId}
                                </span>
                              ) : (
                                <span className="text-gray-400">—</span>
                              )}
                            </Table.Cell>
                          </Table.Row>
                          {isExpanded && isMismatched && (
                            <tr key={s.id + '-detail'} className="bg-gray-50">
                              <td colSpan={8} className="px-4 py-4">
                                <div className="ml-8 space-y-3">
                                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <AlertCircle className="w-4 h-4 text-danger" />
                                    差异明细
                                  </div>
                                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                                    <table className="w-full text-sm">
                                      <thead className="bg-gray-100 text-gray-600 text-xs uppercase">
                                        <tr>
                                          <th className="px-4 py-2 text-left font-medium">药品名称</th>
                                          <th className="px-4 py-2 text-right font-medium">医保金额</th>
                                          <th className="px-4 py-2 text-right font-medium">门店金额</th>
                                          <th className="px-4 py-2 text-right font-medium">差异</th>
                                          <th className="px-4 py-2 text-left font-medium">差异原因</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-gray-100">
                                        {generateMockDetails(s).map((d, i) => (
                                          <tr key={i}>
                                            <td className="px-4 py-2 text-gray-700">{d.drugName}</td>
                                            <td className="px-4 py-2 text-right text-gray-700">
                                              {formatCurrency(d.insuranceAmount)}
                                            </td>
                                            <td className="px-4 py-2 text-right text-gray-700">
                                              {formatCurrency(d.storeAmount)}
                                            </td>
                                            <td
                                              className={cn(
                                                'px-4 py-2 text-right font-medium',
                                                d.difference > 0
                                                  ? 'text-danger'
                                                  : d.difference < 0
                                                  ? 'text-warning'
                                                  : 'text-gray-600'
                                              )}
                                            >
                                              {d.difference > 0 ? '+' : ''}
                                              {formatCurrency(d.difference)}
                                            </td>
                                            <td className="px-4 py-2 text-gray-500">{d.reason}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })
                  )}
                </Table.Body>
              </Table>
            </div>
          ) : (
            <div className="space-y-4">
              <Table>
                <Table.Head>
                  <Table.Row hover={false}>
                    <Table.Cell header>工单号</Table.Cell>
                    <Table.Cell header>关联结算</Table.Cell>
                    <Table.Cell header>门店名称</Table.Cell>
                    <Table.Cell header>差异金额</Table.Cell>
                    <Table.Cell header>处理人</Table.Cell>
                    <Table.Cell header>创建时间</Table.Cell>
                    <Table.Cell header>状态</Table.Cell>
                    <Table.Cell header>操作</Table.Cell>
                  </Table.Row>
                </Table.Head>
                <Table.Body>
                  {isInsuranceLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
                  ) : workOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                        暂无对账工单
                      </td>
                    </tr>
                  ) : (
                    workOrders.map((wo) => (
                      <Table.Row key={wo.id}>
                        <Table.Cell className="font-mono text-primary-600">{wo.id}</Table.Cell>
                        <Table.Cell className="font-mono text-xs text-gray-500">
                          {wo.settlementId}
                        </Table.Cell>
                        <Table.Cell className="font-medium text-gray-800">{wo.storeName}</Table.Cell>
                        <Table.Cell
                          className={cn(
                            'font-semibold',
                            wo.difference > 0 ? 'text-danger' : 'text-warning'
                          )}
                        >
                          {wo.difference > 0 ? '+' : ''}
                          {formatCurrency(wo.difference)}
                        </Table.Cell>
                        <Table.Cell>
                          <span className="flex items-center gap-1 text-gray-600">
                            <User className="w-3.5 h-3.5 text-gray-400" />
                            {wo.assignee}
                          </span>
                        </Table.Cell>
                        <Table.Cell>
                          <span className="flex items-center gap-1 text-gray-500 text-xs">
                            <Clock className="w-3.5 h-3.5" />
                            {formatDateTime(wo.createdAt)}
                          </span>
                        </Table.Cell>
                        <Table.Cell>
                          <WorkOrderStatusBadge status={wo.status} />
                        </Table.Cell>
                        <Table.Cell>
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<Eye className="w-4 h-4" />}
                            onClick={() => {
                              setSelectedWorkOrder(wo);
                              setShowDetailModal(true);
                            }}
                          >
                            查看详情
                          </Button>
                        </Table.Cell>
                      </Table.Row>
                    ))
                  )}
                </Table.Body>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      {showDetailModal && selectedWorkOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => {
              setShowDetailModal(false);
              setSelectedWorkOrder(null);
            }}
          />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">工单详情</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  工单号：<span className="font-mono">{selectedWorkOrder.id}</span>
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedWorkOrder(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">关联结算单</div>
                  <div className="font-mono text-sm text-gray-700">
                    {selectedWorkOrder.settlementId}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">门店</div>
                  <div className="text-sm font-medium text-gray-800">
                    {selectedWorkOrder.storeName}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">结算日期</div>
                  <div className="text-sm text-gray-700">
                    {formatDate(selectedWorkOrder.settlementDate)}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-xs text-gray-400">处理人</div>
                  <div className="text-sm text-gray-700">{selectedWorkOrder.assignee}</div>
                </div>
              </div>

              <div className="rounded-xl bg-gradient-to-r from-primary-50 to-blue-50 p-5">
                <div className="text-sm font-medium text-primary-700 mb-4 flex items-center gap-2">
                  <FileCheck className="w-4 h-4" />
                  结算金额对比
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-xs text-gray-400 mb-1">医保金额</div>
                    <div className="text-xl font-bold text-primary-600">
                      {formatCurrency(
                        insuranceSettlements.find((s) => s.id === selectedWorkOrder.settlementId)
                          ?.insuranceAmount || 0
                      )}
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <div className="text-xs text-gray-400 mb-1">门店金额</div>
                    <div className="text-xl font-bold text-gray-700">
                      {formatCurrency(
                        insuranceSettlements.find((s) => s.id === selectedWorkOrder.settlementId)
                          ?.storeAmount || 0
                      )}
                    </div>
                  </div>
                  <div className="bg-white rounded-lg p-4 shadow-sm border-2 border-danger/30">
                    <div className="text-xs text-gray-400 mb-1">差异金额</div>
                    <div
                      className={cn(
                        'text-xl font-bold',
                        selectedWorkOrder.difference > 0 ? 'text-danger' : 'text-warning'
                      )}
                    >
                      {selectedWorkOrder.difference > 0 ? '+' : ''}
                      {formatCurrency(selectedWorkOrder.difference)}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  差异明细
                </div>
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-2.5 text-left font-medium">药品名称</th>
                        <th className="px-4 py-2.5 text-right font-medium">医保金额</th>
                        <th className="px-4 py-2.5 text-right font-medium">门店金额</th>
                        <th className="px-4 py-2.5 text-right font-medium">差异</th>
                        <th className="px-4 py-2.5 text-left font-medium">原因</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {generateMockDetails({
                        id: selectedWorkOrder.settlementId,
                        storeId: selectedWorkOrder.storeId,
                        storeName: selectedWorkOrder.storeName,
                        settlementDate: selectedWorkOrder.settlementDate,
                        insuranceAmount: 0,
                        storeAmount: 0,
                        difference: selectedWorkOrder.difference,
                        status: 'mismatched',
                        workOrderId: selectedWorkOrder.id,
                      }).map((d, i) => (
                        <tr key={i}>
                          <td className="px-4 py-2.5 text-gray-700">{d.drugName}</td>
                          <td className="px-4 py-2.5 text-right text-gray-700">
                            {formatCurrency(d.insuranceAmount)}
                          </td>
                          <td className="px-4 py-2.5 text-right text-gray-700">
                            {formatCurrency(d.storeAmount)}
                          </td>
                          <td
                            className={cn(
                              'px-4 py-2.5 text-right font-medium',
                              d.difference > 0
                                ? 'text-danger'
                                : d.difference < 0
                                ? 'text-warning'
                                : 'text-gray-600'
                            )}
                          >
                            {d.difference > 0 ? '+' : ''}
                            {formatCurrency(d.difference)}
                          </td>
                          <td className="px-4 py-2.5 text-gray-500">{d.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedWorkOrder(null);
                }}
              >
                关闭
              </Button>
              {selectedWorkOrder.status !== 'resolved' && (
                <Button
                  variant="primary"
                  icon={<CheckCircle className="w-4 h-4" />}
                  onClick={() => handleResolveWorkOrder(selectedWorkOrder.id)}
                >
                  处理完成
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
