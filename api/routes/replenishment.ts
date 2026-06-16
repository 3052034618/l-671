import express from 'express';
import { mockReplenishmentOrders, mockStores } from '../src/mock/data.js';
import type { ReplenishmentOrder } from '../../shared/types.js';

const router = express.Router();

router.get('/', (req, res) => {
  const status = req.query.status as string;
  const storeId = req.query.storeId as string;

  let orders = JSON.parse(JSON.stringify(mockReplenishmentOrders)) as ReplenishmentOrder[];

  orders = orders.map(order => {
    const store = mockStores.find(s => s.id === order.storeId);
    return { ...order, storeName: store?.name || '' };
  });

  if (status) {
    orders = orders.filter(o => o.status === status);
  }

  if (storeId) {
    orders = orders.filter(o => o.storeId === storeId);
  }

  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ success: true, data: orders });
});

router.put('/:id/approve', (req, res) => {
  const { id } = req.params;
  const { approved, note, items } = req.body;

  const order = mockReplenishmentOrders.find(o => o.id === id);
  if (!order) {
    return res.status(404).json({ success: false, error: '补货单不存在' });
  }

  order.status = approved ? 'approved' : 'rejected';
  order.approvedAt = new Date().toISOString();
  order.approverNote = note || null;

  if (items && approved) {
    order.items = order.items.map((item, idx) => ({
      ...item,
      approvedQty: items[idx]?.approvedQty ?? item.requestedQty,
    }));
  }

  res.json({
    success: true,
    data: order,
    message: approved ? '补货单已批准' : '补货单已驳回',
  });
});

export default router;
