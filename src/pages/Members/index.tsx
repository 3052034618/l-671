import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Users,
  UserPlus,
  Coins,
  Award,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  AlertCircle,
  Bell,
  Calendar,
  Pill,
  CheckSquare,
  User,
  History,
  Clock,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber, formatDate } from '@/utils/format';
import type { Member, ReminderItem } from '@/types';

type TabKey = 'profile' | 'points' | 'repurchase';

const levelConfig: Record<Member['level'], { label: string; variant: 'default' | 'info' | 'warning' | 'success'; color: string }> = {
  normal: { label: '普通会员', variant: 'default', color: '#9ca3af' },
  silver: { label: '银卡会员', variant: 'info', color: '#60a5fa' },
  gold: { label: '金卡会员', variant: 'warning', color: '#f59e0b' },
  platinum: { label: '铂金会员', variant: 'success', color: '#10b981' },
};

function StatCard({ title, value, icon, gradientFrom, gradientTo, subtitle }: {
  title: string;
  value: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  subtitle?: string;
}) {
  return (
    <div
      className="relative rounded-xl p-5 text-white overflow-hidden shadow-md"
      style={{ background: `linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%)` }}
    >
      <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="relative flex items-center justify-between">
        <div>
          <div className="text-white/80 text-sm font-medium">{title}</div>
          <div className="mt-2 text-2xl font-bold tracking-tight">{value}</div>
          {subtitle && <div className="mt-1 text-white/70 text-xs">{subtitle}</div>}
        </div>
        <div className="h-11 w-11 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
          {icon}
        </div>
      </div>
    </div>
  );
}

function MemberCard({ member, expanded, onToggle }: {
  member: Member;
  expanded: boolean;
  onToggle: () => void;
}) {
  const level = levelConfig[member.level];
  const initials = member.name.charAt(0);

  return (
    <Card hover onClick={onToggle} className="overflow-hidden">
      <Card.Body className="!px-5 !py-5">
        <div className="flex items-start gap-4">
          <div
            className="h-14 w-14 rounded-full flex items-center justify-center text-white text-lg font-semibold shrink-0 shadow-md"
            style={{ background: level.color }}
          >
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-base font-semibold text-gray-800">{member.name}</h4>
              <Badge variant={level.variant}>{level.label}</Badge>
            </div>
            <div className="mt-1 text-sm text-gray-500 flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {member.phone}
            </div>
            <div className="mt-3 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1 text-primary-600">
                <Coins className="w-4 h-4" />
                <span className="font-medium">{formatNumber(member.points)} 积分</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(member.joinDate)}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 flex-wrap">
              {member.allergyHistory.length > 0 ? (
                member.allergyHistory.slice(0, 3).map((allergy, idx) => (
                  <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-600 border border-red-100">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    {allergy}
                  </span>
                ))
              ) : (
                <span className="text-xs text-gray-400">无过敏史</span>
              )}
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100">
                <History className="w-3 h-3 mr-1" />
                {member.medicationHistory.length} 条用药记录
              </span>
            </div>
          </div>
          <div className="shrink-0 text-gray-400">
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </div>
        {expanded && member.medicationHistory.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-1.5">
              <History className="w-4 h-4 text-primary-500" />
              用药历史
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {member.medicationHistory.map((med, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary-100 flex items-center justify-center">
                      <Pill className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-800">{med.drugName}</div>
                      <div className="text-xs text-gray-500">{formatDate(med.purchaseDate)}</div>
                    </div>
                  </div>
                  <Badge variant="info">已购买</Badge>
                </div>
              ))}
            </div>
          </div>
        )}
        {expanded && member.medicationHistory.length === 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="text-sm text-gray-400 text-center py-4">暂无用药历史</div>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}

function ProfileTab() {
  const { members, isMembersLoading, fetchMembers } = useAppStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMembers(searchKeyword || undefined);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchKeyword, fetchMembers]);

  const stats = useMemo(() => {
    const total = members.length;
    const now = new Date();
    const thisMonth = members.filter((m) => {
      const d = new Date(m.joinDate);
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }).length;
    const totalPoints = members.reduce((sum, m) => sum + m.points, 0);
    const levelDistribution = {
      normal: members.filter((m) => m.level === 'normal').length,
      silver: members.filter((m) => m.level === 'silver').length,
      gold: members.filter((m) => m.level === 'gold').length,
      platinum: members.filter((m) => m.level === 'platinum').length,
    };
    return { total, thisMonth, totalPoints, levelDistribution };
  }, [members]);

  if (isMembersLoading && members.length === 0) {
    return (
      <div className="space-y-5">
        <div className="h-12 bg-gray-100 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="搜索会员姓名或手机号..."
          className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="总会员数"
          value={formatNumber(stats.total) + ' 人'}
          icon={<Users className="w-5 h-5" />}
          gradientFrom="#1677ff"
          gradientTo="#69b1ff"
        />
        <StatCard
          title="本月新增"
          value={formatNumber(stats.thisMonth) + ' 人'}
          icon={<UserPlus className="w-5 h-5" />}
          gradientFrom="#52c41a"
          gradientTo="#95de64"
        />
        <StatCard
          title="总积分"
          value={formatNumber(stats.totalPoints)}
          icon={<Coins className="w-5 h-5" />}
          gradientFrom="#fa8c16"
          gradientTo="#ffc069"
        />
        <StatCard
          title="会员等级分布"
          value={`铂金${stats.levelDistribution.platinum} · 金${stats.levelDistribution.gold} · 银${stats.levelDistribution.silver}`}
          icon={<Award className="w-5 h-5" />}
          gradientFrom="#722ed1"
          gradientTo="#b37feb"
          subtitle={`普通 ${stats.levelDistribution.normal} 人`}
        />
      </div>

      {members.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-12">
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <div className="text-gray-500">暂无会员数据</div>
          </Card.Body>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
              expanded={expandedId === member.id}
              onToggle={() => setExpandedId(expandedId === member.id ? null : member.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PointsTab() {
  return (
    <Card>
      <Card.Header>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-primary-500" />
            <h3 className="text-base font-semibold text-gray-800">积分明细</h3>
          </div>
          <Badge variant="info">功能开发中</Badge>
        </div>
      </Card.Header>
      <Card.Body>
        <div className="text-center py-16">
          <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <History className="w-8 h-8 text-gray-400" />
          </div>
          <div className="text-gray-500 font-medium">积分流水功能即将上线</div>
          <div className="text-gray-400 text-sm mt-1">敬请期待会员积分获取与消费记录</div>
        </div>
      </Card.Body>
    </Card>
  );
}

function RepurchaseTab() {
  const { members, fetchMembers, setMessage } = useAppStore();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const reminders = useMemo((): (ReminderItem & { memberId: string; memberName: string })[] => {
    const list: (ReminderItem & { memberId: string; memberName: string })[] = [];
    let idx = 0;
    members.forEach((member) => {
      member.medicationHistory.forEach((med) => {
        const purchase = new Date(med.purchaseDate);
        const reminder = new Date(purchase);
        reminder.setDate(reminder.getDate() + 30);
        const now = new Date();
        const isOverdue = reminder < now;
        if (isOverdue || (reminder.getTime() - now.getTime()) / (1000 * 60 * 60 * 24) <= 7) {
          list.push({
            id: `reminder-${idx++}`,
            memberId: member.id,
            memberName: member.name,
            drugId: med.drugId,
            drugName: med.drugName,
            lastPurchaseDate: med.purchaseDate,
            reminderDate: reminder.toISOString(),
            isOverdue,
          });
        }
      });
    });
    return list.sort((a, b) => new Date(a.reminderDate).getTime() - new Date(b.reminderDate).getTime());
  }, [members]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectAll = () => {
    if (selectedIds.length === reminders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(reminders.map((r) => r.id));
    }
  };

  const handleBatchSend = () => {
    if (selectedIds.length === 0) {
      setMessage({ type: 'error', text: '请先选择需要发送提醒的会员' });
      return;
    }
    setMessage({ type: 'success', text: `已向 ${selectedIds.length} 位会员发送复购提醒` });
    setSelectedIds([]);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Badge variant="danger" className="!px-3 !py-1 !text-sm">
            <AlertCircle className="w-3.5 h-3.5 mr-1" />
            逾期 {reminders.filter((r) => r.isOverdue).length} 条
          </Badge>
          <Badge variant="warning" className="!px-3 !py-1 !text-sm">
            <Clock className="w-3.5 h-3.5 mr-1" />
            即将到期 {reminders.filter((r) => !r.isOverdue).length} 条
          </Badge>
          <Badge variant="info" className="!px-3 !py-1 !text-sm">
            共 {reminders.length} 条提醒
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={selectAll}>
            {selectedIds.length === reminders.length ? '取消全选' : '全选'}
          </Button>
          <Button variant="primary" size="sm" icon={<Bell className="w-4 h-4" />} onClick={handleBatchSend}>
            批量发送提醒 ({selectedIds.length})
          </Button>
        </div>
      </div>

      {reminders.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-16">
            <div className="h-16 w-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckSquare className="w-8 h-8 text-green-500" />
            </div>
            <div className="text-gray-700 font-medium">暂无需要复购提醒的会员</div>
            <div className="text-gray-400 text-sm mt-1">所有会员用药情况良好</div>
          </Card.Body>
        </Card>
      ) : (
        <Card>
          <Card.Body className="!px-0 !py-0">
            <div className="relative">
              {reminders.map((reminder, index) => (
                <div key={reminder.id} className="relative">
                  {index < reminders.length - 1 && (
                    <div
                      className={`absolute left-[38px] top-[56px] bottom-0 w-0.5 ${
                        reminder.isOverdue ? 'bg-red-200' : 'bg-amber-200'
                      }`}
                    />
                  )}
                  <div
                    className={`flex items-start gap-4 p-5 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-b-0 ${
                      reminder.isOverdue ? 'bg-red-50/40' : ''
                    }`}
                  >
                    <div className="relative shrink-0 pt-1">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(reminder.id)}
                        onChange={() => toggleSelect(reminder.id)}
                        className="absolute -left-1 top-1.5 h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500 cursor-pointer z-10"
                      />
                      <div
                        className={`ml-7 h-6 w-6 rounded-full flex items-center justify-center border-2 border-white shadow ${
                          reminder.isOverdue ? 'bg-red-500' : 'bg-amber-500'
                        }`}
                      >
                        <ShoppingBag className="w-3 h-3 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0 ml-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-800">{reminder.memberName}</span>
                        <span className="text-gray-800 font-medium">{reminder.drugName}</span>
                        {reminder.isOverdue ? (
                          <Badge variant="danger">已逾期</Badge>
                        ) : (
                          <Badge variant="warning">即将到期</Badge>
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>上次购买：{formatDate(reminder.lastPurchaseDate)}</span>
                        </div>
                        <div className={`flex items-center gap-1 ${reminder.isOverdue ? 'text-red-600 font-medium' : ''}`}>
                          <Bell className="w-3.5 h-3.5" />
                          <span>建议复购：{formatDate(reminder.reminderDate)}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Bell className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setMessage({ type: 'success', text: `已向 ${reminder.memberName} 发送复购提醒` });
                      }}
                    >
                      发送提醒
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      )}
    </div>
  );
}

export default function Members() {
  const [activeTab, setActiveTab] = useState<TabKey>('profile');

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'profile', label: '会员档案', icon: <Users className="w-4 h-4" /> },
    { key: 'points', label: '积分明细', icon: <Coins className="w-4 h-4" /> },
    { key: 'repurchase', label: '复购提醒', icon: <Bell className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl shadow-card overflow-hidden">
        <div className="border-b border-gray-100">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'border-primary-500 text-primary-600 bg-primary-50/40'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.key === 'repurchase' && (
                  <Badge variant="danger" className="!py-0 !text-xs">
                    提醒
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-5">
          {activeTab === 'profile' && <ProfileTab />}
          {activeTab === 'points' && <PointsTab />}
          {activeTab === 'repurchase' && <RepurchaseTab />}
        </div>
      </div>
    </div>
  );
}
