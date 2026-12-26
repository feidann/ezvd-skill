# 个人页／个人中心 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `account-center`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/account/account-center.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

按[个人中心装配](../../module/account-result-recipes.md#个人中心)核对 `profile-summary`、`profile-content` 和可选的 `profile-aside`。

## 个人概览

上方按 [身份摘要](../../pattern/personal-profile-card.md) 组合头像、姓名、角色、签名、编辑入口。统计用 Metric plain、mini 和 labelPosition=bottom，分别展示文章、获赞、收藏。

主体使用 Card 和 Tabs。文章按 [内容列表](../../module/list-module/body/article-content.md) 阅读，应用和项目引用与搜索页相同的 [卡片装配](../../module/card-recipes.md)，无内容时用区域 Empty。右侧 Stack 顺序放擅长、常合作的人，前者用 Cluster 组织 Tag，后者通过 Card.extra 展示总数。

窄屏先主体再辅助卡，省略无数据的可选卡。核验统计与分类口径、长标签、头像回退、切换页签和编辑返回路径。
