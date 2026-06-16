import { useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  DollarSign,
  Clock,
  RefreshCw,
  Users,
  TrendingUp,
  TrendingDown,
  Download,
  MapPin,
  Calendar,
  ChevronDown,
} from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { formatCurrency, formatNumber, formatPercent, formatDateTime } from '@/utils/format';
import { exportDashboardReport } from '@/utils/export';

function MetricCardSkeleton() {
  return (
    <div className="rounded-xl p-6 bg-gray-100 animate-pulse h-40">
      <div className="flex justify-between items-start">
        <div className="h-5 w-24 bg-gray-200 rounded" />
        <div className="h-10 w-10 bg-gray-200 rounded-lg" />
      </div>
      <div className="mt-4 h-10 w-32 bg-gray-200 rounded" />
      <div className="mt-3 h-4 w-20 bg-gray-200 rounded" />
    </div>
  );
}

function ChartCardSkeleton() {
  return (
    <Card className="h-80">
      <Card.Header>
        <div className="h-5 w-32 bg-gray-200 rounded animate-pulse" />
      </Card.Header>
      <Card.Body>
        <div className="h-60 bg-gray-100 rounded-lg animate-pulse" />
      </Card.Body>
    </Card>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  trend: number;
  trendLabel: string;
  gradientFrom: string;
  gradientTo: string;
  icon: React.ReactNode;
}

function MetricCard({ title, value, trend, trendLabel, gradientFrom, gradientTo, icon }: MetricCardProps) {
  const isPositive = trend >= 0;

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
          <div className="flex items-center gap-2">
            <span className="text-white/80 text-sm font-medium">{title}</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/60 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
            </span>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight">{value}</div>
        </div>
        <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
          {icon}
        </div>
      </div>

      <div className="relative mt-4 flex items-center gap-2">
        <Badge
          variant={isPositive ? 'success' : 'danger'}
          className="bg-white/20 text-white border-0"
        >
          {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
          {formatPercent(trend)}
        </Badge>
        <span className="text-white/70 text-xs">{trendLabel}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const {
    dashboardMetrics,
    isDashboardLoading,
    lastUpdated,
    selectedRegion,
    selectedDateRange,
    regions,
    setSelectedRegion,
    setSelectedDateRange,
    fetchRegions,
    fetchDashboardMetrics,
  } = useAppStore();

  useEffect(() => {
    fetchRegions();
    fetchDashboardMetrics();
  }, [fetchRegions, fetchDashboardMetrics]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboardMetrics();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchDashboardMetrics]);

  const handleExport = () => {
    if (dashboardMetrics) {
      exportDashboardReport(dashboardMetrics as unknown as Record<string, unknown>);
    }
  };

  const salesTrendOption = useMemo(() => {
    if (!dashboardMetrics) return {};
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#1f2937' },
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number }[];
          return `${p[0].name}<br/>销售额：${formatCurrency(p[0].value)}`;
        },
      },
      grid: { left: 50, right: 20, top: 30, bottom: 30 },
      xAxis: {
        type: 'category',
        data: dashboardMetrics.salesTrend.map((d) => d.date),
        axisLine: { lineStyle: { color: '#e5e7eb' } },
        axisLabel: { color: '#6b7280' },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#f3f4f6' } },
        axisLabel: {
          color: '#6b7280',
          formatter: (v: number) => '¥' + (v / 10000).toFixed(0) + '万',
        },
      },
      series: [
        {
          type: 'line',
          data: dashboardMetrics.salesTrend.map((d) => d.amount),
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          lineStyle: { color: '#1677ff', width: 3 },
          itemStyle: { color: '#1677ff', borderWidth: 2, borderColor: '#fff' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(22,119,255,0.3)' },
                { offset: 1, color: 'rgba(22,119,255,0.02)' },
              ],
            },
          },
        },
      ],
    };
  }, [dashboardMetrics]);

  const storeRankingOption = useMemo(() => {
    if (!dashboardMetrics) return {};
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#1f2937' },
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number }[];
          return `${p[0].name}<br/>销售额：${formatCurrency(p[0].value)}`;
        },
      },
      grid: { left: 90, right: 30, top: 20, bottom: 30 },
      xAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#f3f4f6' } },
        axisLabel: {
          color: '#6b7280',
          formatter: (v: number) => (v / 10000).toFixed(0) + '万',
        },
      },
      yAxis: {
        type: 'category',
        data: dashboardMetrics.storeRanking.map((d) => d.storeName).reverse(),
        axisLine: { lineStyle: { color: '#e5e7eb' } },
        axisLabel: { color: '#6b7280' },
      },
      series: [
        {
          type: 'bar',
          data: dashboardMetrics.storeRanking.map((d) => d.sales).reverse(),
          barWidth: 20,
          itemStyle: {
            borderRadius: [0, 4, 4, 0],
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 1,
              y2: 0,
              colorStops: [
                { offset: 0, color: '#91caff' },
                { offset: 1, color: '#1677ff' },
              ],
            },
          },
        },
      ],
    };
  }, [dashboardMetrics]);

  const prescriptionStatusOption = useMemo(() => {
    if (!dashboardMetrics) return {};
    const colorMap: Record<string, string> = {
      pending: '#fa8c16',
      reviewing: '#1677ff',
      approved: '#52c41a',
      rejected: '#ff4d4f',
      transferred: '#722ed1',
    };
    return {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#1f2937' },
        formatter: '{b}: {c} ({d}%)',
      },
      legend: {
        orient: 'vertical',
        right: 20,
        top: 'center',
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { color: '#6b7280' },
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: {
            label: { show: true, fontSize: 14, fontWeight: 'bold' },
          },
          data: dashboardMetrics.prescriptionStatus.map((d) => ({
            value: d.count,
            name: d.label,
            itemStyle: { color: colorMap[d.status] || '#1677ff' },
          })),
        },
      ],
    };
  }, [dashboardMetrics]);

  const inventoryOption = useMemo(() => {
    if (!dashboardMetrics) return {};
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        textStyle: { color: '#1f2937' },
        axisPointer: { type: 'shadow' },
      },
      legend: {
        right: 20,
        top: 0,
        itemWidth: 12,
        itemHeight: 12,
        textStyle: { color: '#6b7280' },
      },
      grid: { left: 50, right: 30, top: 40, bottom: 30 },
      xAxis: {
        type: 'category',
        data: dashboardMetrics.inventoryDistribution.map((d) => d.storeName),
        axisLine: { lineStyle: { color: '#e5e7eb' } },
        axisLabel: { color: '#6b7280', interval: 0, rotate: 0 },
      },
      yAxis: {
        type: 'value',
        axisLine: { show: false },
        splitLine: { lineStyle: { color: '#f3f4f6' } },
        axisLabel: { color: '#6b7280' },
      },
      series: [
        {
          name: '正常',
          type: 'bar',
          stack: 'total',
          barWidth: 32,
          itemStyle: { color: '#52c41a', borderRadius: [0, 0, 0, 0] },
          data: dashboardMetrics.inventoryDistribution.map((d) => d.normal),
        },
        {
          name: '预警',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#fa8c16' },
          data: dashboardMetrics.inventoryDistribution.map((d) => d.warning),
        },
        {
          name: '危险',
          type: 'bar',
          stack: 'total',
          itemStyle: { color: '#ff4d4f', borderRadius: [4, 4, 0, 0] },
          data: dashboardMetrics.inventoryDistribution.map((d) => d.critical),
        },
      ],
    };
  }, [dashboardMetrics]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={selectedRegion || ''}
                onChange={(e) => setSelectedRegion(e.target.value || null)}
                className="pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent appearance-none cursor-pointer"
              >
                <option value="">全部区域</option>
                {regions.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={selectedDateRange?.start || ''}
                onChange={(e) =>
                  setSelectedDateRange({
                    start: e.target.value,
                    end: selectedDateRange?.end || e.target.value,
                  })
                }
                className="pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <span className="text-gray-400">—</span>
            <input
              type="date"
              value={selectedDateRange?.end || ''}
              onChange={(e) =>
                setSelectedDateRange({
                  start: selectedDateRange?.start || e.target.value,
                  end: e.target.value,
                })
              }
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-3">
            {lastUpdated && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '3s' }} />
                <span>更新于 {formatDateTime(lastUpdated)}</span>
              </div>
            )}
            <Button variant="primary" icon={<Download className="w-4 h-4" />} onClick={handleExport}>
              导出报告
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {isDashboardLoading ? (
          <>
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
          </>
        ) : (
          dashboardMetrics && (
            <>
              <MetricCard
                title="今日销售额"
                value={formatCurrency(dashboardMetrics.todaySales)}
                trend={dashboardMetrics.salesGrowth}
                trendLabel="较昨日环比"
                gradientFrom="#1677ff"
                gradientTo="#69b1ff"
                icon={<DollarSign className="w-6 h-6" />}
              />
              <MetricCard
                title="平均审方时长"
                value={formatNumber(dashboardMetrics.avgPrescriptionTime) + ' 分钟'}
                trend={dashboardMetrics.prescriptionTimeTrend}
                trendLabel="较昨日环比"
                gradientFrom="#722ed1"
                gradientTo="#b37feb"
                icon={<Clock className="w-6 h-6" />}
              />
              <MetricCard
                title="库存周转率"
                value={formatNumber(dashboardMetrics.inventoryTurnover, 2) + ' 次'}
                trend={dashboardMetrics.turnoverTrend}
                trendLabel="较上周环比"
                gradientFrom="#13c2c2"
                gradientTo="#5cdbd3"
                icon={<RefreshCw className="w-6 h-6" />}
              />
              <MetricCard
                title="活跃会员数"
                value={formatNumber(dashboardMetrics.activeMembers) + ' 人'}
                trend={dashboardMetrics.memberGrowth}
                trendLabel="较昨日环比"
                gradientFrom="#52c41a"
                gradientTo="#95de64"
                icon={<Users className="w-6 h-6" />}
              />
            </>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {isDashboardLoading ? (
          <>
            <ChartCardSkeleton />
            <ChartCardSkeleton />
            <ChartCardSkeleton />
            <ChartCardSkeleton />
          </>
        ) : (
          <>
            <Card>
              <Card.Header>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-800">销售趋势</h3>
                  <Badge variant="info">近7天</Badge>
                </div>
              </Card.Header>
              <Card.Body>
                <ReactECharts option={salesTrendOption} style={{ height: 280 }} />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-800">门店销售额排名</h3>
                  <Badge variant="info">TOP</Badge>
                </div>
              </Card.Header>
              <Card.Body>
                <ReactECharts option={storeRankingOption} style={{ height: 280 }} />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-800">处方状态分布</h3>
                  <Badge variant="info">今日</Badge>
                </div>
              </Card.Header>
              <Card.Body>
                <ReactECharts option={prescriptionStatusOption} style={{ height: 280 }} />
              </Card.Body>
            </Card>

            <Card>
              <Card.Header>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-gray-800">各门店库存预警</h3>
                  <Badge variant="info">实时</Badge>
                </div>
              </Card.Header>
              <Card.Body>
                <ReactECharts option={inventoryOption} style={{ height: 280 }} />
              </Card.Body>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
