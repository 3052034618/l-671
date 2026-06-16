import express from 'express';
import { mockDashboardMetrics } from '../src/mock/data.js';

const router = express.Router();

router.get('/metrics', (req, res) => {
  const region = req.query.region as string;
  const dateRange = req.query.dateRange as string;

  const metrics = JSON.parse(JSON.stringify(mockDashboardMetrics));

  if (region) {
    metrics.storeRanking = metrics.storeRanking.filter(() => Math.random() > 0.3);
    metrics.inventoryDistribution = metrics.inventoryDistribution.filter(() => Math.random() > 0.3);
    metrics.todaySales = Math.round(metrics.todaySales * (0.6 + Math.random() * 0.4));
  }

  if (dateRange) {
    metrics.todaySales = Math.round(metrics.todaySales * (0.8 + Math.random() * 0.4));
  }

  metrics.todaySales = Math.round((metrics.todaySales + (Math.random() - 0.5) * 2000) * 100) / 100;
  metrics.activeMembers = Math.round(metrics.activeMembers + (Math.random() - 0.5) * 10);

  res.json({
    success: true,
    data: {
      ...metrics,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
