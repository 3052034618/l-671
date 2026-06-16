import { useState, useEffect, useMemo } from 'react';
import {
  Clock, CheckCircle2, XCircle, ChevronDown, ChevronUp,
  Store, Package, RefreshCw, Check, X, AlertTriangle, Pill
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import { useAppStore } from '@/store/useAppStore';
import { formatDateTime } from '@/utils/format';
import type { ReplenishmentOrder } from '@/types';

type StatusFilter = 'all' | ReplenishmentOrder['status'];

const statusConfig: Record<
  Exclude<ReplenishmentOrder['status'], 'draft'>,
  { label: string; variant: 'warning' | 'success' | 'danger'; icon: typeof Clock; bgColor: string; textColor: string }
> = {
  submitted: {
    label: '待审批',
    variant: 'warning',
    icon: Clock,
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-600',
  },
  approved: {
    label: '已批准',
    variant: 'success',
    icon: CheckCircle2,
    bgColor: 'bg-green-100',
    textColor: 'text-green-600',
  },
  rejected: {
    label: '已驳回',
    variant: 'danger',
    icon: XCircle,
    bgColor: 'bg-red-100',
    textColor: 'text-red-600',
  },
};

const tabs: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'submitted', label: '待审批' },
  { key: 'approved', label: '已批准' },
  { key: 'rejected', label: '已驳回' },
];

export default function ReplenishmentPage() {
  const {
    replenishmentOrders,
    fetchReplenishmentOrders,
    approveReplenishment,
    isReplenishmentLoading,
    currentUser,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<StatusFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [batchApproving, setBatchApproving] = useState(false);

  const [approvedItems, setApprovedItems] = useState<{ drugId: string; approvedQty: number }[]>([]);

  useEffect(() => {
    fetchReplenishmentOrders();
  }, [fetchReplenishmentOrders]);

  const statusCounts = useMemo(() => {
    const counts = { submitted: 0, approved: 0, rejected: 0 };
    replenishmentOrders.forEach((o) => {
      if (o.status !== 'draft') {
        counts[o.status as 'submitted' | 'approved' | 'rejected']++;
      }
    });
    return counts;
  }, [replenishmentOrders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return replenishmentOrders.filter((o) => o.status !== 'draft');
    return replenishmentOrders.filter((o) => o.status === activeTab);
  }, [replenishmentOrders, activeTab]);

  const submittedOrders = replenishmentOrders.filter((o) => o.status === 'submitted');
  const selectableIds = submittedOrders.map((o) => o.id);
  const allSelected = selectableIds.length > 0 && selectableIds.every((id) => selectedIds.has(id));
  const partialSelected = selectableIds.some((id) => selectedIds.has(id)) && !allSelected;

  const handleRefresh = () => {
    fetchReplenishmentOrders();
    setLastRefresh(new Date());
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(selectableIds));
    }
  };

  const openApproveModal = (order: ReplenishmentOrder) => {
    setApprovingId(order.id);
    setApprovedItems(
      order.items.map((item) => ({
        drugId: item.drugId,
        approvedQty: item.requestedQty,
      }))
    );
  };

  const updateApprovedQty = (drugId: string, qty: number) => {
    setApprovedItems((prev) =>
      prev.map((it) => (it.drugId === drugId ? { ...it, approvedQty: Math.max(0, qty) } : it))
    );
  };

  const handleApprove = async () => {
    if (!approvingId) return;
    const items = approvedItems.map(({ approvedQty }) => ({ approvedQty }));
    await approveReplenishment(approvingId, true, undefined, items);
    setApprovingId(null);
    setApprovedItems([]);
    setSelectedIds(new Set());
  };

  const handleReject = async () => {
    if (!rejectingId || !rejectNote.trim()) return;
    await approveReplenishment(rejectingId, false, rejectNote.trim());
    setRejectingId(null);
    setRejectNote('');
    setSelectedIds(new Set());
  };

  const handleBatchApprove = async () => {
    setBatchApproving(true);
    try {
      for (const id of selectedIds) {
        await approveReplenishment(id, true);
      }
    } finally {
      setBatchApproving(false);
      setSelectedIds(new Set());
    }
  };

  const approvingOrder = approvingId ? replenishmentOrders.find((o) => o.id === approvingId) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">库存补货管理</h1>
          <p className="text-sm text-gray-500 mt-1">最近更新：{formatDateTime(lastRefresh.toISOString())}</p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <Button
              size="sm"
              variant="success"
              icon={<Check className="w-4 h-4" />}
              onClick={handleBatchApprove}
              disabled={batchApproving}
            >
              批量批准 ({selectedIds.size})
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className="w-4 h-4" />}
            onClick={handleRefresh}
          >
            刷新数据
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['submitted', 'approved', 'rejected'] as const).map((status) => {
          const config = statusConfig[status];
          const Icon = config.icon;
          return (
            <Card key={status} hover onClick={() => setActiveTab(status)}>
              <Card.Body className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{config.label}</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">{statusCounts[status]}</p>
                </div>
                <div className={`p-3 rounded-lg ${config.bgColor} ${config.textColor}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      <Card>
        <Card.Header className="pb-0">
          <div className="flex items-center border-b border-gray-200 -mx-6 -mt-4 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.key !== 'all' && (
                  <span
                    className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                      activeTab === tab.key ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {statusCounts[tab.key as 'submitted' | 'approved' | 'rejected']}
                  </span>
                )}
              </button>
            ))}
          </div>
        </Card.Header>
        <Card.Body className="pt-4">
          <Table>
            <Table.Head>
              <Table.Row hover={false}>
                <Table.Cell header className="w-10">
                  {activeTab === 'all' || activeTab === 'submitted' ? (
                    <input
                      type="checkbox"
                      checked={allSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = partialSelected;
                      }}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                    />
                  ) : null}
                </Table.Cell>
                <Table.Cell header className="w-8" />
                <Table.Cell header>补货单号</Table.Cell>
                <Table.Cell header>门店名称</Table.Cell>
                <Table.Cell header>申请时间</Table.Cell>
                <Table.Cell header>状态</Table.Cell>
                <Table.Cell header>药品数量</Table.Cell>
                <Table.Cell header>审批人</Table.Cell>
                <Table.Cell header>审批时间</Table.Cell>
                <Table.Cell header>操作</Table.Cell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {filteredOrders.map((order) => {
                const statusKey = order.status as 'submitted' | 'approved' | 'rejected';
                const config = statusConfig[statusKey];
                const StatusIcon = config.icon;
                const isExpanded = expandedId === order.id;
                const isSelectable = order.status === 'submitted';
                const isSelected = selectedIds.has(order.id);

                return (
                  <>
                    <Table.Row key={order.id}>
                      <Table.Cell>
                        {isSelectable && (
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelect(order.id)}
                            className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                          />
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <button
                          onClick={() => toggleExpand(order.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </Table.Cell>
                      <Table.Cell className="font-mono text-xs text-gray-600">{order.id}</Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">{order.storeName}</span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <p className="text-sm text-gray-700">{formatDateTime(order.createdAt)}</p>
                      </Table.Cell>
                      <Table.Cell>
                        <Badge variant={config.variant}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {config.label}
                        </Badge>
                        {order.status === 'rejected' && order.approverNote && (
                          <div className="flex items-start gap-1 mt-1 text-xs text-red-600">
                            <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span>{order.approverNote}</span>
                          </div>
                        )}
                        {order.status === 'approved' && order.approverNote && (
                          <div className="flex items-start gap-1 mt-1 text-xs text-green-600">
                            <CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span>{order.approverNote}</span>
                          </div>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Package className="w-3.5 h-3.5" />
                          <span className="text-sm">{order.items.length}种药品</span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        {order.approvedAt ? (
                          <span className="text-sm text-gray-700">{currentUser?.name || '系统管理员'}</span>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {order.approvedAt ? (
                          <p className="text-sm text-gray-700">{formatDateTime(order.approvedAt)}</p>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {order.status === 'submitted' && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="success"
                              icon={<Check className="w-3.5 h-3.5" />}
                              onClick={() => openApproveModal(order)}
                            >
                              批准
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              icon={<X className="w-3.5 h-3.5" />}
                              onClick={() => {
                                setRejectingId(order.id);
                                setRejectNote('');
                              }}
                            >
                              驳回
                            </Button>
                          </div>
                        )}
                        {(order.status === 'approved' || order.status === 'rejected') && (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </Table.Cell>
                    </Table.Row>
                    {isExpanded && (
                      <Table.Row key={`${order.id}-detail`} hover={false}>
                        <Table.Cell colSpan={10} className="bg-gray-50">
                          <div className="py-3 px-2">
                            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                              <Pill className="w-4 h-4 text-gray-600" />
                              补货明细
                            </h4>
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="text-xs text-gray-500 uppercase bg-gray-100">
                                    <th className="px-4 py-2 font-medium text-left">药品名称</th>
                                    <th className="px-4 py-2 font-medium text-left">申请数量</th>
                                    <th className="px-4 py-2 font-medium text-left">批准数量</th>
                                    <th className="px-4 py-2 font-medium text-left">状态</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                  {order.items.map((item, idx) => (
                                    <tr key={idx} className="bg-white">
                                      <td className="px-4 py-2 text-gray-900">{item.drugName}</td>
                                      <td className="px-4 py-2 text-gray-700">{item.requestedQty}</td>
                                      <td className="px-4 py-2 text-gray-700">
                                        {item.approvedQty !== null ? item.approvedQty : (
                                          <span className="text-gray-400">-</span>
                                        )}
                                      </td>
                                      <td className="px-4 py-2">
                                        {order.status === 'submitted' ? (
                                          <Badge variant="warning">待审批</Badge>
                                        ) : order.status === 'approved' ? (
                                          <Badge variant="success">已批准</Badge>
                                        ) : (
                                          <Badge variant="danger">已驳回</Badge>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </>
                );
              })}
            </Table.Body>
          </Table>

          {filteredOrders.length === 0 && !isReplenishmentLoading && (
            <div className="py-12 text-center text-gray-400">暂无补货单数据</div>
          )}
          {isReplenishmentLoading && (
            <div className="py-12 text-center text-gray-400">加载中...</div>
          )}
        </Card.Body>
      </Card>

      {approvingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500" />
                批准补货单 {approvingOrder.id}
              </h3>
              <p className="text-sm text-gray-500 mt-1">{approvingOrder.storeName}</p>
            </div>
            <div className="px-6 py-4 space-y-3 max-h-96 overflow-y-auto">
              {approvingOrder.items.map((item) => {
                const approved = approvedItems.find((a) => a.drugId === item.drugId)?.approvedQty ?? item.requestedQty;
                return (
                  <div key={item.drugId} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-medium text-gray-900">{item.drugName}</p>
                      <span className="text-xs text-gray-500">申请：{item.requestedQty}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">批准数量：</label>
                      <input
                        type="number"
                        min={0}
                        value={approved}
                        onChange={(e) => updateApprovedQty(item.drugId, parseInt(e.target.value) || 0)}
                        className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setApprovingId(null); setApprovedItems([]); }}>
                取消
              </Button>
              <Button variant="success" size="sm" icon={<Check className="w-4 h-4" />} onClick={handleApprove}>
                确认批准
              </Button>
            </div>
          </div>
        </div>
      )}

      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                <X className="w-5 h-5 text-red-500" />
                驳回补货单 {rejectingId}
              </h3>
            </div>
            <div className="px-6 py-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                驳回原因 <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="请输入驳回原因"
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
              />
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setRejectingId(null); setRejectNote(''); }}>
                取消
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={<X className="w-4 h-4" />}
                onClick={handleReject}
                disabled={!rejectNote.trim()}
              >
                确认驳回
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
