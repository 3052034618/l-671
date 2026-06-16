## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A["React 18 + TypeScript"]
        B["Tailwind CSS 3 样式系统"]
        C["React Router 路由管理"]
        D["Zustand 状态管理"]
        E["ECharts 数据可视化"]
        F["Lucide React 图标库"]
    end
    
    subgraph "后端层 (Backend API)"
        G["Express 4 + TypeScript"]
        H["RESTful API 接口"]
        I["Mock 数据服务"]
    end
    
    subgraph "数据层 (Data)"
        J["前端本地状态 (Zustand)"]
        K["Mock JSON 数据"]
    end
    
    A --> C
    A --> D
    A --> E
    A --> F
    B --> A
    D --> H
    H --> G
    G --> I
    I --> K
```

## 2. 技术说明

- **前端框架**: React@18 + TypeScript@5
- **样式方案**: Tailwind CSS@3 + PostCSS
- **构建工具**: Vite@5
- **路由管理**: react-router-dom@6
- **状态管理**: zustand@4
- **数据可视化**: echarts@5 + echarts-for-react
- **图标库**: lucide-react
- **后端框架**: Express@4 + TypeScript
- **数据方案**: 前端 Mock 数据，无需真实数据库
- **初始化工具**: vite-init

## 3. 路由定义

| 路由路径 | 页面名称 | 用途说明 |
|----------|----------|----------|
| `/dashboard` | 首页大屏仪表盘 | 实时展示核心运营指标、数据图表、筛选与报告导出 |
| `/drugs` | 药品进销存管理 | 药品入库、库存查询、近效期预警、出库记录 |
| `/drugs/warehouse` | 入库登记 | 新药品入库登记页面（批号/效期录入） |
| `/prescriptions` | 处方流转管理 | 待审方列表、处方审核、智能分配与转派 |
| `/prescriptions/workbench` | 审方工作台 | 药师双栏审方工作界面 |
| `/members` | 会员服务管理 | 会员档案、积分明细、复购提醒 |
| `/replenishment` | 库存补货管理 | 补货单列表、总部审批流程 |
| `/insurance` | 医保结算对账 | 医保结算记录、差异比对、对账工单 |
| `/inspection` | 巡店管理 | 巡店任务、扫码检查、隐患上报、整改追踪 |

## 4. API 定义（Mock）

### 4.1 类型定义

```typescript
// 门店
interface Store {
  id: string;
  name: string;
  region: string;
  address: string;
  manager: string;
  phone: string;
}

// 药品
interface Drug {
  id: string;
  name: string;
  spec: string;
  manufacturer: string;
  batchNo: string;
  productionDate: string;
  expiryDate: string;
  stock: number;
  safetyStock: number;
  price: number;
  isRx: boolean;
  storeId: string;
}

// 处方
interface Prescription {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  drugs: { drugId: string; drugName: string; quantity: number; dosage: string }[];
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'transferred';
  assignedPharmacistId: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
  storeId: string;
}

// 药师
interface Pharmacist {
  id: string;
  name: string;
  isOnline: boolean;
  currentLoad: number;
  maxLoad: number;
  storeId: string;
}

// 会员
interface Member {
  id: string;
  name: string;
  phone: string;
  points: number;
  level: 'normal' | 'silver' | 'gold' | 'platinum';
  joinDate: string;
  allergyHistory: string[];
  medicationHistory: { drugId: string; drugName: string; purchaseDate: string }[];
}

// 补货单
interface ReplenishmentOrder {
  id: string;
  storeId: string;
  items: { drugId: string; drugName: string; requestedQty: number; approvedQty: number | null }[];
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  createdAt: string;
  approvedAt: string | null;
  approverNote: string | null;
}

// 医保结算
interface InsuranceSettlement {
  id: string;
  storeId: string;
  settlementDate: string;
  insuranceAmount: number;
  storeAmount: number;
  difference: number;
  status: 'matched' | 'mismatched' | 'resolved';
  workOrderId: string | null;
}

// 巡店任务
interface InspectionTask {
  id: string;
  storeId: string;
  inspectorId: string;
  cycle: 'weekly' | 'monthly' | 'quarterly';
  status: 'pending' | 'in_progress' | 'completed';
  startDate: string;
  dueDate: string;
  completedDate: string | null;
  findings: InspectionFinding[];
}

// 隐患记录
interface InspectionFinding {
  id: string;
  taskId: string;
  type: 'expiry' | 'temperature' | 'other';
  description: string;
  photos: string[];
  rectificationDeadline: string;
  rectificationStatus: 'pending' | 'in_progress' | 'completed' | 'overdue';
  rectificationNote: string | null;
}

// 仪表盘数据
interface DashboardMetrics {
  todaySales: number;
  salesGrowth: number;
  avgPrescriptionTime: number;
  prescriptionTimeTrend: number;
  inventoryTurnover: number;
  turnoverTrend: number;
  activeMembers: number;
  memberGrowth: number;
  salesTrend: { date: string; amount: number }[];
  storeRanking: { storeId: string; storeName: string; sales: number }[];
  prescriptionStatus: { status: string; count: number }[];
  inventoryDistribution: { storeId: string; storeName: string; normal: number; warning: number; critical: number }[];
}
```

### 4.2 接口列表

| Method | Path | 说明 |
|--------|------|------|
| GET | `/api/dashboard/metrics` | 获取仪表盘实时数据（支持 region、dateRange 查询参数） |
| GET | `/api/drugs` | 获取药品库存列表（支持 storeId、keyword、expiryWarning 过滤） |
| POST | `/api/drugs/warehouse` | 药品入库登记 |
| GET | `/api/prescriptions` | 获取处方列表（支持 status、storeId 过滤） |
| PUT | `/api/prescriptions/:id/assign` | 分配处方给药师 |
| PUT | `/api/prescriptions/:id/review` | 审核处方（通过/驳回） |
| POST | `/api/prescriptions/:id/transfer` | 超时转派处方 |
| GET | `/api/members` | 获取会员列表（支持 keyword 搜索） |
| GET | `/api/members/:id/reminders` | 获取会员复购提醒 |
| GET | `/api/replenishment` | 获取补货单列表（支持 status、storeId 过滤） |
| PUT | `/api/replenishment/:id/approve` | 审批补货单 |
| GET | `/api/insurance/settlements` | 获取医保结算记录 |
| GET | `/api/insurance/workorders` | 获取对账工单列表 |
| GET | `/api/inspection/tasks` | 获取巡店任务列表 |
| POST | `/api/inspection/findings` | 上报巡店隐患 |
| PUT | `/api/inspection/findings/:id/rectify` | 提交整改结果 |
| GET | `/api/stores` | 获取门店列表 |
| GET | `/api/pharmacists` | 获取药师列表及在线状态 |

## 5. 服务端架构图

```mermaid
graph TD
    subgraph "Express 服务"
        R["路由层 (Routes)"]
        S["服务层 (Services)"]
        M["Mock 数据层"]
    end
    
    R --> S
    S --> M
    
    subgraph "路由模块"
        R1["dashboard.ts"]
        R2["drugs.ts"]
        R3["prescriptions.ts"]
        R4["members.ts"]
        R5["replenishment.ts"]
        R6["insurance.ts"]
        R7["inspection.ts"]
    end
    
    subgraph "服务模块"
        S1["DashboardService"]
        S2["DrugService"]
        S3["PrescriptionService"]
        S4["MemberService"]
        S5["ReplenishmentService"]
        S6["InsuranceService"]
        S7["InspectionService"]
    end
    
    subgraph "Mock数据"
        M1["stores.json"]
        M2["drugs.json"]
        M3["prescriptions.json"]
        M4["pharmacists.json"]
        M5["members.json"]
        M6["replenishment.json"]
        M7["insurance.json"]
        M8["inspection.json"]
    end
    
    R --> R1 & R2 & R3 & R4 & R5 & R6 & R7
    S --> S1 & S2 & S3 & S4 & S5 & S6 & S7
    M --> M1 & M2 & M3 & M4 & M5 & M6 & M7 & M8
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    STORE ||--o{ DRUG : has
    STORE ||--o{ PRESCRIPTION : processes
    STORE ||--o{ MEMBER : serves
    STORE ||--o{ REPLENISHMENT_ORDER : generates
    STORE ||--o{ INSURANCE_SETTLEMENT : has
    STORE ||--o{ INSPECTION_TASK : receives
    PHARMACIST ||--o{ PRESCRIPTION : reviews
    MEMBER ||--o{ PRESCRIPTION : owns
    PRESCRIPTION }o--o{ DRUG : contains
    REPLENISHMENT_ORDER }o--o{ DRUG : includes
    INSPECTION_TASK ||--o{ INSPECTION_FINDING : has
    
    STORE {
        string id PK
        string name
        string region
        string address
    }
    
    DRUG {
        string id PK
        string name
        string spec
        string batchNo
        date productionDate
        date expiryDate
        int stock
        int safetyStock
        decimal price
        boolean isRx
        string storeId FK
    }
    
    PRESCRIPTION {
        string id PK
        string patientName
        string status
        string assignedPharmacistId FK
        datetime submittedAt
        datetime reviewedAt
        string storeId FK
        string memberId FK
    }
    
    PHARMACIST {
        string id PK
        string name
        boolean isOnline
        int currentLoad
        int maxLoad
        string storeId FK
    }
    
    MEMBER {
        string id PK
        string name
        string phone
        int points
        string level
        date joinDate
    }
    
    REPLENISHMENT_ORDER {
        string id PK
        string status
        datetime createdAt
        string storeId FK
    }
    
    INSURANCE_SETTLEMENT {
        string id PK
        date settlementDate
        decimal insuranceAmount
        decimal storeAmount
        decimal difference
        string status
        string storeId FK
    }
    
    INSPECTION_TASK {
        string id PK
        string cycle
        string status
        date dueDate
        string storeId FK
    }
    
    INSPECTION_FINDING {
        string id PK
        string type
        string description
        string rectificationStatus
        date rectificationDeadline
        string taskId FK
    }
```

### 6.2 前端状态管理 (Zustand Store)

```typescript
interface AppState {
  currentUser: { id: string; name: string; role: Role } | null;
  selectedRegion: string | null;
  selectedDateRange: { start: string; end: string } | null;
  
  // 仪表盘数据
  dashboardMetrics: DashboardMetrics | null;
  isDashboardLoading: boolean;
  lastUpdated: string | null;
  
  // 药品数据
  drugs: Drug[];
  drugFilters: DrugFilters;
  
  // 处方数据
  prescriptions: Prescription[];
  pharmacists: Pharmacist[];
  
  // 会员数据
  members: Member[];
  
  // 补货数据
  replenishmentOrders: ReplenishmentOrder[];
  
  // 医保数据
  insuranceSettlements: InsuranceSettlement[];
  
  // 巡店数据
  inspectionTasks: InspectionTask[];
  
  // Actions
  setSelectedRegion: (region: string | null) => void;
  setSelectedDateRange: (range: { start: string; end: string } | null) => void;
  fetchDashboardMetrics: () => Promise<void>;
  fetchDrugs: (filters?: DrugFilters) => Promise<void>;
  warehouseDrug: (data: DrugWarehouseInput) => Promise<void>;
  fetchPrescriptions: () => Promise<void>;
  reviewPrescription: (id: string, result: 'approved' | 'rejected', note?: string) => Promise<void>;
  transferPrescription: (id: string) => Promise<void>;
  fetchMembers: () => Promise<void>;
  fetchReplenishmentOrders: () => Promise<void>;
  approveReplenishment: (id: string, approved: boolean, note?: string) => Promise<void>;
  fetchInsuranceSettlements: () => Promise<void>;
  fetchInspectionTasks: () => Promise<void>;
  reportFinding: (data: FindingInput) => Promise<void>;
  submitRectification: (id: string, note: string) => Promise<void>;
}
```

## 7. 项目目录结构

```
project-root/
├── src/                          # 前端源代码
│   ├── components/               # 通用组件
│   │   ├── layout/               # 布局组件（Sidebar、Header）
│   │   ├── ui/                   # UI基础组件（Card、Button、Table、Badge）
│   │   └── charts/               # 图表组件
│   ├── pages/                    # 页面组件
│   │   ├── Dashboard/            # 首页大屏
│   │   ├── Drugs/                # 药品进销存
│   │   ├── Prescriptions/        # 处方流转
│   │   ├── Members/              # 会员服务
│   │   ├── Replenishment/        # 库存补货
│   │   ├── Insurance/            # 医保对账
│   │   └── Inspection/           # 巡店管理
│   ├── hooks/                    # 自定义Hooks
│   │   ├── useDashboard.ts       # 仪表盘数据轮询
│   │   └── usePrescription.ts    # 处方实时状态
│   ├── store/                    # Zustand状态
│   │   └── useAppStore.ts
│   ├── utils/                    # 工具函数
│   │   ├── date.ts               # 日期工具
│   │   ├── format.ts             # 格式化工具
│   │   └── export.ts             # 导出工具
│   ├── types/                    # TypeScript类型定义
│   │   └── index.ts
│   ├── api/                      # API请求封装
│   │   ├── client.ts
│   │   └── modules/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── api/                          # 后端源代码
│   ├── src/
│   │   ├── routes/               # 路由
│   │   ├── services/             # 业务服务
│   │   ├── mock/                 # Mock数据
│   │   ├── types/                # 类型定义
│   │   └── index.ts              # Express入口
│   └── tsconfig.json
├── shared/                       # 前后端共享类型
│   └── types.ts
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```
