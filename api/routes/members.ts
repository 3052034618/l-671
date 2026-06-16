import express from 'express';
import { mockMembers } from '../src/mock/data.js';
import type { Member, PointsActionType, PointsHistoryItem } from '../../shared/types.js';

const router = express.Router();

router.get('/', (req, res) => {
  const keyword = req.query.keyword as string;
  const level = req.query.level as string;
  const minPoints = req.query.minPoints as string;

  let members = JSON.parse(JSON.stringify(mockMembers)) as Member[];

  if (keyword) {
    const kw = keyword.toLowerCase();
    members = members.filter(m =>
      m.name.toLowerCase().includes(kw) ||
      m.phone.includes(kw) ||
      m.id.toLowerCase().includes(kw)
    );
  }

  if (level) {
    members = members.filter(m => m.level === level);
  }

  if (minPoints) {
    const min = parseInt(minPoints, 10);
    if (!isNaN(min)) {
      members = members.filter(m => m.points >= min);
    }
  }

  res.json({ success: true, data: members });
});

router.get('/:id/points', (req, res) => {
  const { id } = req.params;
  const type = (req.query.type as string) || 'all';

  const member = mockMembers.find(m => m.id === id);

  if (!member) {
    return res.status(404).json({ success: false, error: '会员不存在' });
  }

  const validTypes: PointsActionType[] = ['earn', 'spend', 'refund', 'expire'];

  let filteredHistory = [...member.pointsHistory];

  if (type === 'earn') {
    filteredHistory = filteredHistory.filter(h => h.type === 'earn' || h.type === 'refund');
  } else if (type === 'spend') {
    filteredHistory = filteredHistory.filter(h => h.type === 'spend' || h.type === 'expire');
  }

  filteredHistory.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let totalEarned = 0;
  let totalSpent = 0;

  member.pointsHistory.forEach(h => {
    if (h.type === 'earn' || h.type === 'refund') {
      totalEarned += Math.abs(h.points);
    } else if (h.type === 'spend' || h.type === 'expire') {
      totalSpent += Math.abs(h.points);
    }
  });

  const memberInfo = {
    id: member.id,
    name: member.name,
    phone: member.phone,
    points: member.points,
    level: member.level,
    totalEarned: member.totalEarned,
    joinDate: member.joinDate,
    allergyHistory: member.allergyHistory,
    medicationHistory: member.medicationHistory,
  };

  res.json({
    success: true,
    data: {
      memberInfo,
      pointsHistory: filteredHistory,
      stats: {
        totalEarned,
        totalSpent,
        currentPoints: member.points,
      },
    },
  });
});

router.post('/:id/spend', (req, res) => {
  const { id } = req.params;
  const { points, description } = req.body as { points: number; description: string };

  const member = mockMembers.find(m => m.id === id);

  if (!member) {
    return res.status(404).json({ success: false, error: '会员不存在' });
  }

  if (!points || points <= 0) {
    return res.status(400).json({ success: false, error: '积分数量必须大于0' });
  }

  if (member.points < points) {
    return res.status(400).json({ success: false, error: '积分不足，当前可用积分：' + member.points });
  }

  member.points -= points;

  const newHistory: PointsHistoryItem = {
    id: `PH${member.id}-${Date.now()}`,
    memberId: member.id,
    type: 'spend',
    points: -points,
    description: description || '积分兑换消费',
    createdAt: new Date().toISOString(),
  };

  member.pointsHistory.unshift(newHistory);

  let totalEarned = 0;
  let totalSpent = 0;

  member.pointsHistory.forEach(h => {
    if (h.type === 'earn' || h.type === 'refund') {
      totalEarned += Math.abs(h.points);
    } else if (h.type === 'spend' || h.type === 'expire') {
      totalSpent += Math.abs(h.points);
    }
  });

  const memberInfo = {
    id: member.id,
    name: member.name,
    phone: member.phone,
    points: member.points,
    level: member.level,
    totalEarned: member.totalEarned,
    joinDate: member.joinDate,
    allergyHistory: member.allergyHistory,
    medicationHistory: member.medicationHistory,
  };

  res.json({
    success: true,
    data: {
      memberInfo,
      pointsHistory: member.pointsHistory.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      stats: {
        totalEarned,
        totalSpent,
        currentPoints: member.points,
      },
    },
  });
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
