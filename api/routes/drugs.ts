import express from 'express';
import { mockDrugs, mockStores } from '../src/mock/data.js';
import type { Drug } from '../../shared/types.js';

const router = express.Router();

router.get('/', (req, res) => {
  const storeId = req.query.storeId as string;
  const keyword = req.query.keyword as string;
  const expiryWarning = req.query.expiryWarning as string;

  let drugs = JSON.parse(JSON.stringify(mockDrugs)) as Drug[];

  drugs = drugs.map(drug => {
    const store = mockStores.find(s => s.id === drug.storeId);
    return { ...drug, storeName: store?.name || '' };
  });

  if (storeId) {
    drugs = drugs.filter(d => d.storeId === storeId);
  }

  if (keyword) {
    const kw = keyword.toLowerCase();
    drugs = drugs.filter(d =>
      d.name.toLowerCase().includes(kw) ||
      d.manufacturer.toLowerCase().includes(kw) ||
      d.batchNo.toLowerCase().includes(kw)
    );
  }

  if (expiryWarning) {
    const now = new Date();
    drugs = drugs.filter(d => {
      const expiry = new Date(d.expiryDate);
      const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      if (expiryWarning === '90') return diffDays <= 90;
      if (expiryWarning === '60') return diffDays <= 60;
      if (expiryWarning === '30') return diffDays <= 30;
      return true;
    });
  }

  drugs.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  res.json({ success: true, data: drugs });
});

router.post('/warehouse', (req, res) => {
  const newDrug: Drug = {
    id: 'D' + String(Date.now()).slice(-6),
    ...req.body,
  };
  mockDrugs.push(newDrug);

  res.json({
    success: true,
    data: { ...newDrug, storeName: mockStores.find(s => s.id === newDrug.storeId)?.name },
    message: '药品入库成功',
  });
});

export default router;
