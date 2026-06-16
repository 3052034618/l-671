export function exportToCSV(data: Record<string, unknown>[], filename: string): void {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(h => {
        const val = row[h];
        const str = val === null || val === undefined ? '' : String(val);
        return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
      }).join(',')
    )
  ].join('\n');

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function exportDashboardReport(metrics: Record<string, unknown>): void {
  const reportData = [
    { '指标': '今日销售额', '数值': metrics.todaySales },
    { '指标': '销售额同比', '数值': metrics.salesGrowth + '%' },
    { '指标': '平均审方时长(分钟)', '数值': metrics.avgPrescriptionTime },
    { '指标': '库存周转率', '数值': metrics.inventoryTurnover },
    { '指标': '活跃会员数', '数值': metrics.activeMembers },
    { '指标': '会员增长率', '数值': metrics.memberGrowth + '%' },
  ];
  exportToCSV(reportData, '月度运营分析报告');
}
