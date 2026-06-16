import express from 'express';
import { mockInspectionTasks, mockStores } from '../src/mock/data.js';
import type { InspectionTask, InspectionFinding } from '../../shared/types.js';

const router = express.Router();

router.get('/tasks', (req, res) => {
  const status = req.query.status as string;

  let tasks = JSON.parse(JSON.stringify(mockInspectionTasks)) as InspectionTask[];

  tasks = tasks.map(task => {
    const store = mockStores.find(s => s.id === task.storeId);
    return { ...task, storeName: store?.name || '' };
  });

  if (status) {
    tasks = tasks.filter(t => t.status === status);
  }

  res.json({ success: true, data: tasks });
});

router.post('/findings', (req, res) => {
  const { taskId, type, description, rectificationDeadline } = req.body;

  const task = mockInspectionTasks.find(t => t.id === taskId);
  if (!task) {
    return res.status(404).json({ success: false, error: '巡店任务不存在' });
  }

  const newFinding: InspectionFinding = {
    id: 'F' + String(Date.now()).slice(-6),
    taskId,
    type,
    description,
    photos: [],
    rectificationDeadline,
    rectificationStatus: 'pending',
    rectificationNote: null,
  };

  task.findings.push(newFinding);
  if (task.status === 'pending') {
    task.status = 'in_progress';
  }

  res.json({
    success: true,
    data: newFinding,
    message: '隐患已上报',
  });
});

router.put('/findings/:id/rectify', (req, res) => {
  const { id } = req.params;
  const { note } = req.body;

  let found = false;
  for (const task of mockInspectionTasks) {
    const finding = task.findings.find(f => f.id === id);
    if (finding) {
      finding.rectificationStatus = 'completed';
      finding.rectificationNote = note || null;
      found = true;
      break;
    }
  }

  if (!found) {
    return res.status(404).json({ success: false, error: '隐患记录不存在' });
  }

  res.json({
    success: true,
    message: '整改结果已提交，等待复核',
  });
});

export default router;
