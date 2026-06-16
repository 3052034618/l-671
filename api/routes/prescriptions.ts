import express from 'express';
import { mockPrescriptions, mockPharmacists, mockStores } from '../src/mock/data.js';
import type { Prescription } from '../../shared/types.js';

const router = express.Router();

router.get('/', (req, res) => {
  const status = req.query.status as string;
  const storeId = req.query.storeId as string;

  let prescriptions = JSON.parse(JSON.stringify(mockPrescriptions)) as Prescription[];

  prescriptions = prescriptions.map(p => {
    const store = mockStores.find(s => s.id === p.storeId);
    const pharmacist = mockPharmacists.find(ph => ph.id === p.assignedPharmacistId);
    return { ...p, storeName: store?.name || '', assignedPharmacistName: pharmacist?.name || '' };
  });

  if (status) {
    prescriptions = prescriptions.filter(p => p.status === status);
  }

  if (storeId) {
    prescriptions = prescriptions.filter(p => p.storeId === storeId);
  }

  res.json({ success: true, data: prescriptions });
});

router.put('/:id/assign', (req, res) => {
  const { id } = req.params;
  const { pharmacistId } = req.body;

  const prescription = mockPrescriptions.find(p => p.id === id);
  if (!prescription) {
    return res.status(404).json({ success: false, error: '处方不存在' });
  }

  prescription.assignedPharmacistId = pharmacistId;
  prescription.status = 'reviewing';

  const pharmacist = mockPharmacists.find(ph => ph.id === pharmacistId);
  if (pharmacist) {
    pharmacist.currentLoad++;
  }

  res.json({
    success: true,
    data: { ...prescription, assignedPharmacistName: pharmacist?.name },
    message: '已分配处方给药师',
  });
});

router.put('/:id/review', (req, res) => {
  const { id } = req.params;
  const { result, note } = req.body;

  const prescription = mockPrescriptions.find(p => p.id === id);
  if (!prescription) {
    return res.status(404).json({ success: false, error: '处方不存在' });
  }

  prescription.status = result;
  prescription.reviewedAt = new Date().toISOString();
  prescription.reviewNote = note || null;

  if (prescription.assignedPharmacistId) {
    const pharmacist = mockPharmacists.find(ph => ph.id === prescription.assignedPharmacistId);
    if (pharmacist && pharmacist.currentLoad > 0) {
      pharmacist.currentLoad--;
    }
  }

  res.json({
    success: true,
    data: prescription,
    message: result === 'approved' ? '处方审核通过，库存已锁定' : '处方已驳回',
  });
});

router.post('/:id/transfer', (req, res) => {
  const { id } = req.params;

  const prescription = mockPrescriptions.find(p => p.id === id);
  if (!prescription) {
    return res.status(404).json({ success: false, error: '处方不存在' });
  }

  const availablePharmacist = mockPharmacists
    .filter(ph => ph.isOnline && ph.currentLoad < ph.maxLoad && ph.id !== prescription.assignedPharmacistId)
    .sort((a, b) => a.currentLoad - b.currentLoad)[0];

  if (!availablePharmacist) {
    return res.status(400).json({ success: false, error: '暂无空闲药师可转派' });
  }

  if (prescription.assignedPharmacistId) {
    const oldPharmacist = mockPharmacists.find(ph => ph.id === prescription.assignedPharmacistId);
    if (oldPharmacist && oldPharmacist.currentLoad > 0) {
      oldPharmacist.currentLoad--;
    }
  }

  prescription.assignedPharmacistId = availablePharmacist.id;
  prescription.status = 'transferred';
  availablePharmacist.currentLoad++;

  setTimeout(() => {
    prescription.status = 'reviewing';
  }, 100);

  res.json({
    success: true,
    data: { ...prescription, assignedPharmacistName: availablePharmacist.name },
    message: `已转派给 ${availablePharmacist.name}`,
  });
});

export default router;
