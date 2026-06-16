import { useState, useEffect, useMemo } from 'react';
import {
  ClipboardCheck, AlertTriangle, ClipboardList, Clock,
  Store as StoreIcon, User, Calendar, QrCode, Plus,
  X, ChevronDown, Filter, FileText, CheckCircle2
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { formatDate, relativeTime } from '@/utils/format';
import type { InspectionTask, InspectionFinding } from '@/types';

type TabKey = 'tasks' | 'rectification';
type TaskStatusFilter = 'all' | 'pending' | 'in_progress' | 'completed';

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

interface FindingForm {
  taskId: string;
  type: 'expiry' | 'temperature' | 'other';
  description: string;
  rectificationDeadline: string;
}

interface RectificationForm {
  findingId: string;
  note: string;
}

export default function InspectionPage() {
  const {
    inspectionTasks,
    fetchInspectionTasks,
    reportFinding,
    submitRectification,
    isInspectionLoading,
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<TabKey>('tasks');
  const [taskStatusFilter, setTaskStatusFilter] = useState<TaskStatusFilter>('all');

  const [findingModalOpen, setFindingModalOpen] = useState(false);
  const [rectificationModalOpen, setRectificationModalOpen] = useState(false);

  const [findingForm, setFindingForm] = useState<FindingForm>({
    taskId: '',
    type: 'expiry',
    description: '',
    rectificationDeadline: '',
  });

  const [rectificationForm, setRectificationForm] = useState<RectificationForm>({
    findingId: '',
    note: '',
  });

  useEffect(() => {
    fetchInspectionTasks();
  }, [fetchInspectionTasks]);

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
    return findings.sort((a, b) => new Date(b.rectificationDeadline).getTime() - new Date(a.rectificationDeadline).getTime());
  }, [inspectionTasks]);

  const openFindingModal = (taskId: string) => {
    setFindingForm({
      taskId,
      type: 'expiry',
      description: '',
      rectificationDeadline: '',
    });
    setFindingModalOpen(true);
  };

  const openRectificationModal = (findingId: string) => {
    setRectificationForm({ findingId, note: '' });
    setRectificationModalOpen(true);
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

  const renderTaskCard = (task: InspectionTask) => {
    const cycle = cycleColors[task.cycle];
    const status = taskStatusMap[task.status];
    const findingsCount = task.findings?.length || 0;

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
                              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
                              <span className="flex items-center gap-1 text-sm text-gray-500">
                                <StoreIcon className="w-3.5 h-3.5" />
                                {finding.storeName}
                              </span>
                            </div>
                            <p className="text-gray-700 mb-2">{finding.description}</p>
                            <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                整改期限：{formatDate(finding.rectificationDeadline)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {relativeTime(finding.rectificationDeadline)}
                              </span>
                            </div>
                            {finding.rectificationNote && (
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

      {findingModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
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
    </div>
  );
}
