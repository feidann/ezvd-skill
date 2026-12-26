# Dashboard／数据看板

按 [Template 使用流程](../templates-selection.md#template-使用流程) 选择分析任务。Demo 路由 `analysis`，可选源码参考 `apps/demo/src/pro/pages/dashboard/analysis/index.tsx`。先执行 `node "$CLI" recipes analysis`，按 [装配正文](../../module/dashboard-recipes.md#数据看板) 选用下列组合。只在需要对比、流转或排期时才选择相应图表。

| 位置 | key | 组合与职责 |
|---|---|---|
| 唯一 PageFrame 的 extra | analysis-range | 周期与自定义日期范围 |
| 首行通栏 | analysis-metrics | [独立指标组合](../../pattern/metric-card-group.md)，宽屏参考四列，选中项驱动趋势 |
| 中行通栏 | trend-comparison | 双期面积图，粒度和比较口径放在卡片操作区 |
| 下行左侧 | allocation-flow | 桑基图，分析同一批资源的流向 |
| 下行右侧 | project-schedule | 甘特图，展示任务区间与并行关系 |

## 布局与验收

页面按列排列，行列间距用 `--ui-space-3`。宽屏高度充足时趋势行和下行均分指标下方的剩余高度，卡片和图表容器允许收缩。下方两列等宽，只选一个时通栏。空间不足时按表中顺序堆叠并允许页面滚动，避免压扁图表。图表高度 204 是示例起点，依据数据量和可用空间调整。

用真实查询验证自定义日期未选完、切换指标和比较期、请求乱序、零值与缺失值、空数据及主题切换。核对图例、提示框、坐标轴、键盘选择与窄屏可读性。局部筛选只作用于对应模块，保留应用已指定的系列色和悬浮色。
