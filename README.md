# 新线路氢耗预测工具（T05 Demo）

React + Vite + TypeScript。流程：选车型 → 选路线 → 载重/趟数 → 结果（费用构成、柴氢对比、多方案、打印/PDF）。

## 口播金样（HARD FREEZE）

默认路径 **H49 × 济青 × 补贴氢价 30 × 载重 34.11 × 2 趟**：

| 项 | 数值 |
| --- | --- |
| 单趟氢能全费用 | **1796.0** |
| 单趟柴油全费用 | **1925.2** |
| 单趟节省 | **+129.2** |
| 构成（氢） | 燃料 795.6 + 路桥 680 + 人工 300 + 维保 20.4 |

对齐磁盘：`/workspace/hydrogen-cost-model/05-sample-calc-v1.json` sample **B**（toll 演示 2.0 → 680/趟）。

## 本地演示

仓库路径：`/workspace/hydrogen-route-cost`

1. 安装依赖：`npm install`（首次）
2. 开发服务：`npm run dev` → http://localhost:5173 （向导默认即金样路径，点到结果页即可口播）
3. 生产构建：`npm run build`（tsc --noEmit && vite build → dist/）
4. 预览构建：`npm run preview`

演示建议（可不改默认）：

1. 打开站点（默认已是海珀特 H49 + 济青电商干线 + 补贴 ¥30/kg + 34.11 t + 2 趟）
2. 一路「下一步」到结果页
3. 核对 KPI：氢 1796 / 柴 1925.2 / 节省 129.2；费用构成含路桥与人工
4. 「导出 PDF（打印）」走浏览器打印

## 关键入口

- 计算：`src/api/tripCostEngine.ts`（`calculate.ts` 为 re-export）
- 参数：`src/data/mock.ts`（`DEFAULT_DEMO`）
- 引擎：`src/api/calcCore.mjs`
- UI 文档：`/workspace/hydrogen-ui/`

## 部署

静态托管 `dist/`（如 Vercel）。勿中途迁 Next.js。
