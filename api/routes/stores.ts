import express from 'express';
import { mockStores, mockPharmacists } from '../src/mock/data.js';

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({ success: true, data: mockStores });
});

router.get('/regions', (_req, res) => {
  const regions = [...new Set(mockStores.map(s => s.region))];
  res.json({ success: true, data: regions });
});

router.get('/pharmacists', (_req, res) => {
  res.json({ success: true, data: mockPharmacists });
});

export default router;
