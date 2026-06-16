import { useState, useEffect, useMemo, useRef } from 'react';
import {
  ClipboardCheck, AlertTriangle, ClipboardList, Clock,
  Store as StoreIcon, User, Calendar, QrCode, Plus,
  X, ChevronDown, Filter, FileText, CheckCircle2,
  Thermometer, Droplets, Pill, Image as ImageIcon,
  Trash2, ZoomIn, ChevronUp, ListChecks
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, relativeTime } from '@/utils/format';
import type { InspectionTask, InspectionFinding, CheckRecord, Drug } from '@/types';

type TabKey = 'tasks' | 'rectification';
type TaskStatusFilter = 'all' | 'pending' | 'in_progress' | 'completed';
type ScanTabKey = 'expiry' | 'environment';
type EnvType = 'temperature' | 'humidity';

const cycleColors: Record<string, { label: string; variant: 'info' | 'success' | 'default' | 'warning' | 'danger' | 'critical' }> = {
  weekly: { label: '周检', variant: 'info' },
  monthly: { label: '月检', variant: 'success' },
  quarterly: { label: '季检', variant: 'default' },
};

const taskStatusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'critical' }> = {
  pending: { label: '待开始', variant: 'default' },
  in_progress: { label: '进行中', variant: 'info' },
  completed: { label: '已完成', variant: 'success' },
};

const findingTypeMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'critical' }> = {
  expiry: { label: '效期问题', variant: 'warning' },
  temperature: { label: '温湿度问题', variant: 'info' },
  other: { label: '其他', variant: 'default' },
};

const rectificationStatusMap: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'critical' }> = {
  pending: { label: '待处理', variant: 'warning' },
  in_progress: { label: '整改中', variant: 'info' },
  completed: { label: '已完成', variant: 'success' },
  overdue: { label: '已逾期', variant: 'danger' },
};

const checkRecordTypeMap: Record<string, { label: string; icon: React.ReactNode }> = {
  expiry: { label: '效期检查', icon: <Pill className="w-3.5 h-3.5" /> },
  temperature: { label: '温度检查', icon: <Thermometer className="w-3.5 h-3.5" /> },
  humidity: { label: '湿度检查', icon: <Droplets className="w-3.5 h-3.5" /> },
};

interface FindingForm {
  taskId: string;
  type: 'expiry' | 'temperature' | 'other';
  description: string;
  rectificationDeadline: string;
  photos: string[];
}

interface RectificationForm {
  findingId: string;
  note: string;
}

interface ExpiryForm {
  drugId: string;
  drugName: string;
  batchNo: string;
  expiryDate: string;
  isNormal: boolean;
  remark: string;
}

interface EnvForm {
  type: EnvType;
  value: string;
  isNormal: boolean;
  remark: string;
}

export default function InspectionPage() {
  const {
    inspectionTasks,
    drugs,
    fetchInspectionTasks,
    fetchDrugs,
    reportFinding,
    submitRectification,
    addCheckRecord,
    isInspectionLoading,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabKey>('tasks');
  const [taskStatusFilter, setTaskStatusFilter] = useState<TaskStatusFilter>('all');

  const [findingModalOpen, setFindingModalOpen] = useState(false);
  const [rectificationModalOpen, setRectificationModalOpen] = useState(false);
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanTaskId, setScanTaskId] = useState<string>('');
  const [scanTab, setScanTab] = useState<ScanTabKey>('expiry');
  const [expandedTaskIds, setExpandedTaskIds] = useState<Set<string>>(new Set());
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  const [findingForm, setFindingForm] = useState<FindingForm>({
    taskId: '',
    type: 'expiry',
    description: '',
    rectificationDeadline: '',
    photos: [],
  });

  const [rectificationForm, setRectificationForm] = useState<RectificationForm>({
    findingId: '',
    note: '',
  });

  const [expiryForm, setExpiryForm] = useState<ExpiryForm>({
    drugId: '',
    drugName: '',
    batchNo: '',
    expiryDate: '',
    isNormal: true,
    remark: '',
  });

  const [envForm, setEnvForm] = useState<EnvForm>({
    type: 'temperature',
    value: '',
    isNormal: true,
    remark: '',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchInspectionTasks();
    fetchDrugs();
  }, [fetchInspectionTasks, fetchDrugs]);

  const stats = useMemo(() => {
    const inProgress = inspectionTasks.filter(t => t.status === 'in_progress').length;
    const completed = inspectionTasks.filter(t => t.status === 'completed').length;
    const allFindings = inspectionTasks.flatMap(t => t.findings || []);
    const pendingFindings = allFindings.filter(f => f.rectificationStatus === 'pending' || f.rectificationStatus === 'in_progress').length;
    const overdue = allFindings.filter(f => f.rectificationStatus === 'overdue').length;
    return { inProgress, completed, pendingFindings, overdue };
  }, [inspectionTasks]);

  const filteredTasks = useMemo(() => {
    if (taskStatusFilter === 'all') return inspectionTasks;
    return inspectionTasks.filter(t => t.status === taskStatusFilter);
  }, [inspectionTasks, taskStatusFilter]);

  const allFindings = useMemo(() => {
    const findings: (InspectionFinding & { storeName?: string; taskId: string })[] = [];
    inspectionTasks.forEach(task => {
      (task.findings || []).forEach(finding => {
        findings.push({
          ...finding,
          storeName: task.storeName,
          taskId: task.id,
        });
      });
    });
    return findings.sort((a, b) => new Date(b.reportedAt || 0).getTime() - new Date(a.reportedAt || 0).getTime());
  }, [inspectionTasks]);

  const getStoreDrugs = (storeId: string): Drug[] => {
    return drugs.filter(d => d.storeId === storeId);
  };

  const openScanModal = (taskId: string) => {
    setScanTaskId(taskId);
    setScanTab('expiry');
    setExpiryForm({ drugId: '', drugName: '', batchNo: '', expiryDate: '', isNormal: true, remark: '' });
    setEnvForm({ type: 'temperature', value: '', isNormal: true, remark: '' });
    setScanModalOpen(true);
  };

  const openFindingModal = (taskId: string) => {
    setFindingForm({
      taskId,
      type: 'expiry',
      description: '',
      rectificationDeadline: '',
      photos: [],
    });
    setFindingModalOpen(true);
  };

  const openRectificationModal = (findingId: string) => {
    setRectificationForm({ findingId, note: '' });
    setRectificationModalOpen(true);
  };

  const toggleExpandTask = (taskId: string) => {
    setExpandedTaskIds(prev => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const base64 = ev.target?.result as string;
        setFindingForm(prev => ({
          ...prev,
          photos: [...prev.photos, base64],
        }));
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePhoto = (index: number) => {
    setFindingForm(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleSubmitFinding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!findingForm.description || !findingForm.rectificationDeadline) return;
    await reportFinding(findingForm as unknown as Record<string, unknown>);
    setFindingModalOpen(false);
  };

  const handleSubmitRectification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rectificationForm.note) return;
    await submitRectification(rectificationForm.findingId, rectificationForm.note);
    setRectificationModalOpen(false);
  };

  const handleSubmitExpiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expiryForm.drugName || !expiryForm.expiryDate) return;

    const task = inspectionTasks.find(t => t.id === scanTaskId);
    const storeDrugs = task ? getStoreDrugs(task.storeId) : [];
    const selectedDrug = storeDrugs.find(d => d.id === expiryForm.drugId);

    await addCheckRecord(scanTaskId, {
      type: 'expiry',
      drugId: expiryForm.drugId || undefined,
      drugName: expiryForm.drugName || selectedDrug?.name,
      value: `${expiryForm.batchNo ? '批号:' + expiryForm.batchNo + ' ' : ''}效期:${expiryForm.expiryDate}`,
      isNormal: expiryForm.isNormal,
      remark: expiryForm.remark || undefined,
    });

    setScanModalOpen(false);
  };

  const handleSubmitEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!envForm.value) return;

    await addCheckRecord(scanTaskId, {
      type: envForm.type,
      value: envForm.value,
      isNormal: envForm.isNormal,
      remark: envForm.remark || undefined,
    });

    setScanModalOpen(false);
  };

  const handleDrugSelect = (drugId: string, taskId: string) => {
    const task = inspectionTasks.find(t => t.id === taskId);
    const storeDrugs = task ? getStoreDrugs(task.storeId) : [];
    const drug = storeDrugs.find(d => d.id === drugId);
    setExpiryForm(prev => ({
      ...prev,
      drugId,
      drugName: drug?.name || prev.drugName,
      batchNo: drug?.batchNo || prev.batchNo,
      expiryDate: drug?.expiryDate || prev.expiryDate,
    }));
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'tasks', label: '巡店任务', icon: <ClipboardList className="w-4 h-4" /> },
    { key: 'rectification', label: '隐患整改', icon: <AlertTriangle className="w-4 h-4" /> },
  ];

  const renderStats = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="bg-gradient-to-br from-primary-50 to-primary-100/60 border border-primary-100">
        <Card.Body>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-primary-700 font-medium">进行中任务</p>
              <p className="text-3xl font-bold text-primary-800 mt-1">{stats.inProgress}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center">
              <Clock className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-100">
        <Card.Body>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-700 font-medium">待处理隐患</p>
              <p className="text-3xl font-bold text-amber-800 mt-1">{stats.pendingFindings}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="bg-gradient-to-br from-green-50 to-green-100/60 border border-green-100">
        <Card.Body>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700 font-medium">已完成任务</p>
              <p className="text-3xl font-bold text-green-800 mt-1">{stats.completed}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="bg-gradient-to-br from-red-50 to-red-100/60 border border-red-100">
        <Card.Body>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700 font-medium">逾期整改</p>
              <p className="text-3xl font-bold text-red-800 mt-1">{stats.overdue}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card.Body>
      </Card>
    </div>
  );

  const renderCheckRecords = (records: CheckRecord[]) => (
    <div className="mt-3 space-y-2 border-t border-gray-100 pt-3">
      {records.length === 0 ? (
        <p className="text-sm text-gray-400 py-2 text-center">暂无检查记录</p>
      ) : (
        records.map(record => {
          const typeInfo = checkRecordTypeMap[record.type];
          return (
            <div key={record.id} className="flex items-start gap-3 p-2.5 bg-gray-50 rounded-lg">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                record.isNormal ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
              }`}>
                {typeInfo.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-700">{typeInfo.label}</span>
                  <Badge variant={record.isNormal ? 'success' : 'danger'}>
                    {record.isNormal ? '正常' : '异常'}
                  </Badge>
                  <span className="text-xs text-gray-400">
                    {new Date(record.checkedAt).toLocaleString('zh-CN')}
                  </span>
                </div>
                {record.drugName && (
                  <p className="text-xs text-gray-600 mt-1">药品：{record.drugName}</p>
                )}
                <p className="text-sm text-gray-600 mt-0.5">数值：{record.value}</p>
                {record.remark && (
                  <p className="text-xs text-gray-500 mt-1">备注：{record.remark}</p>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const renderTaskCard = (task: InspectionTask) => {
    const cycle = cycleColors[task.cycle];
    const status = taskStatusMap[task.status];
    const findingsCount = task.findings?.length || 0;
    const checkRecordsCount = task.checkRecords?.length || 0;
    const isExpanded = expandedTaskIds.has(task.id);

    return (
      <Card key={task.id} hover>
        <Card.Body>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <h3 className="text-lg font-semibold text-gray-900 truncate flex items-center gap-2">
                  <StoreIcon className="w-5 h-5 text-primary-500 flex-shrink-0" />
                  {task.storeName}
                </h3>
                <Badge variant={cycle.variant}>{cycle.label}</Badge>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600">
                <div className="flex items-center gap-1.5">
                  <User className="w-4 h-4 text-gray-400" />
                  <span>督导员：{task.inspectorName || '-'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-gray-400" />
                  <span>隐患数量：<span className={findingsCount > 0 ? 'text-red-600 font-medium' : ''}>{findingsCount}</span></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span>开始日期：{formatDate(task.startDate)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span>截止日期：{formatDate(task.dueDate)}</span>
                </div>
              </div>
            </div>
          </div>
          {task.status === 'in_progress' && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex gap-2 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                icon={<QrCode className="w-4 h-4" />}
                onClick={() => openScanModal(task.id)}
              >
                扫码检查
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus className="w-4 h-4" />}
                onClick={() => openFindingModal(task.id)}
              >
                上报隐患
              </Button>
            </div>
          )}
          <div className="mt-4 pt-3 border-t border-gray-100">
            <button
              onClick={() => toggleExpandTask(task.id)}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 transition-colors group"
            >
              <ListChecks className="w-4 h-4" />
              <span className="group-hover:underline">检查记录 {checkRecordsCount} 条</span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {isExpanded && renderCheckRecords(task.checkRecords || [])}
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderTasks = () => (
    <div className="space-y-4">
      <Card>
        <Card.Header>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={taskStatusFilter}
                onChange={(e) => setTaskStatusFilter(e.target.value as TaskStatusFilter)}
                className="pl-9 pr-8 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none"
              >
                <option value="all">全部状态</option>
                <option value="pending">待开始</option>
                <option value="in_progress">进行中</option>
                <option value="completed">已完成</option>
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <span className="text-sm text-gray-500">共 {filteredTasks.length} 条任务</span>
          </div>
        </Card.Header>
        <Card.Body>
          {isInspectionLoading ? (
            <div className="text-center py-12 text-gray-400">加载中...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="text-center py-12 text-gray-400">暂无任务</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTasks.map(renderTaskCard)}
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );

  const renderPhotoGrid = (photos: string[], withPreview = true) => (
    <div className="flex flex-wrap gap-2 mt-2">
      {photos.map((photo, idx) => (
        <div
          key={idx}
          onClick={() => withPreview && setPreviewPhoto(photo)}
          className="w-24 h-24 rounded-lg border border-gray-200 overflow-hidden cursor-zoom-in hover:opacity-90 transition-opacity relative flex-shrink-0"
        >
          <img
            src={photo}
            alt={`照片 ${idx + 1}`}
            className="w-full h-full object-cover"
          />
          {withPreview && (
            <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
              <ZoomIn className="w-5 h-5 text-white opacity-0 hover:opacity-100 transition-opacity drop-shadow" />
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderRectification = () => (
    <Card>
      <Card.Header>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary-500" />
            隐患整改记录
          </h3>
          <span className="text-sm text-gray-500">共 {allFindings.length} 条隐患</span>
        </div>
      </Card.Header>
      <Card.Body>
        {isInspectionLoading ? (
          <div className="text-center py-12 text-gray-400">加载中...</div>
        ) : allFindings.length === 0 ? (
          <div className="text-center py-12 text-gray-400">暂无隐患记录</div>
        ) : (
          <div className="relative">
            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-200" />
            <div className="space-y-6">
              {allFindings.map((finding) => {
                const typeInfo = findingTypeMap[finding.type];
                const statusInfo = rectificationStatusMap[finding.rectificationStatus];
                const isCompleted = finding.rectificationStatus === 'completed';
                return (
                  <div key={finding.id} className="relative pl-12">
                    <div
                      className={`absolute left-2 top-1 w-5 h-5 rounded-full border-4 border-white shadow-sm ${
                        finding.rectificationStatus === 'completed' ? 'bg-green-500' :
                        finding.rectificationStatus === 'overdue' ? 'bg-red-500' :
                        finding.rectificationStatus === 'in_progress' ? 'bg-blue-500' :
                        'bg-amber-500'
                      }`}
                    />
                    <Card>
                      <Card.Body>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <Badge variant={typeInfo.variant}>{typeInfo.label}</Badge>
                              <span className="flex items-center gap-1 text-sm text-gray-600 font-medium">
                                <StoreIcon className="w-3.5 h-3.5 text-gray-400" />
                                {finding.storeName}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-2 break-words leading-relaxed">
                              {finding.description}
                            </p>
                            {finding.photos && finding.photos.length > 0 && renderPhotoGrid(finding.photos)}
                            <div className="flex items-center gap-3 text-xs text-gray-400 flex-wrap mt-2">
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {finding.reporterName || '督导员甲'}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {finding.reportedAt ? new Date(finding.reportedAt).toLocaleString('zh-CN') : '-'}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm mt-2 flex-wrap">
                              <span className="flex items-center gap-1 text-gray-500">
                                <Calendar className="w-3.5 h-3.5" />
                                整改期限：{formatDate(finding.rectificationDeadline)}
                              </span>
                              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                            </div>
                            {isCompleted && finding.rectificationNote && (
                              <div className="mt-3 p-3 bg-gray-100 rounded-lg border border-gray-200">
                                <p className="text-xs text-gray-500 mb-1 font-medium">整改说明：</p>
                                <textarea
                                  readOnly
                                  value={finding.rectificationNote}
                                  className="w-full p-2 bg-gray-50 rounded border border-gray-200 text-sm text-gray-600 resize-none cursor-not-allowed"
                                  rows={2}
                                />
                              </div>
                            )}
                            {!isCompleted && finding.rectificationNote && (
                              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs text-gray-500 mb-1">整改说明：</p>
                                <p className="text-sm text-gray-700">{finding.rectificationNote}</p>
                              </div>
                            )}
                          </div>
                          {finding.rectificationStatus === 'pending' && (
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<FileText className="w-4 h-4" />}
                              onClick={() => openRectificationModal(finding.id)}
                            >
                              提交整改
                            </Button>
                          )}
                        </div>
                      </Card.Body>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">巡店管理</h1>
        <p className="text-sm text-gray-500 mt-1">管理巡店任务、上报隐患与跟踪整改</p>
      </div>

      {renderStats()}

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

      {activeTab === 'tasks' && renderTasks()}
      {activeTab === 'rectification' && renderRectification()}

      {scanModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg">
            <Card.Header>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-primary-500" />
                  扫码登记检查记录
                </h3>
                <button
                  onClick={() => setScanModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit mt-3">
                <button
                  onClick={() => setScanTab('expiry')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    scanTab === 'expiry'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Pill className="w-3.5 h-3.5" />
                  效期检查
                </button>
                <button
                  onClick={() => setScanTab('environment')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    scanTab === 'environment'
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800'
                  }`}
                >
                  <Thermometer className="w-3.5 h-3.5" />
                  温湿度检查
                </button>
              </div>
            </Card.Header>
            {scanTab === 'expiry' ? (
              <form onSubmit={handleSubmitExpiry}>
                <Card.Body className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">选择药品（本门店）</label>
                    <select
                      value={expiryForm.drugId}
                      onChange={(e) => handleDrugSelect(e.target.value, scanTaskId)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="">-- 请选择或手动输入 --</option>
                      {getStoreDrugs(inspectionTasks.find(t => t.id === scanTaskId)?.storeId || '').map(drug => (
                        <option key={drug.id} value={drug.id}>
                          {drug.name} ({drug.spec}) - 批号{drug.batchNo}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">药品名称</label>
                    <input
                      type="text"
                      value={expiryForm.drugName}
                      onChange={(e) => setExpiryForm({ ...expiryForm, drugName: e.target.value })}
                      required
                      placeholder="请输入药品名称"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">批号</label>
                    <input
                      type="text"
                      value={expiryForm.batchNo}
                      onChange={(e) => setExpiryForm({ ...expiryForm, batchNo: e.target.value })}
                      placeholder="请输入批号"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">效期</label>
                    <input
                      type="date"
                      value={expiryForm.expiryDate}
                      onChange={(e) => setExpiryForm({ ...expiryForm, expiryDate: e.target.value })}
                      required
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">检查结果</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="expiryResult"
                          checked={expiryForm.isNormal === true}
                          onChange={() => setExpiryForm({ ...expiryForm, isNormal: true })}
                          className="w-4 h-4 text-green-600"
                        />
                        <span className="text-sm text-green-700 font-medium">正常</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="expiryResult"
                          checked={expiryForm.isNormal === false}
                          onChange={() => setExpiryForm({ ...expiryForm, isNormal: false })}
                          className="w-4 h-4 text-red-600"
                        />
                        <span className="text-sm text-red-700 font-medium">异常</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
                    <textarea
                      value={expiryForm.remark}
                      onChange={(e) => setExpiryForm({ ...expiryForm, remark: e.target.value })}
                      rows={2}
                      placeholder="可选：填写备注信息"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    />
                  </div>
                </Card.Body>
                <Card.Footer className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setScanModalOpen(false)}
                  >
                    取消
                  </Button>
                  <Button type="submit">提交登记</Button>
                </Card.Footer>
              </form>
            ) : (
              <form onSubmit={handleSubmitEnv}>
                <Card.Body className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">检查类型</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="envType"
                          checked={envForm.type === 'temperature'}
                          onChange={() => setEnvForm({ ...envForm, type: 'temperature' })}
                          className="w-4 h-4 text-primary-600"
                        />
                        <span className="text-sm flex items-center gap-1">
                          <Thermometer className="w-4 h-4 text-orange-500" />
                          温度
                        </span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="envType"
                          checked={envForm.type === 'humidity'}
                          onChange={() => setEnvForm({ ...envForm, type: 'humidity' })}
                          className="w-4 h-4 text-primary-600"
                        />
                        <span className="text-sm flex items-center gap-1">
                          <Droplets className="w-4 h-4 text-blue-500" />
                          湿度
                        </span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      数值{envForm.type === 'temperature' ? '（如 2-8°C）' : '（如 45%RH）'}
                    </label>
                    <input
                      type="text"
                      value={envForm.value}
                      onChange={(e) => setEnvForm({ ...envForm, value: e.target.value })}
                      required
                      placeholder={envForm.type === 'temperature' ? '请输入温度，如 2-8°C' : '请输入湿度，如 45%RH'}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">检查结果</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="envResult"
                          checked={envForm.isNormal === true}
                          onChange={() => setEnvForm({ ...envForm, isNormal: true })}
                          className="w-4 h-4 text-green-600"
                        />
                        <span className="text-sm text-green-700 font-medium">正常</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="envResult"
                          checked={envForm.isNormal === false}
                          onChange={() => setEnvForm({ ...envForm, isNormal: false })}
                          className="w-4 h-4 text-red-600"
                        />
                        <span className="text-sm text-red-700 font-medium">异常</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">备注</label>
                    <textarea
                      value={envForm.remark}
                      onChange={(e) => setEnvForm({ ...envForm, remark: e.target.value })}
                      rows={2}
                      placeholder="可选：填写备注信息，如冷藏柜编号等"
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    />
                  </div>
                </Card.Body>
                <Card.Footer className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setScanModalOpen(false)}
                  >
                    取消
                  </Button>
                  <Button type="submit">提交登记</Button>
                </Card.Footer>
              </form>
            )}
          </Card>
        </div>
      )}

      {findingModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <Card.Header>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary-500" />
                  上报隐患
                </h3>
                <button
                  onClick={() => setFindingModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </Card.Header>
            <form onSubmit={handleSubmitFinding}>
              <Card.Body className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">隐患类型</label>
                  <select
                    value={findingForm.type}
                    onChange={(e) => setFindingForm({ ...findingForm, type: e.target.value as FindingForm['type'] })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="expiry">效期问题</option>
                    <option value="temperature">温湿度问题</option>
                    <option value="other">其他</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">隐患描述</label>
                  <textarea
                    value={findingForm.description}
                    onChange={(e) => setFindingForm({ ...findingForm, description: e.target.value })}
                    required
                    rows={4}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder="请详细描述隐患情况..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4" />
                      现场照片
                      <span className="text-gray-400 font-normal">（可选，支持多选）</span>
                    </span>
                  </label>
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center cursor-pointer hover:border-primary-300 hover:bg-primary-50/50 transition-colors"
                  >
                    <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">点击选择图片上传</p>
                    <p className="text-xs text-gray-400 mt-1">支持 JPG、PNG 格式，可多选</p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {findingForm.photos.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {findingForm.photos.map((photo, idx) => (
                        <div key={idx} className="relative w-20 h-20 rounded-lg border border-gray-200 overflow-hidden flex-shrink-0 group">
                          <img
                            src={photo}
                            alt={`上传 ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removePhoto(idx); }}
                            className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">整改期限</label>
                  <input
                    type="date"
                    value={findingForm.rectificationDeadline}
                    onChange={(e) => setFindingForm({ ...findingForm, rectificationDeadline: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </Card.Body>
              <Card.Footer className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setFindingModalOpen(false)}
                >
                  取消
                </Button>
                <Button type="submit">提交上报</Button>
              </Card.Footer>
            </form>
          </Card>
        </div>
      )}

      {rectificationModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <Card.Header>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary-500" />
                  提交整改
                </h3>
                <button
                  onClick={() => setRectificationModalOpen(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 text-gray-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </Card.Header>
            <form onSubmit={handleSubmitRectification}>
              <Card.Body>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">整改说明</label>
                  <textarea
                    value={rectificationForm.note}
                    onChange={(e) => setRectificationForm({ ...rectificationForm, note: e.target.value })}
                    required
                    rows={5}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                    placeholder="请详细说明整改措施和结果..."
                  />
                </div>
              </Card.Body>
              <Card.Footer className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setRectificationModalOpen(false)}
                >
                  取消
                </Button>
                <Button type="submit">提交整改</Button>
              </Card.Footer>
            </form>
          </Card>
        </div>
      )}

      {previewPhoto && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 cursor-zoom-out"
          onClick={() => setPreviewPhoto(null)}
        >
          <button
            onClick={() => setPreviewPhoto(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={previewPhoto}
            alt="预览"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
