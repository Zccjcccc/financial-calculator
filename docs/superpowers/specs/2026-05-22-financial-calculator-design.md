# 金融计算器 — 设计文档

## 概述

全能型金融计算器 Web 应用，支持贷款、投资理财、存款/年金、税费四大模块的计算与历史记录管理。

## 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：CSS Modules（每个组件自带样式）
- **图表**：Recharts（轻量 React 图表库）
- **历史存储**：Dexie.js（IndexedDB 封装）
- **导出**：JSZip + 纯 JS CSV 生成

## 页面布局

左侧导航 + 右侧内容区：

```
┌──────────┬──────────────────────────────┐
│  导航栏   │        计算面板               │
│          │  ┌──────────┬───────────────┐ │
│ 贷款计算  │  │ 输入参数   │   计算结果      │ │
│ 投资理财  │  │          │               │ │
│ 存款/年金 │  └──────────┴───────────────┘ │
│ 税费计算  │  ┌──────────────────────────┐ │
│          │  │    图表 / 计划表           │ │
│ ──────── │  └──────────────────────────┘ │
│ 历史记录  │  [计算] [保存到历史]           │
└──────────┴──────────────────────────────┘
```

## 项目结构

```
src/
├── main.tsx
├── App.tsx
├── App.module.css
├── components/          # 共享 UI 组件
│   ├── Layout.tsx       # 左右布局框架
│   ├── Sidebar.tsx      # 导航菜单
│   ├── InputGroup.tsx   # 参数输入组
│   ├── ResultCard.tsx   # 结果展示卡
│   └── Chart.tsx        # 图表容器
├── calculators/         # 四个计算模块
│   ├── loan/
│   │   ├── LoanPage.tsx
│   │   ├── EqualInstalment.tsx   # 等额本息
│   │   ├── EqualPrincipal.tsx    # 等额本金
│   │   ├── Prepayment.tsx        # 提前还款
│   │   └── loan.module.css
│   ├── invest/
│   │   ├── InvestPage.tsx
│   │   ├── CompoundInterest.tsx  # 复利终值
│   │   ├── RegularInvest.tsx     # 定投收益
│   │   ├── AnnualizedRate.tsx    # 年化收益率
│   │   └── invest.module.css
│   ├── savings/
│   │   ├── SavingsPage.tsx
│   │   ├── FixedDeposit.tsx      # 定期存款
│   │   ├── Annuity.tsx           # 年金终值
│   │   └── savings.module.css
│   └── tax/
│       ├── TaxPage.tsx
│       ├── IncomeTax.tsx         # 个人所得税
│       ├── BonusTax.tsx          # 年终奖计税
│       └── tax.module.css
├── engine/              # 纯计算逻辑（纯函数，零副作用）
│   ├── loan.ts
│   ├── invest.ts
│   ├── savings.ts
│   └── tax.ts
├── history/             # 历史记录
│   ├── HistoryPanel.tsx
│   ├── db.ts            # Dexie.js 数据库定义
│   └── exportImport.ts  # JSON/CSV 导出导入
└── types/               # TypeScript 类型定义
    └── index.ts
```

## 模块功能

### 贷款计算
- 等额本息：月供、总利息、还款总额
- 等额本金：每月递减明细、总利息对比
- 提前还款：节省利息计算、两种方式对比
- 还款计划表：逐月明细表格 + 柱状图

### 投资理财
- 复利终值：一次性投入 N 年后价值
- 定投收益：每月定投增长、总投入 vs 总收益对比
- 年化收益率：已知起止金额反算
- 72 法则：快速估算翻倍年限

### 存款/年金
- 定期存款：整存整取到期本息
- 零存整取：每月存入到期本息
- 年金终值：每年等额投入期末价值
- 永续年金现值

### 税费计算
- 个人所得税：月薪/年薪，含五险一金扣除
- 年终奖计税：单独计税 vs 合并计税对比
- 社保公积金：各地缴费比例参考

## 数据模型

### HistoryRecord

```typescript
interface HistoryRecord {
  id?: number;           // Dexie 自增主键
  type: 'loan' | 'invest' | 'savings' | 'tax';
  subType: string;       // 等额本息、复利终值等
  inputs: Record<string, number>;  // 计算输入参数
  results: Record<string, number>; // 计算结果摘要
  createdAt: Date;
  note?: string;         // 用户可选备注
}
```

## 历史记录

- **存储**：Dexie.js 封装 IndexedDB，支持索引按 type、createdAt 查询
- **导出**：全量/按模块/按日期范围导出 JSON；CSV 导出扁平表格
- **导入**：拖拽/选择 JSON 文件，合并或覆盖模式，格式校验
- **删除**：支持单条删除和清空全部

## 设计决策

| 决策点 | 选择 | 理由 |
|--------|------|------|
| 架构 | 纯前端 SPA | 零运维，所有计算在前端完成 |
| 布局 | 左侧导航 + 右侧面板 | 清晰的功能分组，扩展性好 |
| 历史存储 | Dexie.js (IndexedDB) | 存储量大，支持索引查询 |
| 图表 | Recharts | React 原生，轻量，够用 |
| 计算逻辑 | engine/ 纯函数 | 与 UI 隔离，易测试，可复用 |

## 非功能性要求

- 计算结果精确到分（保留两位小数）
- 输入参数实时校验（负数、空值、非法字符）
- 响应式布局支持移动端（优先桌面端）
- 所有计算引擎函数需有单元测试覆盖
