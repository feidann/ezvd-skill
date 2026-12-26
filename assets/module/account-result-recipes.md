# 个人页、结果页与异常页装配

按 [CLI 流程](../asset-resolution.md#业务装配) 用路由找候选项，按需核对[插槽配置](account-result-recipes.json)。下表的 key 用于查询，实际导入使用目标应用核对通过的公开导出。沿用已有布局、主题 Token 与权限，不依赖 Demo 源码或演示回调。

| 路由 | 装配顺序 | 选用条件 |
|---|---|---|
| [account-center](../template/account/account-center.md) | profile-summary → profile-content → profile-aside | 页签按内容类型选用已有列表或卡片，无辅助信息时跳过侧栏 |
| [account-settings](../template/account/account-settings.md) | settings-shell → 当前设置面板 | 只装配已开放的分区，嵌入时复用现有导航 |
| [result-success](../template/result/result-success.md) | result-success | 操作已确认成功 |
| [result-fail](../template/result/result-fail.md) | result-fail | 操作已确认失败 |
| [exception-403](../template/exception/exception-403.md) | exception-403 | 无权访问 |
| [exception-404](../template/exception/exception-404.md) | exception-404 | 路由或资源不存在 |
| [exception-500](../template/exception/exception-500.md) | exception-500 | 服务异常 |

## 个人中心

- **profile-summary** 在唯一的 PageFrame 内展示[身份摘要](../pattern/personal-profile-card.md)。头像加载失败时用 AvatarFallback，角色用小号 Badge。文章、获赞、被收藏用 Metric 的 plain、mini 和下置标签。统计取同一权限范围的完整集合或服务端总数。分页时保留总量，未知值不填零。只读视角省略 edit。
- **profile-content** 用一张 compact Card 承载受控 Tabs，选项数量与对应可见集合一致。页签切换后只更新当前内容，防止旧请求覆盖新页签。区分加载、失败与空集合，空态由当前区域展示一次。
- **profile-aside** 用 Stack 依次放擅长和常合作的人。前者用 Cluster 排列小号 Tag，后者用 Card.extra 显示人数，每行包含头像、姓名和角色。无数据时分别省略 skills 或 team，二者都没有时移除整列。宽屏主体占剩余空间，辅助列参考 300px，空间不足时排在主体下方。

| 页签 | 复用方式 | 数据与操作 |
|---|---|---|
| 文章 | [article-list](list-module/body/article-content.md) 省略 container | 标题、摘要、作者、协作者与状态按真实字段绑定，分类可取首个标签，缺失时隐藏。阅读进入实际文章 |
| 应用 | [application-card](card-recipes.md) | 按权限提供打开和更多操作，统计沿用应用自身口径 |
| 项目 | [project-card](card-recipes.md) | 摘要映射为说明，绑定负责人、状态和进度 |

不重复装配搜索页头。应用和项目按可用宽度自动分列，单列最小宽度可参考 `min(100%, 300px)`。长标题、成员名和标签不能撑破容器。

## 个人设置

**settings-shell** 在同一 PageFrame 下用 SidebarMenu、SidebarMenuItem、SidebarMenuButton 切换分区。由选中键驱动 active 和面板，隐藏无权限入口，当前项失效则回到可见项。左右共用外框、阴影和贯通的底部分隔线。导航参考 208px，表单内容最大宽度参考 760px。窄屏导航在上，字段改为单列。限制正文滚动高度，保存栏与正文同级，保证最后一项可滚到栏上方。

| 分区 | 装配 key | 行为 |
|---|---|---|
| profile | profile-editor | 资料草稿，显式保存和撤销 |
| security | account-security | 验证方式与设备会话，逐项处理 |
| binding | account-bindings | 根据渠道状态选择绑定或解绑 |
| notice | notification-matrix | 各渠道独立保存 |
| danger | account-closure | 仅业务明确支持时单列，进入面板不执行操作 |

### 资料编辑

1. 参考[表单](../pattern/form.md)组织资料、联系方式和偏好。FieldLabel 关联输入 id，说明与错误关联对应字段。邮箱禁用时说明原因。简介限长与计数共用 maxLength。Grid 关闭内置响应式时由应用负责窄屏折行。省份变化后校验城市，保留仍有效的选项。电话分段输入各有标签。
2. [头像编辑](../pattern/avatar-editor.md)用 AvatarImage 和 AvatarFallback。原生文件输入校验允许的类型与大小，取消选择保留原图，替换、移除或卸载时释放预览地址。临时预览不算上传成功。
3. 分开保存已提交快照和草稿。分区切换保留草稿，离开账号时清理。仅资料面板显示操作栏，保存按钮用 form 关联实际表单 id。未变化或提交中禁用重复提交。成功后用服务端返回值更新快照，失败保留输入。撤销恢复未提交资料及暂存头像，不回退已经生效的安全或通知变更。

### 安全、绑定与通知

先区分消息类型与投递渠道。审批、公告等说明“收到什么”，站内信、邮件等说明“从哪里收到”。两维可独立开关时，使用 [NotificationMatrix](../../layout/template-layout/settings.tsx) 与同目录样式，标题与说明交代生效范围。不要将渠道混入消息类型行。全局渠道总开关有独立语义时另外保留，禁止把单个总开关扩成未经授权的逐项权限。只有单维偏好时使用设置行。切换一格后检查同行、同列与刷新后的值。

- [设置行](list-module/body/account-notification-settings.md)共用标题、脱敏说明、可选 Badge 和独立 Button。当前会话只标记“当前”，退出单台或全部其他设备时排除当前会话。等待真实处理结果再更新列表。
- 已绑定显示状态与解绑操作，未绑定提供绑定，未知状态等待查询。解绑前确认仍有可用登录方式，取消授权保留原状。
- [通知矩阵](table-module/table-module.md#通知矩阵)使用 Table 表头、表体、行与单元格。首列说明消息类型，渠道列居中。每个 Switch 的可访问名称同时包含消息类型和渠道。用两者的键定位单元格，保存期间禁用该项，失败只还原该项并提示。未知值不当作关闭。单个布尔设置可直接用设置行。
- 注销入口与普通设置分开。展示实际影响和取消路径，输入与已保存的非空账号标识一致后才可确认。离开时清空确认值。沿用业务服务端的身份复核、权限与最终确认，缺少能力时省略该分区。

## 结果页

独立页面使用一个 [Result](../procomponents-selection.md)，固定 `variant="illustrated"`。title 交代对象和结论，description 解释下一步，extra 放真实可用的 Button。用应用外壳剩余高度居中，短屏允许滚动，按钮可折行。沿用内置插画、主题与减少动效偏好，不叠加 Card、Steps 或额外页头。分步表单内完成态可继续使用基础 Result。

- **result-success** 传 `status="success"`。例如提交成功但仍待审批时，明确“已提交”和下一阶段。主操作查看记录或返回列表。仅有可打印凭据时保留 print，打印时隐藏导航和操作区。
- **result-fail** 传 `status="danger"`。recover 优先返回修正并保留输入，只有确认可安全重试时才重新发起。失败后禁止直接跳成功页。结果未知先查询原请求，避免重复提交。若与 back 同目标，只留主操作。

## 异常页

同样使用 illustrated Result，按实际错误传字符串 code，省略 status。由组件展示错误码和插画，标题不重复数字。路由切换时同步更新内容和操作，可按路由键重置动画。无数据或筛选无匹配用区域 Empty。

| key | code | 操作 |
|---|---|---|
| exception-403 | `"403"` | 返回可访问的首页，不暴露受限内容。确有授权流程时才补申请入口 |
| exception-404 | `"404"` | 返回有效首页或上级，避免回到失效地址 |
| exception-500 | `"500"` | 仅安全读取可刷新，此时 home.variant 为 secondary。省略 refresh 时 home.variant 为 primary，避免重放写请求 |

## 本地核对

在目标应用目录运行，`CLI` 指向 Skill 的 `scripts/resolve.mjs`。只核对这次用到的组合。对缺少组件或参数的旧版工程，保留已有可用调用并报告缺口。

```sh
node "$CLI" recipes account-center
node "$CLI" recipe profile-summary . --omit edit --data articles.json
node "$CLI" recipe article-list . --omit container
node "$CLI" recipe profile-aside . --omit team
node "$CLI" recipes account-settings
node "$CLI" recipe profile-editor . --omit avatar
node "$CLI" recipe notification-matrix . --data notices.json
node "$CLI" recipe result-success . --omit print
node "$CLI" recipe exception-500 . --omit refresh
```

`--data` 可选，仅传本地脱敏样本。`articles.json` 传完整文章统计，like 和 star 为非负整数。可选 total 必须等于数组长度。以下样本应得 2 篇、3 次获赞、1 次被收藏。

```json
{"total":2,"articles":[{"like":3,"star":0},{"like":0,"star":1}]}
```

`notices.json` 用消息类型映射渠道布尔值，各行渠道键集合一致。以下样本应得 2 行、2 个渠道、3 开 1 关。

```json
{"mention":{"inbox":true,"email":true},"todo":{"inbox":true,"email":false}}
```

CLI 不请求业务接口。落地后另验键盘焦点、窄屏滚动、深浅主题、草稿恢复、保存失败、权限变化及返回路径。
