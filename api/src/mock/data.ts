import type {
  Store,
  Drug,
  Prescription,
  Pharmacist,
  Member,
  ReplenishmentOrder,
  InsuranceSettlement,
  InspectionTask,
  DashboardMetrics,
  PointsHistoryItem,
} from '../../../shared/types';

export const mockStores: Store[] = [
  { id: 'S001', name: '康泰大药房(中心店)', region: '东城区', address: '东城区长安街88号', manager: '张经理', phone: '13800000001' },
  { id: 'S002', name: '康泰大药房(朝阳店)', region: '朝阳区', address: '朝阳区建国路120号', manager: '李经理', phone: '13800000002' },
  { id: 'S003', name: '康泰大药房(海淀店)', region: '海淀区', address: '海淀区中关村大街56号', manager: '王经理', phone: '13800000003' },
  { id: 'S004', name: '康泰大药房(西城店)', region: '西城区', address: '西城区金融街30号', manager: '赵经理', phone: '13800000004' },
  { id: 'S005', name: '康泰大药房(丰台店)', region: '丰台区', address: '丰台区南三环西路88号', manager: '刘经理', phone: '13800000005' },
  { id: 'S006', name: '康泰大药房(通州店)', region: '通州区', address: '通州区新华大街100号', manager: '陈经理', phone: '13800000006' },
];

function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function minutesAgo(minutes: number): string {
  const date = new Date();
  date.setMinutes(date.getMinutes() - minutes);
  return date.toISOString();
}

export const mockDrugs: Drug[] = [
  { id: 'D001', name: '阿莫西林胶囊', spec: '0.25g*24粒', manufacturer: '华北制药', batchNo: 'AM20251201', productionDate: '2025-12-01', expiryDate: daysFromNow(20), stock: 120, lockedStock: 5, safetyStock: 50, price: 18.50, isRx: true, storeId: 'S001' },
  { id: 'D002', name: '布洛芬缓释胶囊', spec: '0.3g*20粒', manufacturer: '中美史克', batchNo: 'BL20251101', productionDate: '2025-11-01', expiryDate: daysFromNow(45), stock: 85, lockedStock: 0, safetyStock: 40, price: 22.00, isRx: false, storeId: 'S001' },
  { id: 'D003', name: '维生素C片', spec: '100mg*100片', manufacturer: '东北制药', batchNo: 'VC20251001', productionDate: '2025-10-01', expiryDate: daysFromNow(75), stock: 200, lockedStock: 0, safetyStock: 100, price: 8.80, isRx: false, storeId: 'S001' },
  { id: 'D004', name: '头孢克肟分散片', spec: '100mg*6片', manufacturer: '石药集团', batchNo: 'TB20251215', productionDate: '2025-12-15', expiryDate: daysFromNow(120), stock: 65, lockedStock: 3, safetyStock: 30, price: 35.00, isRx: true, storeId: 'S001' },
  { id: 'D005', name: '感冒灵颗粒', spec: '10g*9袋', manufacturer: '三九医药', batchNo: 'GM20251115', productionDate: '2025-11-15', expiryDate: daysFromNow(180), stock: 150, lockedStock: 0, safetyStock: 80, price: 15.00, isRx: false, storeId: 'S001' },
  { id: 'D006', name: '硝苯地平控释片', spec: '30mg*7片', manufacturer: '拜耳医药', batchNo: 'XB20250901', productionDate: '2025-09-01', expiryDate: daysFromNow(30), stock: 40, lockedStock: 0, safetyStock: 25, price: 42.00, isRx: true, storeId: 'S002' },
  { id: 'D007', name: '二甲双胍片', spec: '0.5g*60片', manufacturer: '中美上海施贵宝', batchNo: 'EJ20250815', productionDate: '2025-08-15', expiryDate: daysFromNow(10), stock: 25, lockedStock: 0, safetyStock: 40, price: 28.00, isRx: true, storeId: 'S002' },
  { id: 'D008', name: '奥美拉唑肠溶胶囊', spec: '20mg*14粒', manufacturer: '阿斯利康', batchNo: 'AL20251220', productionDate: '2025-12-20', expiryDate: daysFromNow(300), stock: 95, lockedStock: 0, safetyStock: 45, price: 56.00, isRx: true, storeId: 'S002' },
  { id: 'D009', name: '氯雷他定片', spec: '10mg*6片', manufacturer: '扬子江药业', batchNo: 'LLT20251015', productionDate: '2025-10-15', expiryDate: daysFromNow(90), stock: 180, lockedStock: 0, safetyStock: 60, price: 19.80, isRx: false, storeId: 'S003' },
  { id: 'D010', name: '蒙脱石散', spec: '3g*10袋', manufacturer: '博福-益普生', batchNo: 'MTS20251120', productionDate: '2025-11-20', expiryDate: daysFromNow(200), stock: 55, lockedStock: 0, safetyStock: 35, price: 25.00, isRx: false, storeId: 'S003' },
  { id: 'D011', name: '阿莫西林胶囊', spec: '0.25g*24粒', manufacturer: '华北制药', batchNo: 'AM20251202', productionDate: '2025-12-02', expiryDate: daysFromNow(150), stock: 30, lockedStock: 0, safetyStock: 50, price: 18.50, isRx: true, storeId: 'S003' },
  { id: 'D012', name: '复方甘草片', spec: '100片', manufacturer: '广州白云山', batchNo: 'FFGC20250915', productionDate: '2025-09-15', expiryDate: daysFromNow(60), stock: 15, lockedStock: 0, safetyStock: 30, price: 6.50, isRx: false, storeId: 'S004' },
];

export const mockPharmacists: Pharmacist[] = [
  { id: 'P001', name: '王药师', isOnline: true, currentLoad: 2, maxLoad: 5, storeId: 'S001' },
  { id: 'P002', name: '李药师', isOnline: true, currentLoad: 4, maxLoad: 5, storeId: 'S001' },
  { id: 'P003', name: '张药师', isOnline: false, currentLoad: 0, maxLoad: 5, storeId: 'S002' },
  { id: 'P004', name: '刘药师', isOnline: true, currentLoad: 1, maxLoad: 5, storeId: 'S002' },
  { id: 'P005', name: '陈药师', isOnline: true, currentLoad: 3, maxLoad: 5, storeId: 'S003' },
];

function findLeastBusyOnlinePharmacist(excludeId?: string | null): Pharmacist | undefined {
  return mockPharmacists
    .filter(p => p.isOnline && p.currentLoad < p.maxLoad && p.id !== excludeId)
    .sort((a, b) => a.currentLoad - b.currentLoad)[0];
}

function calcPrescriptionAmount(pres: Prescription): number {
  return pres.drugs.reduce((sum, d) => {
    const drug = mockDrugs.find(dr => dr.id === d.drugId);
    return sum + (drug ? drug.price * d.quantity : 0);
  }, 0);
}

function calcEarnedPoints(amount: number): number {
  return Math.floor(amount);
}

export const mockPrescriptions: Prescription[] = [
  (() => {
    const p: Prescription = {
      id: 'RX001', patientName: '张三', patientAge: 45, patientGender: '男', memberId: 'M005',
      drugs: [{ drugId: 'D001', drugName: '阿莫西林胶囊', quantity: 2, dosage: '每日3次，每次2粒' }],
      status: 'reviewing', assignedPharmacistId: null, autoAssigned: false, transferHistory: [],
      submittedAt: minutesAgo(1), reviewedAt: null, reviewNote: null, storeId: 'S001',
      totalAmount: 0, earnedPoints: 0,
    };
    const pharmacist = findLeastBusyOnlinePharmacist();
    if (pharmacist) {
      p.assignedPharmacistId = pharmacist.id;
      p.assignedPharmacistName = pharmacist.name;
      p.autoAssigned = true;
      p.status = 'reviewing';
      pharmacist.currentLoad++;
    }
    p.totalAmount = calcPrescriptionAmount(p);
    p.earnedPoints = calcEarnedPoints(p.totalAmount);
    return p;
  })(),
  (() => {
    const p: Prescription = {
      id: 'RX002', patientName: '李四', patientAge: 62, patientGender: '女', memberId: 'M001',
      drugs: [
        { drugId: 'D006', drugName: '硝苯地平控释片', quantity: 3, dosage: '每日1次，每次1片' },
        { drugId: 'D007', drugName: '二甲双胍片', quantity: 2, dosage: '每日2次，每次1片' },
      ],
      status: 'reviewing', assignedPharmacistId: 'P001', assignedPharmacistName: '王药师',
      autoAssigned: true, transferHistory: [],
      submittedAt: minutesAgo(6), reviewedAt: null, reviewNote: null, storeId: 'S001',
      totalAmount: 0, earnedPoints: 0,
    };
    p.totalAmount = calcPrescriptionAmount(p);
    p.earnedPoints = calcEarnedPoints(p.totalAmount);
    return p;
  })(),
  (() => {
    const p: Prescription = {
      id: 'RX003', patientName: '王五', patientAge: 35, patientGender: '男', memberId: null,
      drugs: [{ drugId: 'D004', drugName: '头孢克肟分散片', quantity: 2, dosage: '每日2次，每次1片' }],
      status: 'approved', assignedPharmacistId: 'P002', assignedPharmacistName: '李药师',
      autoAssigned: true, transferHistory: [],
      submittedAt: minutesAgo(15), reviewedAt: minutesAgo(12), reviewNote: null, storeId: 'S001',
      totalAmount: 0, earnedPoints: 0,
    };
    p.totalAmount = calcPrescriptionAmount(p);
    p.earnedPoints = calcEarnedPoints(p.totalAmount);
    return p;
  })(),
  (() => {
    const p: Prescription = {
      id: 'RX004', patientName: '赵六', patientAge: 28, patientGender: '女', memberId: 'M003',
      drugs: [{ drugId: 'D008', drugName: '奥美拉唑肠溶胶囊', quantity: 1, dosage: '每日1次，每次1粒' }],
      status: 'rejected', assignedPharmacistId: 'P004', assignedPharmacistName: '刘药师',
      autoAssigned: true, transferHistory: [],
      submittedAt: minutesAgo(30), reviewedAt: minutesAgo(28), reviewNote: '处方信息不完整，请补充诊断证明', storeId: 'S002',
      totalAmount: 0, earnedPoints: 0,
    };
    p.totalAmount = calcPrescriptionAmount(p);
    p.earnedPoints = calcEarnedPoints(p.totalAmount);
    return p;
  })(),
  (() => {
    const p: Prescription = {
      id: 'RX005', patientName: '孙七', patientAge: 55, patientGender: '男', memberId: null,
      drugs: [{ drugId: 'D004', drugName: '头孢克肟分散片', quantity: 1, dosage: '每日2次，每次1片' }],
      status: 'reviewing', assignedPharmacistId: 'P005', assignedPharmacistName: '陈药师',
      autoAssigned: true,
      transferHistory: [
        {
          id: 'TR001', fromPharmacistId: 'P002', fromPharmacistName: '李药师',
          toPharmacistId: 'P005', toPharmacistName: '陈药师',
          reason: 'timeout', transferredAt: minutesAgo(8),
        },
      ],
      submittedAt: minutesAgo(10), reviewedAt: null, reviewNote: null, storeId: 'S003',
      totalAmount: 0, earnedPoints: 0,
    };
    p.totalAmount = calcPrescriptionAmount(p);
    p.earnedPoints = calcEarnedPoints(p.totalAmount);
    return p;
  })(),
  (() => {
    const p: Prescription = {
      id: 'RX006', patientName: '周八', patientAge: 70, patientGender: '男', memberId: 'M002',
      drugs: [
        { drugId: 'D012', drugName: '复方甘草片', quantity: 30, dosage: '每日3次，每次4片' },
        { drugId: 'D007', drugName: '二甲双胍片', quantity: 20, dosage: '每日2次，每次2片' },
      ],
      status: 'reviewing', assignedPharmacistId: null, autoAssigned: false, transferHistory: [],
      submittedAt: minutesAgo(2), reviewedAt: null, reviewNote: null, storeId: 'S004',
      totalAmount: 0, earnedPoints: 0,
    };
    const pharmacist = findLeastBusyOnlinePharmacist();
    if (pharmacist) {
      p.assignedPharmacistId = pharmacist.id;
      p.assignedPharmacistName = pharmacist.name;
      p.autoAssigned = true;
      p.status = 'reviewing';
      pharmacist.currentLoad++;
    }
    p.totalAmount = calcPrescriptionAmount(p);
    p.earnedPoints = calcEarnedPoints(p.totalAmount);
    return p;
  })(),
];

function generateInitialPointsHistory(memberId: string, currentPoints: number): PointsHistoryItem[] {
  const history: PointsHistoryItem[] = [];
  let remaining = currentPoints;
  const templates = [
    { type: 'earn' as const, desc: '购药消费累计', factor: 0.4 },
    { type: 'earn' as const, desc: '会员日双倍积分', factor: 0.25 },
    { type: 'earn' as const, desc: '生日赠送积分', factor: 0.1 },
    { type: 'spend' as const, desc: '积分兑换商品', factor: 0.15 },
  ];
  templates.forEach((tpl, idx) => {
    const points = Math.floor(remaining * tpl.factor);
    if (points > 0) {
      history.push({
        id: `PH${memberId}-${idx}`,
        memberId,
        type: tpl.type,
        points: tpl.type === 'spend' ? -points : points,
        description: `${tpl.desc} - ${tpl.type === 'earn' ? '获得' : '抵扣'}${points}积分`,
        createdAt: minutesAgo(60 * 24 * (idx + 3) + Math.floor(Math.random() * 60)),
      });
    }
  });
  return history;
}

export const mockMembers: Member[] = [
  (() => {
    const points = 3580;
    return {
      id: 'M001', name: '王建国', phone: '13900000001', points, totalEarned: points + 420, level: 'gold', joinDate: '2023-03-15',
      allergyHistory: ['青霉素'],
      medicationHistory: [
        { drugId: 'D006', drugName: '硝苯地平控释片', purchaseDate: '2026-05-20' },
        { drugId: 'D007', drugName: '二甲双胍片', purchaseDate: '2026-05-20' },
      ],
      pointsHistory: generateInitialPointsHistory('M001', points),
    };
  })(),
  (() => {
    const points = 1250;
    return {
      id: 'M002', name: '李秀英', phone: '13900000002', points, totalEarned: points + 150, level: 'silver', joinDate: '2024-06-10',
      allergyHistory: [],
      medicationHistory: [
        { drugId: 'D005', drugName: '感冒灵颗粒', purchaseDate: '2026-06-01' },
      ],
      pointsHistory: generateInitialPointsHistory('M002', points),
    };
  })(),
  (() => {
    const points = 8920;
    return {
      id: 'M003', name: '张志伟', phone: '13900000003', points, totalEarned: points + 1080, level: 'platinum', joinDate: '2022-01-20',
      allergyHistory: ['磺胺类'],
      medicationHistory: [
        { drugId: 'D008', drugName: '奥美拉唑肠溶胶囊', purchaseDate: '2026-06-10' },
      ],
      pointsHistory: generateInitialPointsHistory('M003', points),
    };
  })(),
  (() => {
    const points = 380;
    return {
      id: 'M004', name: '刘美华', phone: '13900000004', points, totalEarned: points + 20, level: 'normal', joinDate: '2025-11-05',
      allergyHistory: [],
      medicationHistory: [
        { drugId: 'D009', drugName: '氯雷他定片', purchaseDate: '2026-06-05' },
      ],
      pointsHistory: generateInitialPointsHistory('M004', points),
    };
  })(),
  (() => {
    const points = 2100;
    return {
      id: 'M005', name: '陈国强', phone: '13900000005', points, totalEarned: points + 300, level: 'silver', joinDate: '2024-02-18',
      allergyHistory: [],
      medicationHistory: [
        { drugId: 'D001', drugName: '阿莫西林胶囊', purchaseDate: '2026-05-28' },
      ],
      pointsHistory: generateInitialPointsHistory('M005', points),
    };
  })(),
];

export const mockReplenishmentOrders: ReplenishmentOrder[] = [
  {
    id: 'RO001', storeId: 'S001', autoGenerated: true, triggerReason: '阿莫西林胶囊库存5低于安全线50',
    items: [
      { drugId: 'D001', drugName: '阿莫西林胶囊', requestedQty: 100, approvedQty: null },
      { drugId: 'D004', drugName: '头孢克肟分散片', requestedQty: 50, approvedQty: null },
    ],
    status: 'submitted', createdAt: minutesAgo(60 * 24), approvedAt: null, approverNote: null,
  },
  {
    id: 'RO002', storeId: 'S002', autoGenerated: true, triggerReason: '二甲双胍片库存25低于安全线40',
    items: [
      { drugId: 'D007', drugName: '二甲双胍片', requestedQty: 80, approvedQty: null },
      { drugId: 'D006', drugName: '硝苯地平控释片', requestedQty: 60, approvedQty: null },
    ],
    status: 'submitted', createdAt: minutesAgo(60 * 48), approvedAt: null, approverNote: null,
  },
  {
    id: 'RO003', storeId: 'S003', autoGenerated: true, triggerReason: '阿莫西林胶囊库存30低于安全线50',
    items: [
      { drugId: 'D011', drugName: '阿莫西林胶囊', requestedQty: 80, approvedQty: 60 },
    ],
    status: 'approved', createdAt: minutesAgo(60 * 72), approvedAt: minutesAgo(60 * 50), approverNote: '按需审批',
  },
  {
    id: 'RO004', storeId: 'S004', autoGenerated: true, triggerReason: '复方甘草片库存15低于安全线30',
    items: [
      { drugId: 'D012', drugName: '复方甘草片', requestedQty: 100, approvedQty: null },
    ],
    status: 'rejected', createdAt: minutesAgo(60 * 96), approvedAt: minutesAgo(60 * 80), approverNote: '库存充足，暂不需要补货',
  },
];

export const mockInsuranceSettlements: InsuranceSettlement[] = [
  { id: 'IS001', storeId: 'S001', settlementDate: '2026-06-15', insuranceAmount: 15820.50, storeAmount: 15820.50, difference: 0, status: 'matched', workOrderId: null },
  { id: 'IS002', storeId: 'S002', settlementDate: '2026-06-15', insuranceAmount: 12350.00, storeAmount: 12400.00, difference: -50.00, status: 'mismatched', workOrderId: 'WO001' },
  { id: 'IS003', storeId: 'S003', settlementDate: '2026-06-15', insuranceAmount: 9870.80, storeAmount: 9870.80, difference: 0, status: 'matched', workOrderId: null },
  { id: 'IS004', storeId: 'S001', settlementDate: '2026-06-14', insuranceAmount: 14200.00, storeAmount: 14250.00, difference: -50.00, status: 'resolved', workOrderId: 'WO002' },
  { id: 'IS005', storeId: 'S004', settlementDate: '2026-06-15', insuranceAmount: 7650.00, storeAmount: 7680.00, difference: -30.00, status: 'mismatched', workOrderId: 'WO003' },
];

export const mockInspectionTasks: InspectionTask[] = [
  {
    id: 'IT001', storeId: 'S001', inspectorId: 'I001', inspectorName: '督导员甲', cycle: 'weekly',
    status: 'in_progress', startDate: '2026-06-16', dueDate: '2026-06-18', completedDate: null,
    checkRecords: [
      { id: 'CR001', type: 'temperature', value: '2-8°C', isNormal: true, checkedAt: minutesAgo(60 * 5), remark: '冷藏柜温度正常' },
      { id: 'CR002', type: 'humidity', value: '45%RH', isNormal: true, checkedAt: minutesAgo(60 * 5), remark: '湿度符合要求' },
    ],
    findings: [
      {
        id: 'F001', taskId: 'IT001', type: 'expiry',
        description: '二甲双胍片效期仅剩10天，库存25盒需立即下架处理，并联系采购员处理退货',
        photos: [
          'https://images.unsplash.com/photo-1587854692152-cbe31b20f49e?w=300&h=200&fit=crop',
        ],
        rectificationDeadline: '2026-06-18', rectificationStatus: 'pending', rectificationNote: null,
        reportedAt: minutesAgo(60 * 3), reporterName: '督导员甲',
      },
    ],
  },
  {
    id: 'IT002', storeId: 'S002', inspectorId: 'I002', inspectorName: '督导员乙', cycle: 'monthly',
    status: 'pending', startDate: '2026-06-18', dueDate: '2026-06-20', completedDate: null,
    checkRecords: [],
    findings: [],
  },
  {
    id: 'IT003', storeId: 'S003', inspectorId: 'I001', inspectorName: '督导员甲', cycle: 'weekly',
    status: 'completed', startDate: '2026-06-10', dueDate: '2026-06-12', completedDate: '2026-06-12',
    checkRecords: [
      { id: 'CR003', type: 'temperature', value: '3-7°C', isNormal: true, checkedAt: minutesAgo(60 * 24 * 5), remark: '冷藏柜' },
    ],
    findings: [
      {
        id: 'F002', taskId: 'IT003', type: 'temperature',
        description: '冷藏柜温度记录不完整，5月31日、6月1日两天缺失记录',
        photos: [
          'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&h=200&fit=crop',
        ],
        rectificationDeadline: '2026-06-14', rectificationStatus: 'completed',
        rectificationNote: '已补全缺失记录，安排每日早8点由值班人员专人检查并签字确认',
        reportedAt: minutesAgo(60 * 24 * 5), reporterName: '督导员甲',
      },
    ],
  },
];

function salesTrend(): { date: string; amount: number }[] {
  const result: { date: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    result.push({
      date: date.toISOString().split('T')[0].slice(5),
      amount: Math.round(80000 + Math.random() * 40000),
    });
  }
  return result;
}

export const mockDashboardMetrics: DashboardMetrics = {
  todaySales: 125680.50,
  salesGrowth: 8.5,
  avgPrescriptionTime: 3.2,
  prescriptionTimeTrend: -0.5,
  inventoryTurnover: 4.8,
  turnoverTrend: 0.3,
  activeMembers: 2856,
  memberGrowth: 12.3,
  salesTrend: salesTrend(),
  storeRanking: [
    { storeId: 'S001', storeName: '中心店', sales: 35680 },
    { storeId: 'S002', storeName: '朝阳店', sales: 28500 },
    { storeId: 'S003', storeName: '海淀店', sales: 22300 },
    { storeId: 'S004', storeName: '西城店', sales: 19800 },
    { storeId: 'S005', storeName: '丰台店', sales: 12500 },
    { storeId: 'S006', storeName: '通州店', sales: 6900 },
  ],
  prescriptionStatus: [
    { status: 'pending', label: '待审核', count: 5 },
    { status: 'reviewing', label: '审核中', count: 8 },
    { status: 'approved', label: '已通过', count: 156 },
    { status: 'rejected', label: '已驳回', count: 12 },
    { status: 'transferred', label: '已转派', count: 3 },
  ],
  inventoryDistribution: [
    { storeId: 'S001', storeName: '中心店', normal: 280, warning: 15, critical: 3 },
    { storeId: 'S002', storeName: '朝阳店', normal: 220, warning: 20, critical: 5 },
    { storeId: 'S003', storeName: '海淀店', normal: 195, warning: 10, critical: 2 },
    { storeId: 'S004', storeName: '西城店', normal: 168, warning: 18, critical: 4 },
    { storeId: 'S005', storeName: '丰台店', normal: 142, warning: 8, critical: 1 },
    { storeId: 'S006', storeName: '通州店', normal: 98, warning: 5, critical: 0 },
  ],
};

export { findLeastBusyOnlinePharmacist, calcPrescriptionAmount, calcEarnedPoints };
