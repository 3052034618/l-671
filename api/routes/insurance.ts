import express from 'express';
import { mockInsuranceSettlements, mockStores } from '../src/mock/data.js';
import type { InsuranceSettlement } from '../../shared/types.js';

const router = express.Router();

router.get('/settlements', (req, res) => {
  const storeId = req.query.storeId as string;
  const status = req.query.status as string;

  let settlements = JSON.parse(JSON.stringify(mockInsuranceSettlements)) as InsuranceSettlement[];

  settlements = settlements.map(s => {
    const store = mockStores.find(st => st.id === s.storeId);
    return { ...s, storeName: store?.name || '' };
  });

  if (storeId) {
    settlements = settlements.filter(s => s.storeId === storeId);
  }

  if (status) {
    settlements = settlements.filter(s => s.status === status);
  }

  res.json({ success: true, data: settlements });
});

router.get('/workorders', (req, res) => {
  const workOrders = mockInsuranceSettlements
    .filter(s => s.status === 'mismatched')
    .map(s => {
      const store = mockStores.find(st => st.id === s.storeId);
      return {
        id: s.workOrderId,
        settlementId: s.id,
        storeId: s.storeId,
        storeName: store?.name || '',
        settlementDate: s.settlementDate,
        difference: s.difference,
        status: s.status,
        assignee: '财务专员-小王',
        createdAt: new Date().toISOString(),
      };
    })
    .filter(wo => wo.id);

  res.json({ success: true, data: workOrders });
});

export default router;
