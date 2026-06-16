import { useState, useEffect, useMemo } from 'react';
import {
  Clock, CheckCircle2, XCircle, ArrowRightLeft, RefreshCw,
  ChevronDown, ChevronUp, User, Pill, Stethoscope, AlertTriangle,
  Shield, Send, ThumbsUp, ThumbsDown
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import { useAppStore } from '@/store/useAppStore';
import { relativeTime, formatDateTime } from '@/utils/format';
import type { Prescription, Pharmacist } from '@/types';

type StatusFilter = 'all' | Prescription['status'];

const statusConfig: Record<Prescription['status'], { label: string; variant: 'warning' | 'info' | 'success' | 'danger' | 'default'; icon: typeof Clock }> = {
  pending: { label: '待审核', variant: 'warning', icon: Clock },
  reviewing: { label: '审核中', variant: 'info', icon: Stethoscope },
  approved: { label: '已通过', variant: 'success', icon: CheckCircle2 },
  rejected: { label: '已驳回', variant: 'danger', icon: XCircle },
  transferred: { label: '已转派', variant: 'default', icon: ArrowRightLeft },
};

const tabs: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待审核' },
  { key: 'reviewing', label: '审核中' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已驳回' },
  { key: 'transferred', label: '已转派' },
];

export default function PrescriptionsPage() {
  const {
    prescriptions,
    pharmacists,
    fetchPrescriptions,
    fetchPharmacists,
    assignPrescription,
    reviewPrescription,
    transferPrescription,
    isPrescriptionsLoading,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<StatusFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    fetchPrescriptions();
    fetchPharmacists();
  }, [fetchPrescriptions, fetchPharmacists]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetchPrescriptions();
      fetchPharmacists();
      setLastRefresh(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, [fetchPrescriptions, fetchPharmacists]);

  const statusCounts = useMemo(() => {
    const counts: Record<Prescription['status'], number> = {
      pending: 0,
      reviewing: 0,
      approved: 0,
      rejected: 0,
      transferred: 0,
    };
    prescriptions.forEach(p => { counts[p.status]++; });
    return counts;
  }, [prescriptions]);

  const filteredPrescriptions = useMemo(() => {
    if (activeTab === 'all') return prescriptions;
    return prescriptions.filter(p => p.status === activeTab);
  }, [prescriptions, activeTab]);

  const onlinePharmacists = pharmacists.filter(p => p.isOnline);

  const handleRefresh = () => {
    fetchPrescriptions();
    fetchPharmacists();
    setLastRefresh(new Date());
  };

  const handleAssign = async (id: string, pharmacistId: string) => {
    await assignPrescription(id, pharmacistId);
    setAssigningId(null);
  };

  const handleTransfer = async (id: string) => {
    await transferPrescription(id);
  };

  const handleApprove = async (id: string) => {
    await reviewPrescription(id, 'approved');
  };

  const handleReject = async (id: string) => {
    if (!rejectNote.trim()) return;
    await reviewPrescription(id, 'rejected', rejectNote);
    setRejectingId(null);
    setRejectNote('');
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">处方流转管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            最近更新：{formatDateTime(lastRefresh.toISOString())}
          </p>
        </div>
        <Button variant="outline" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={handleRefresh}>
          刷新数据
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {(Object.keys(statusConfig) as Prescription['status'][]).map(status => {
          const config = statusConfig[status];
          const Icon = config.icon;
          return (
            <Card key={status} hover onClick={() => setActiveTab(status)}>
              <Card.Body className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{config.label}</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">{statusCounts[status]}</p>
                </div>
                <div className={`p-2 rounded-lg ${
                  status === 'pending' ? 'bg-amber-100 text-amber-600' :
                  status === 'reviewing' ? 'bg-blue-100 text-blue-600' :
                  status === 'approved' ? 'bg-green-100 text-green-600' :
                  status === 'rejected' ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>
              </Card.Body>
            </Card>
          );
        })}
      </div>

      <Card>
        <Card.Header>
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-gray-600" />
            <h2 className="text-base font-semibold text-gray-900">药师在线状态</h2>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {pharmacists.map((pharmacist: Pharmacist) => {
              const loadPercent = Math.min((pharmacist.currentLoad / pharmacist.maxLoad) * 100, 100);
              const loadColor = loadPercent >= 80 ? 'bg-red-500' : loadPercent >= 60 ? 'bg-amber-500' : 'bg-green-500';
              return (
                <div key={pharmacist.id} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${pharmacist.isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
                      <span className="text-sm font-medium text-gray-900">{pharmacist.name}</span>
                    </div>
                    <span className={`text-xs ${pharmacist.isOnline ? 'text-green-600' : 'text-gray-400'}`}>
                      {pharmacist.isOnline ? '在线' : '离线'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all ${loadColor}`} style={{ width: `${loadPercent}%` }} />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    负载：{pharmacist.currentLoad}/{pharmacist.maxLoad}
                  </p>
                </div>
              );
            })}
          </div>
        </Card.Body>
      </Card>

      <Card>
        <Card.Header className="pb-0">
          <div className="flex items-center border-b border-gray-200 -mx-6 -mt-4 px-6">
            {tabs.map(tab => (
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
                  <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${
                    activeTab === tab.key ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {statusCounts[tab.key as Prescription['status']]}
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
                <Table.Cell header className="w-8" />
                <Table.Cell header>处方号</Table.Cell>
                <Table.Cell header>患者信息</Table.Cell>
                <Table.Cell header>处方药品</Table.Cell>
                <Table.Cell header>状态</Table.Cell>
                <Table.Cell header>分配药师</Table.Cell>
                <Table.Cell header>提交时间</Table.Cell>
                <Table.Cell header>审核时间</Table.Cell>
                <Table.Cell header>操作</Table.Cell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {filteredPrescriptions.map((prescription: Prescription) => {
                const config = statusConfig[prescription.status];
                const StatusIcon = config.icon;
                const isExpanded = expandedId === prescription.id;
                const isAssigning = assigningId === prescription.id;
                const isRejecting = rejectingId === prescription.id;

                return (
                  <>
                    <Table.Row key={prescription.id}>
                      <Table.Cell>
                        <button onClick={() => toggleExpand(prescription.id)} className="text-gray-400 hover:text-gray-600">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </Table.Cell>
                      <Table.Cell className="font-mono text-xs text-gray-600">{prescription.id}</Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                            <User className="w-4 h-4 text-gray-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{prescription.patientName}</p>
                            <p className="text-xs text-gray-500">
                              {prescription.patientAge}岁 · {prescription.patientGender}
                            </p>
                          </div>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Pill className="w-3.5 h-3.5" />
                          <span className="text-sm">{prescription.drugs.length}种药品</span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <Badge variant={config.variant}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {config.label}
                        </Badge>
                        {prescription.status === 'approved' && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-green-600">
                            <Shield className="w-3 h-3" />
                            <span>库存已锁定</span>
                          </div>
                        )}
                        {prescription.status === 'rejected' && prescription.reviewNote && (
                          <div className="flex items-start gap-1 mt-1 text-xs text-red-600">
                            <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                            <span>{prescription.reviewNote}</span>
                          </div>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {prescription.assignedPharmacistName || (
                          <span className="text-gray-400 text-sm">未分配</span>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <div>
                          <p className="text-sm text-gray-700">{formatDateTime(prescription.submittedAt)}</p>
                          <p className="text-xs text-gray-400">{relativeTime(prescription.submittedAt)}</p>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        {prescription.reviewedAt ? (
                          <div>
                            <p className="text-sm text-gray-700">{formatDateTime(prescription.reviewedAt)}</p>
                            <p className="text-xs text-gray-400">{relativeTime(prescription.reviewedAt)}</p>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        {prescription.status === 'pending' && (
                          <div className="flex items-center gap-2">
                            {isAssigning ? (
                              <div className="flex items-center gap-1">
                                <select
                                  className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-primary-500"
                                  onChange={(e) => e.target.value && handleAssign(prescription.id, e.target.value)}
                                  defaultValue=""
                                >
                                  <option value="">选择药师</option>
                                  {onlinePharmacists.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.currentLoad}/{p.maxLoad})</option>
                                  ))}
                                </select>
                                <Button size="sm" variant="ghost" onClick={() => setAssigningId(null)}>取消</Button>
                              </div>
                            ) : (
                              <>
                                <Button size="sm" variant="primary" icon={<Send className="w-3.5 h-3.5" />} onClick={() => setAssigningId(prescription.id)}>
                                  分配药师
                                </Button>
                                <Button size="sm" variant="outline" icon={<ArrowRightLeft className="w-3.5 h-3.5" />} onClick={() => handleTransfer(prescription.id)}>
                                  自动转派
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                        {prescription.status === 'reviewing' && (
                          <div className="flex items-center gap-2">
                            {isRejecting ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  placeholder="请输入驳回原因"
                                  className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-red-500 w-40"
                                  value={rejectNote}
                                  onChange={(e) => setRejectNote(e.target.value)}
                                />
                                <Button size="sm" variant="danger" onClick={() => handleReject(prescription.id)} disabled={!rejectNote.trim()}>
                                  确认驳回
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => { setRejectingId(null); setRejectNote(''); }}>
                                  取消
                                </Button>
                              </div>
                            ) : (
                              <>
                                <Button size="sm" variant="success" icon={<ThumbsUp className="w-3.5 h-3.5" />} onClick={() => handleApprove(prescription.id)}>
                                  通过
                                </Button>
                                <Button size="sm" variant="danger" icon={<ThumbsDown className="w-3.5 h-3.5" />} onClick={() => setRejectingId(prescription.id)}>
                                  驳回
                                </Button>
                              </>
                            )}
                          </div>
                        )}
                        {(prescription.status === 'approved' || prescription.status === 'rejected' || prescription.status === 'transferred') && (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </Table.Cell>
                    </Table.Row>
                    {isExpanded && (
                      <Table.Row key={`${prescription.id}-detail`} hover={false}>
                        <Table.Cell colSpan={9} className="bg-gray-50">
                          <div className="py-3 px-2">
                            <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                              <Pill className="w-4 h-4 text-gray-600" />
                              药品明细
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {prescription.drugs.map((drug, idx) => (
                                <div key={idx} className="p-3 bg-white rounded-lg border border-gray-200">
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <p className="text-sm font-medium text-gray-900">{drug.drugName}</p>
                                      <p className="text-xs text-gray-500 mt-1">数量：{drug.quantity}</p>
                                    </div>
                                    <Badge variant="info">{drug.dosage}</Badge>
                                  </div>
                                </div>
                              ))}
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

          {filteredPrescriptions.length === 0 && !isPrescriptionsLoading && (
            <div className="py-12 text-center text-gray-400">
              暂无处方数据
            </div>
          )}
          {isPrescriptionsLoading && (
            <div className="py-12 text-center text-gray-400">
              加载中...
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
