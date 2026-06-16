import express from 'express';
import { mockMembers } from '../src/mock/data.js';
import type { Member } from '../../shared/types.js';

const router = express.Router();

router.get('/', (req, res) => {
  const keyword = req.query.keyword as string;

  let members = JSON.parse(JSON.stringify(mockMembers)) as Member[];

  if (keyword) {
    const kw = keyword.toLowerCase();
    members = members.filter(m =>
      m.name.toLowerCase().includes(kw) ||
      m.phone.includes(kw)
    );
  }

  res.json({ success: true, data: members });
});

router.get('/:id/reminders', (req, res) => {
  const { id } = req.params;
  const member = mockMembers.find(m => m.id === id);

  if (!member) {
    return res.status(404).json({ success: false, error: '会员不存在' });
  }

  const reminders = member.medicationHistory.map(med => {
    const purchaseDate = new Date(med.purchaseDate);
    const reminderDate = new Date(purchaseDate);
    reminderDate.setDate(reminderDate.getDate() + 25);
    return {
      id: 'R' + med.drugId,
      drugId: med.drugId,
      drugName: med.drugName,
      lastPurchaseDate: med.purchaseDate,
      reminderDate: reminderDate.toISOString().split('T')[0],
      isOverdue: reminderDate < new Date(),
    };
  });

  res.json({ success: true, data: reminders });
});

export default router;
