import { useState, useEffect, useMemo } from 'react';
import {
  Clock, CheckCircle2, XCircle, ArrowRightLeft, RefreshCw,
  ChevronDown, ChevronUp, User, Pill, Stethoscope, AlertTriangle,
  Shield, Send, ThumbsUp, ThumbsDown, X, Loader2, Gift, History,
  Zap, AlertCircle, Coins, Lock
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Modal from '@/components/ui/Modal';
import Alert from '@/components/ui/Alert';
import { useAppStore, type ReviewResult } from '@/store/useAppStore';
import { relativeTime, formatDateTime, formatCurrency } from '@/utils/format';
import type { Prescription, Pharmacist, TransferRecord } from '@/types';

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

const TIMEOUT_THRESHOLD_MINUTES = 5;

function getMinutesAgo(isoString: string): number {
  const now = new Date().getTime();
  const submitted = new Date(isoString).getTime();
  return (now - submitted) / (1000 * 60);
}

export default function PrescriptionsPage() {
  const {
    prescriptions,
    pharmacists,
    fetchPrescriptions,
    fetchPharmacists,
    reviewPrescription,
    transferPrescription,
    isPrescriptionsLoading,
    lastReviewResult,
    setLastReviewResult,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<StatusFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [approveResult, setApproveResult] = useState<ReviewResult | null>(null);
  const [shortageAlertId, setShortageAlertId] = useState<string | null>(null);
  const [shortageDetails, setShortageDetails] = useState<any>(null);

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

  const handleRefresh = () => {
    fetchPrescriptions();
    fetchPharmacists();
    setLastRefresh(new Date());
  };

  const handleTransfer = async (id: string) => {
    await transferPrescription(id);
  };

  const handleApprove = async (id: string) => {
    const result = await reviewPrescription(id, 'approved');
    if (result.success) {
      setApproveResult(result);
      setApproveModalOpen(true);
    } else {
      setShortageAlertId(id);
      setShortageDetails(result.stockShortages);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectNote.trim()) return;
    await reviewPrescription(id, 'rejected', rejectNote);
    setRejectingId(null);
    setRejectNote('');
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
    if (expandedId === id) {
      setShortageAlertId(null);
      setShortageDetails(null);
    }
  };

  const TransferTimeline = ({ history }: { history: TransferRecord[] }) => (
    <div className="mt-4 border-t border-gray-200 pt-4">
      <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
        <History className="w-4 h-4 text-gray-600" />
        转派历史
      </h4>
      <div className="relative pl-4">
        <div className="absolute left-1.5 top-1 bottom-1 w-0.5 bg-gray-200" />
        {history.map((record, idx) => (
          <div key={record.id} className="relative mb-4 last:mb-0">
            <div className="absolute -left-[9px] top-1 w-3 h-3 rounded-full bg-primary-500 border-2 border-white shadow" />
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
              <div className="flex items-center gap-2 mb-1">
                <ArrowRightLeft className="w-3.5 h-3.5 text-primary-600" />
                <span className="text-sm font-medium text-gray-900">
                  {record.fromPharmacistName || '系统'} → {record.toPharmacistName}
                </span>
                <Badge variant={record.reason === 'timeout' ? 'warning' : 'default'} size="sm">
                  {record.reason === 'timeout' ? '超时转派' : '手动转派'}
                </Badge>
              </div>
              <p className="text-xs text-gray-500">
                {formatDateTime(record.transferredAt)} · {relativeTime(record.transferredAt)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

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
                <Table.Cell header>自动分配</Table.Cell>
                <Table.Cell header>消费金额</Table.Cell>
                <Table.Cell header>预计积分</Table.Cell>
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
                const isRejecting = rejectingId === prescription.id;
                const isTimeoutRisk = prescription.status === 'reviewing'
                  && getMinutesAgo(prescription.submittedAt) > TIMEOUT_THRESHOLD_MINUTES;
                const showShortageAlert = shortageAlertId === prescription.id;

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
                              {prescription.memberId && <span className="ml-1 text-primary-600">会员</span>}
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
                        {prescription.autoAssigned ? (
                          <Badge variant="success" size="sm">
                            <Zap className="w-3 h-3 mr-1" />
                            系统自动
                          </Badge>
                        ) : (
                          <Badge variant="default" size="sm">手动</Badge>
                        )}
                      </Table.Cell>
                      <Table.Cell>
                        <span className="text-sm font-medium text-gray-900">
                          ¥{prescription.totalAmount.toFixed(2)}
                        </span>
                      </Table.Cell>
                      <Table.Cell>
                        <div className="flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-500" />
                          <span className="text-sm font-medium text-amber-600">
                            {prescription.earnedPoints}
                          </span>
                        </div>
                      </Table.Cell>
                      <Table.Cell>
                        <Badge variant={config.variant}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {config.label}
                        </Badge>
                        {isTimeoutRisk && (
                          <div className="flex items-center gap-1 mt-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            <span className="text-xs text-amber-600 font-medium">即将超时</span>
                          </div>
                        )}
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
                        {prescription.assignedPharmacistName ? (
                          <span className="text-sm text-gray-700">{prescription.assignedPharmacistName}</span>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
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
                            <Badge variant="info" size="sm">
                              <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                              等待系统自动分配...
                            </Badge>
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
                                {isTimeoutRisk && (
                                  <Button size="sm" variant="warning" icon={<ArrowRightLeft className="w-3.5 h-3.5" />} onClick={() => handleTransfer(prescription.id)}>
                                    立即转派
                                  </Button>
                                )}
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
                        <Table.Cell colSpan={12} className="bg-gray-50">
                          <div className="py-3 px-2 space-y-4">
                            {showShortageAlert && shortageDetails && (
                              <Alert variant="danger" icon={<AlertCircle className="w-4 h-4" />}>
                                <div>
                                  <p className="font-medium mb-2">库存不足，无法审核通过：</p>
                                  <table className="w-full text-sm">
                                    <thead>
                                      <tr className="border-b border-red-200">
                                        <th className="text-left py-1 pr-4">药品名称</th>
                                        <th className="text-right py-1 pr-4">需求量</th>
                                        <th className="text-right py-1 pr-4">可用库存</th>
                                        <th className="text-right py-1">缺少数</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {shortageDetails.map((s: any, idx: number) => (
                                        <tr key={idx} className="border-b border-red-100">
                                          <td className="py-1 pr-4">{s.drugName}</td>
                                          <td className="text-right py-1 pr-4">{s.requestedQty}</td>
                                          <td className="text-right py-1 pr-4 text-amber-600">{s.availableQty}</td>
                                          <td className="text-right py-1 text-red-600 font-medium">-{s.shortage}</td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </Alert>
                            )}
                            <div>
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
                            {prescription.transferHistory.length > 0 && (
                              <TransferTimeline history={prescription.transferHistory} />
                            )}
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

      <Modal
        open={approveModalOpen}
        onClose={() => { setApproveModalOpen(false); setApproveResult(null); setLastReviewResult(null); }}
        size="md"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            处方审核成功
          </h3>
          <button
            onClick={() => { setApproveModalOpen(false); setApproveResult(null); setLastReviewResult(null); }}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {approveResult?.lockedDetails && approveResult.lockedDetails.length > 0 && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="text-sm font-medium text-green-800 mb-3 flex items-center gap-2">
                <Lock className="w-4 h-4" />
                库存锁定明细
              </h4>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-green-200">
                    <th className="text-left py-2 pr-4 text-green-700">药品名称</th>
                    <th className="text-right py-2 text-green-700">锁定数量</th>
                  </tr>
                </thead>
                <tbody>
                  {approveResult.lockedDetails.map((item, idx) => (
                    <tr key={idx} className="border-b border-green-100 last:border-0">
                      <td className="py-2 pr-4 text-green-900">{item.drugName}</td>
                      <td className="text-right py-2 text-green-900 font-medium">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {approveResult?.pointsInfo && (
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <h4 className="text-sm font-medium text-amber-800 mb-3 flex items-center gap-2">
                <Gift className="w-4 h-4" />
                会员积分累计
              </h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-amber-700">会员</span>
                  <span className="font-medium text-amber-900">{approveResult.pointsInfo.memberName}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-amber-700">本次获得</span>
                  <span className="font-medium text-amber-600 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    +{approveResult.pointsInfo.earnedPoints} 积分
                  </span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-amber-200">
                  <span className="text-amber-700">累计积分</span>
                  <span className="font-semibold text-amber-900 flex items-center gap-1">
                    <Coins className="w-4 h-4" />
                    {approveResult.pointsInfo.totalPoints} 积分
                  </span>
                </div>
              </div>
            </div>
          )}

          {!approveResult?.pointsInfo && (
            <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-500 text-center">
              该处方无关联会员，未生成积分累计
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <Button
            variant="primary"
            onClick={() => { setApproveModalOpen(false); setApproveResult(null); setLastReviewResult(null); }}
          >
            确定
          </Button>
        </div>
      </Modal>
    </div>
  );
}
