export function formatCurrency(value: number): string {
  return '¥' + value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function formatPercent(value: number, withSign = true): string {
  const sign = withSign && value > 0 ? '+' : '';
  return sign + value.toFixed(1) + '%';
}

export function daysUntil(dateStr: string): number {
  const target = new Date(dateStr);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getExpiryLevel(dateStr: string): 'normal' | 'warning-90' | 'warning-60' | 'warning-30' | 'critical' {
  const days = daysUntil(dateStr);
  if (days <= 0) return 'critical';
  if (days <= 30) return 'warning-30';
  if (days <= 60) return 'warning-60';
  if (days <= 90) return 'warning-90';
  return 'normal';
}

export function getExpiryLabel(level: string): { label: string; color: string } {
  switch (level) {
    case 'critical': return { label: '已过期', color: 'bg-critical text-white' };
    case 'warning-30': return { label: '30天内', color: 'bg-danger text-white' };
    case 'warning-60': return { label: '60天内', color: 'bg-warning text-white' };
    case 'warning-90': return { label: '90天内', color: 'bg-orange-400 text-white' };
    default: return { label: '正常', color: 'bg-success text-white' };
  }
}

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('zh-CN');
}

export function relativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return diffMins + '分钟前';
  if (diffHours < 24) return diffHours + '小时前';
  return diffDays + '天前';
}
