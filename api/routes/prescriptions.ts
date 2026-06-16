import express from 'express';
import {
  mockPrescriptions,
  mockPharmacists,
  mockStores,
  mockDrugs,
  mockMembers,
  findLeastBusyOnlinePharmacist,
} from '../src/mock/data.js';
import type { Prescription, TransferRecord, PointsHistoryItem } from '../../shared/types.js';

const router = express.Router();
const TIMEOUT_MINUTES = 5;

function generateId(prefix: string): string {
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

function enrichPrescription(p: Prescription): Prescription {
  const store = mockStores.find(s => s.id === p.storeId);
  const pharmacist = mockPharmacists.find(ph => ph.id === p.assignedPharmacistId);
  const transferHistory = p.transferHistory.map(tr => ({
    ...tr,
    fromPharmacistName: tr.fromPharmacistId
      ? mockPharmacists.find(ph => ph.id === tr.fromPharmacistId)?.name || ''
      : '',
    toPharmacistName: mockPharmacists.find(ph => ph.id === tr.toPharmacistId)?.name || '',
  }));
  return {
    ...p,
    storeName: store?.name || '',
    assignedPharmacistName: pharmacist?.name || '',
    transferHistory,
  };
}

function autoAssignPending() {
  mockPrescriptions.forEach(prescription => {
    if (prescription.status === 'pending' && !prescription.assignedPharmacistId) {
      const pharmacist = findLeastBusyOnlinePharmacist();
      if (pharmacist) {
        prescription.assignedPharmacistId = pharmacist.id;
        prescription.assignedPharmacistName = pharmacist.name;
        prescription.status = 'reviewing';
        prescription.autoAssigned = true;
        pharmacist.currentLoad++;
      }
    }
  });
}

function processTimeoutTransfers() {
  const now = new Date().getTime();
  mockPrescriptions.forEach(prescription => {
    if (prescription.status === 'reviewing' && prescription.assignedPharmacistId) {
      const submittedAt = new Date(prescription.submittedAt).getTime();
      const elapsedMinutes = (now - submittedAt) / (1000 * 60);
      if (elapsedMinutes > TIMEOUT_MINUTES) {
        const oldPharmacistId = prescription.assignedPharmacistId;
        const newPharmacist = findLeastBusyOnlinePharmacist(oldPharmacistId);
        if (newPharmacist) {
          const transferRecord: TransferRecord = {
            id: generateId('TR'),
            fromPharmacistId: oldPharmacistId,
            toPharmacistId: newPharmacist.id,
            reason: 'timeout',
            transferredAt: new Date().toISOString(),
          };
          prescription.transferHistory.push(transferRecord);
          prescription.status = 'transferred';

          const oldPharmacist = mockPharmacists.find(ph => ph.id === oldPharmacistId);
          if (oldPharmacist && oldPharmacist.currentLoad > 0) {
            oldPharmacist.currentLoad--;
          }

          prescription.assignedPharmacistId = newPharmacist.id;
          prescription.assignedPharmacistName = newPharmacist.name;
          newPharmacist.currentLoad++;

          setTimeout(() => {
            prescription.status = 'reviewing';
          }, 100);
        }
      }
    }
  });
}

router.get('/', (req, res) => {
  const status = req.query.status as string;
  const storeId = req.query.storeId as string;

  autoAssignPending();
  processTimeoutTransfers();

  let prescriptions = mockPrescriptions.map(p => enrichPrescription(p));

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
    data: enrichPrescription(prescription),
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

  if (result === 'approved') {
    const stockShortages: { drugName: string; requested: number; available: number; shortage: number }[] = [];

    for (const item of prescription.drugs) {
      const drug = mockDrugs.find(d => d.id === item.drugId);
      if (!drug) continue;
      const available = drug.stock - drug.lockedStock;
      if (drug.lockedStock + item.quantity > drug.stock) {
        const shortage = item.quantity - available;
        stockShortages.push({
          drugName: item.drugName,
          requested: item.quantity,
          available,
          shortage,
        });
      }
    }

    if (stockShortages.length > 0) {
      return res.status(400).json({
        success: false,
        error: '库存不足',
        data: {
          success: false,
          stockShortages: stockShortages.map(s => ({
            drugId: '',
            drugName: s.drugName,
            requestedQty: s.requested,
            availableQty: s.available,
            shortage: s.shortage,
          })),
        },
      });
    }

    const lockedDetails: { drugId: string; drugName: string; quantity: number }[] = [];
    for (const item of prescription.drugs) {
      const drug = mockDrugs.find(d => d.id === item.drugId);
      if (drug) {
        drug.lockedStock += item.quantity;
        lockedDetails.push({
          drugId: drug.id,
          drugName: item.drugName,
          quantity: item.quantity,
        });
      }
    }

    prescription.status = 'approved';
    prescription.reviewedAt = new Date().toISOString();
    prescription.reviewNote = note || null;

    if (prescription.assignedPharmacistId) {
      const pharmacist = mockPharmacists.find(ph => ph.id === prescription.assignedPharmacistId);
      if (pharmacist && pharmacist.currentLoad > 0) {
        pharmacist.currentLoad--;
      }
    }

    let pointsInfo: { memberId: string; memberName: string; earnedPoints: number; totalPoints: number } | null = null;
    if (prescription.memberId && prescription.earnedPoints > 0) {
      const member = mockMembers.find(m => m.id === prescription.memberId);
      if (member) {
        member.points += prescription.earnedPoints;
        member.totalEarned += prescription.earnedPoints;
        const historyItem: PointsHistoryItem = {
          id: generateId('PH'),
          memberId: member.id,
          type: 'earn',
          points: prescription.earnedPoints,
          description: '处方购药消费累计',
          relatedId: prescription.id,
          createdAt: new Date().toISOString(),
        };
        member.pointsHistory.unshift(historyItem);
        pointsInfo = {
          memberId: member.id,
          memberName: member.name,
          earnedPoints: prescription.earnedPoints,
          totalPoints: member.points,
        };
      }
    }

    const reviewResult = {
      success: true,
      prescription: enrichPrescription(prescription),
      lockedDetails: lockedDetails.map(ld => ({ drugName: ld.drugName, quantity: ld.quantity })),
      pointsInfo: pointsInfo ? {
        memberName: pointsInfo.memberName,
        earnedPoints: pointsInfo.earnedPoints,
        totalPoints: pointsInfo.totalPoints,
      } : null,
    };

    return res.json({
      success: true,
      data: reviewResult,
      message: '处方审核通过，库存已锁定',
    });
  } else {
    prescription.status = 'rejected';
    prescription.reviewedAt = new Date().toISOString();
    prescription.reviewNote = note || null;

    if (prescription.assignedPharmacistId) {
      const pharmacist = mockPharmacists.find(ph => ph.id === prescription.assignedPharmacistId);
      if (pharmacist && pharmacist.currentLoad > 0) {
        pharmacist.currentLoad--;
      }
    }

    return res.json({
      success: true,
      data: enrichPrescription(prescription),
      message: '处方已驳回',
    });
  }
});

router.post('/:id/transfer', (req, res) => {
  const { id } = req.params;

  const prescription = mockPrescriptions.find(p => p.id === id);
  if (!prescription) {
    return res.status(404).json({ success: false, error: '处方不存在' });
  }

  const oldPharmacistId = prescription.assignedPharmacistId;
  const availablePharmacist = findLeastBusyOnlinePharmacist(oldPharmacistId);

  if (!availablePharmacist) {
    return res.status(400).json({ success: false, error: '暂无空闲药师可转派' });
  }

  const transferRecord: TransferRecord = {
    id: generateId('TR'),
    fromPharmacistId: oldPharmacistId,
    toPharmacistId: availablePharmacist.id,
    reason: 'manual',
    transferredAt: new Date().toISOString(),
  };
  prescription.transferHistory.push(transferRecord);

  if (oldPharmacistId) {
    const oldPharmacist = mockPharmacists.find(ph => ph.id === oldPharmacistId);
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
    data: enrichPrescription(prescription),
    message: `已转派给 ${availablePharmacist.name}`,
  });
});

export default router;
