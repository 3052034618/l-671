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
  X,
  TrendingUp,
  TrendingDown,
  Wallet,
  Gift,
  Eye,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { formatNumber, formatDate, formatDateTime } from '@/utils/format';
import type { Member, ReminderItem, PointsHistoryItem, PointsFilterType } from '@/types';

type TabKey = 'profile' | 'points' | 'repurchase';

const levelConfig: Record<Member['level'], { label: string; variant: 'default' | 'info' | 'warning' | 'success'; color: string }> = {
  normal: { label: '普通会员', variant: 'default', color: '#9ca3af' },
  silver: { label: '银卡会员', variant: 'info', color: '#60a5fa' },
  gold: { label: '金卡会员', variant: 'warning', color: '#f59e0b' },
  platinum: { label: '铂金会员', variant: 'success', color: '#10b981' },
};

const actionTypeConfig: Record<string, { label: string; icon: React.ReactNode }> = {
  earn: { label: '获得积分', icon: <ArrowUpRight className="w-4 h-4" /> },
  spend: { label: '消耗积分', icon: <ArrowDownRight className="w-4 h-4" /> },
  refund: { label: '积分退还', icon: <ArrowUpRight className="w-4 h-4" /> },
  expire: { label: '积分过期', icon: <ArrowDownRight className="w-4 h-4" /> },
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

function MemberCard({
  member,
  expanded,
  onToggle,
  onViewPoints,
}: {
  member: Member;
  expanded: boolean;
  onToggle: () => void;
  onViewPoints: () => void;
}) {
  const level = levelConfig[member.level];
  const initials = member.name.charAt(0);

  return (
    <Card hover className="overflow-hidden">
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
            <div className="mt-3 flex items-center gap-4 text-sm flex-wrap">
              <div className="flex items-center gap-1 text-primary-600">
                <Coins className="w-4 h-4" />
                <span className="font-medium">{formatNumber(member.points)} 积分</span>
              </div>
              <div className="flex items-center gap-1 text-green-600">
                <TrendingUp className="w-4 h-4" />
                <span className="font-medium">累计获得 {formatNumber(member.totalEarned)}</span>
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
          <div className="shrink-0 flex flex-col items-end gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onViewPoints();
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors border border-primary-100"
            >
              <Eye className="w-3.5 h-3.5" />
              查看积分
            </button>
            <div
              className="text-gray-400 cursor-pointer p-1 rounded hover:bg-gray-100 transition-colors"
              onClick={onToggle}
            >
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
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

function ProfileTab({ onViewMemberPoints }: { onViewMemberPoints: (member: Member) => void }) {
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
    const totalEarnedAll = members.reduce((sum, m) => sum + m.totalEarned, 0);
    const levelDistribution = {
      normal: members.filter((m) => m.level === 'normal').length,
      silver: members.filter((m) => m.level === 'silver').length,
      gold: members.filter((m) => m.level === 'gold').length,
      platinum: members.filter((m) => m.level === 'platinum').length,
    };
    return { total, thisMonth, totalPoints, totalEarnedAll, levelDistribution };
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
          placeholder="搜索会员姓名、手机号或会员ID..."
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
          title="总积分余额"
          value={formatNumber(stats.totalPoints)}
          icon={<Coins className="w-5 h-5" />}
          gradientFrom="#fa8c16"
          gradientTo="#ffc069"
        />
        <StatCard
          title="累计获得积分"
          value={formatNumber(stats.totalEarnedAll)}
          icon={<TrendingUp className="w-5 h-5" />}
          gradientFrom="#722ed1"
          gradientTo="#b37feb"
          subtitle={`铂金${stats.levelDistribution.platinum}·金${stats.levelDistribution.gold}·银${stats.levelDistribution.silver}·普${stats.levelDistribution.normal}`}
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
              onViewPoints={() => onViewMemberPoints(member)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SpendModal({
  open,
  onClose,
  member,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  member: Member | null;
  onSubmit: (points: number, description: string) => void;
}) {
  const [points, setPoints] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  useEffect(() => {
    if (open) {
      setPoints('');
      setDescription('');
    }
  }, [open]);

  if (!open || !member) return null;

  const pointsNum = parseInt(points, 10);
  const isValid = !isNaN(pointsNum) && pointsNum > 0 && pointsNum <= member.points;

  const handleSubmit = () => {
    if (isValid) {
      onSubmit(pointsNum, description || '积分兑换消费');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-primary-500 flex items-center justify-center text-white">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-800">积分兑换</h3>
              <p className="text-xs text-gray-500">{member.name} · 当前可用积分 {formatNumber(member.points)}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              兑换积分 <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Coins className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-500" />
              <input
                type="number"
                min={1}
                max={member.points}
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                placeholder="请输入要兑换的积分数量"
                className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            {points && !isNaN(pointsNum) && pointsNum > member.points && (
              <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                积分不足，当前可用 {formatNumber(member.points)} 积分
              </p>
            )}
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-gray-500">快捷选择：</span>
              {[100, 500, 1000].map((val) => (
                <button
                  key={val}
                  onClick={() => {
                    if (val <= member.points) setPoints(String(val));
                  }}
                  disabled={val > member.points}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    val <= member.points
                      ? 'bg-primary-50 text-primary-600 hover:bg-primary-100 border border-primary-100'
                      : 'bg-gray-50 text-gray-300 cursor-not-allowed border border-gray-100'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">兑换说明</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="请输入兑换说明（选填）"
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>取消</Button>
          <Button variant="primary" disabled={!isValid} onClick={handleSubmit} icon={<Gift className="w-4 h-4" />}>
            确认兑换
          </Button>
        </div>
      </div>
    </div>
  );
}

function PointsTimelineItem({ item }: { item: PointsHistoryItem }) {
  const isEarn = item.type === 'earn' || item.type === 'refund';
  const config = actionTypeConfig[item.type] || actionTypeConfig.earn;
  const dotColor = isEarn ? '#10b981' : '#ef4444';
  const bgColor = isEarn ? 'bg-green-50' : 'bg-red-50';
  const iconColor = isEarn ? 'text-green-600' : 'text-red-600';

  return (
    <div className="relative pl-10">
      <div
        className="absolute left-3 top-4 h-3 w-3 rounded-full border-2 border-white shadow-md z-10"
        style={{ backgroundColor: dotColor }}
      />
      <div className="relative pb-5">
        <div className={`rounded-xl p-4 ${bgColor} border border-gray-100 hover:shadow-sm transition-shadow`}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div className={`h-9 w-9 rounded-lg bg-white flex items-center justify-center shrink-0 ${iconColor} shadow-sm`}>
                {config.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-gray-800">{config.label}</span>
                  {item.relatedId && (
                    <Badge variant="default" className="!text-xs !py-0">
                      单号 {item.relatedId}
                    </Badge>
                  )}
                </div>
                <div className="mt-1 text-sm text-gray-600">{item.description}</div>
                <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  {formatDateTime(item.createdAt)}
                </div>
              </div>
            </div>
            <div className={`text-lg font-bold shrink-0 ${isEarn ? 'text-green-600' : 'text-red-600'}`}>
              {isEarn ? '+' : ''}{formatNumber(item.points)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PointsTab({ selectedMemberProp, onGoToProfile }: { selectedMemberProp: Member | null; onGoToProfile: () => void }) {
  const {
    selectedMember,
    memberPointsHistory,
    pointsStats,
    isPointsLoading,
    fetchMemberPoints,
    spendPoints,
  } = useAppStore();

  const [filterType, setFilterType] = useState<PointsFilterType>('all');
  const [spendModalOpen, setSpendModalOpen] = useState(false);

  const activeMember = selectedMemberProp || selectedMember;

  useEffect(() => {
    if (activeMember) {
      fetchMemberPoints(activeMember.id, filterType);
    }
  }, [activeMember?.id, filterType, fetchMemberPoints]);

  const handleFilterChange = (type: PointsFilterType) => {
    setFilterType(type);
  };

  const handleSpendSubmit = (points: number, description: string) => {
    if (activeMember) {
      spendPoints(activeMember.id, points, description);
    }
  };

  const level = activeMember ? levelConfig[activeMember.level] : null;

  const filters: { key: PointsFilterType; label: string; icon: React.ReactNode }[] = [
    { key: 'all', label: '全部', icon: <History className="w-4 h-4" /> },
    { key: 'earn', label: '获得', icon: <TrendingUp className="w-4 h-4" /> },
    { key: 'spend', label: '消耗', icon: <TrendingDown className="w-4 h-4" /> },
  ];

  if (!activeMember) {
    return (
      <Card>
        <Card.Header>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="w-5 h-5 text-primary-500" />
              <h3 className="text-base font-semibold text-gray-800">积分明细</h3>
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          <div className="text-center py-20">
            <div className="h-20 w-20 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-5">
              <Users className="w-10 h-10 text-primary-400" />
            </div>
            <div className="text-gray-700 font-semibold text-lg">请先选择会员</div>
            <div className="text-gray-400 text-sm mt-2 mb-5">请先在「会员档案」中点击查看某位会员的积分明细</div>
            <Button variant="primary" icon={<Users className="w-4 h-4" />} onClick={onGoToProfile}>
              前往会员档案
            </Button>
          </div>
        </Card.Body>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <Card.Body className="!p-0">
          <div
            className="relative p-6 text-white overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${level?.color || '#1677ff'} 0%, ${level?.color || '#69b1ff'}cc 100%)` }}
          >
            <div className="absolute top-0 right-0 w-60 h-60 bg-white/10 rounded-full -translate-y-1/3 translate-x-1/3" />
            <div className="absolute bottom-0 left-10 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
            <div className="relative flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white text-2xl font-bold shadow-lg border-2 border-white/30">
                  {activeMember.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl font-bold">{activeMember.name}</h2>
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/25 backdrop-blur-sm">
                      {level?.label}
                    </span>
                  </div>
                  <div className="mt-1.5 text-white/80 text-sm flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {activeMember.phone}
                    <span className="mx-2 text-white/40">·</span>
                    <Calendar className="w-3.5 h-3.5" />
                    加入 {formatDate(activeMember.joinDate)}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white/70 text-sm font-medium">当前积分余额</div>
                <div className="mt-1 text-4xl lg:text-5xl font-black tracking-tight">
                  {formatNumber(pointsStats?.currentPoints ?? activeMember.points)}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Gift className="w-4 h-4" />}
                  className="mt-3 !bg-white/20 !text-white !border-white/40 hover:!bg-white/30 backdrop-blur-sm"
                  onClick={() => setSpendModalOpen(true)}
                >
                  积分兑换
                </Button>
              </div>
            </div>
          </div>
        </Card.Body>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className="relative rounded-xl p-5 text-white overflow-hidden shadow-md"
          style={{ background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' }}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="text-white/80 text-sm font-medium">累计获得</span>
              <div className="h-9 w-9 bg-white/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold">+{formatNumber(pointsStats?.totalEarned ?? 0)}</div>
            <div className="mt-1 text-white/70 text-xs">所有获得的积分总计</div>
          </div>
        </div>

        <div
          className="relative rounded-xl p-5 text-white overflow-hidden shadow-md"
          style={{ background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)' }}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="text-white/80 text-sm font-medium">累计消耗</span>
              <div className="h-9 w-9 bg-white/20 rounded-lg flex items-center justify-center">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold">-{formatNumber(pointsStats?.totalSpent ?? 0)}</div>
            <div className="mt-1 text-white/70 text-xs">已消费和过期的积分</div>
          </div>
        </div>

        <div
          className="relative rounded-xl p-5 text-white overflow-hidden shadow-md"
          style={{ background: 'linear-gradient(135deg, #1677ff 0%, #69b1ff 100%)' }}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="text-white/80 text-sm font-medium">当前可用</span>
              <div className="h-9 w-9 bg-white/20 rounded-lg flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold">{formatNumber(pointsStats?.currentPoints ?? activeMember.points)}</div>
            <div className="mt-1 text-white/70 text-xs">可用于兑换的积分余额</div>
          </div>
        </div>
      </div>

      <Card>
        <Card.Header>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary-500" />
              <h3 className="text-base font-semibold text-gray-800">积分明细记录</h3>
              <Badge variant="info" className="!text-xs !py-0">{memberPointsHistory.length} 条</Badge>
            </div>
            <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-xl">
              {filters.map((f) => (
                <button
                  key={f.key}
                  onClick={() => handleFilterChange(f.key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    filterType === f.key
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {f.icon}
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </Card.Header>
        <Card.Body>
          {isPointsLoading ? (
            <div className="space-y-3 py-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="pl-10">
                  <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
                </div>
              ))}
            </div>
          ) : memberPointsHistory.length === 0 ? (
            <div className="text-center py-16">
              <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-gray-300" />
              </div>
              <div className="text-gray-500 font-medium">暂无积分{filterType === 'all' ? '' : filterType === 'earn' ? '获得' : '消耗'}记录</div>
              <div className="text-gray-400 text-sm mt-1">
                {filterType === 'all' ? '会员首次消费后将产生积分记录' : '可以切换筛选类型查看其他记录'}
              </div>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-green-200 via-primary-200 to-red-200" />
              {memberPointsHistory.map((item, index) => (
                <div key={item.id} style={{ position: 'relative' }}>
                  {index < memberPointsHistory.length - 1 && (
                    <div
                      className={`absolute left-[17px] top-[44px] bottom-0 w-0.5 ${
                        item.type === 'earn' || item.type === 'refund' ? 'bg-green-100' : 'bg-red-100'
                      }`}
                    />
                  )}
                  <PointsTimelineItem item={item} />
                </div>
              ))}
            </div>
          )}
        </Card.Body>
      </Card>

      <SpendModal
        open={spendModalOpen}
        onClose={() => setSpendModalOpen(false)}
        member={activeMember}
        onSubmit={handleSpendSubmit}
      />
    </div>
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
        <div className="flex items-center gap-3 flex-wrap">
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
  const { setSelectedMember, selectedMember } = useAppStore();

  const handleViewMemberPoints = (member: Member) => {
    setSelectedMember(member);
    setActiveTab('points');
  };

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'profile', label: '会员档案', icon: <Users className="w-4 h-4" /> },
    { key: 'points', label: '积分明细', icon: <Coins className="w-4 h-4" /> },
    { key: 'repurchase', label: '复购提醒', icon: <Bell className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl shadow-card overflow-hidden">
        <div className="border-b border-gray-100">
          <nav className="flex -mb-px overflow-x-auto">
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
                {tab.key === 'points' && selectedMember && (
                  <Badge variant="info" className="!py-0 !text-xs">
                    {selectedMember.name}
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-5">
          {activeTab === 'profile' && <ProfileTab onViewMemberPoints={handleViewMemberPoints} />}
          {activeTab === 'points' && (
            <PointsTab
              selectedMemberProp={selectedMember}
              onGoToProfile={() => setActiveTab('profile')}
            />
          )}
          {activeTab === 'repurchase' && <RepurchaseTab />}
        </div>
      </div>
    </div>
  );
}
