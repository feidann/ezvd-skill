# 项目主题

每个业务项目持有一套主题。默认目录为工作区 output 下的应用根目录。使用项目里已授权的组件、样式、图标 npm 包，无需组件仓库。已有项目沿用其主题及作用域，未经要求不改造旧工程。内部预览和品牌包不随 Skill 分发。

## 风格问答

新建主题按[风格决策](../../../assets/design-principles.md#风格决策)提取已知值。用 `node "$SKILL_ROOT/scripts/resolve.mjs" theme plan [风格参数]` 只读检查，无需项目目录。仅传已知项。用户要求直接生成、不提问、全部交由 AI 选择或环境不可交互时加 `--skip`，保留已知值。只委托某一项时省去该题。

- `values` 为已知参数，`questions` 为尚需确认的问题。列表为空直接继续。否则优先一次调用当前宿主可用的结构化问答工具，每个 id 对应一题，使用返回的 title 和选项 label。只向用户展示自然语言。最多三题，每题至多三个固定选项，不标推荐、默认或优先级，不暗示哪一项更好。
- 模式只有浅色、深色。密度可简述实际字号、间距及圆角，已单独指定的属性保持不变。主色和密度允许自由描述，优先使用工具自带的输入框，没有输入框时才可追加一个开放入口。工具不可用或强制标注推荐时在一条消息内列出相同问题，允许直接回复色值或描述。问答发生在生成对话中，不写入业务页面。
- 等待用户作答，不把预选或等待时间当成选择。按选项 value 或自由描述合并到已有参数，保留未被修改的明确要求。只问一轮，用户跳过的项留空。需求未变时后续页面复用结果。
- 例如 `theme plan --mode dark --radius large` 只问主色、密度。选紧凑后保留大圆角。主色可接受自定义色名或 HEX，密度可同时描述间距、圆角或阴影。

## 主题参数

`theme plan` 和 `theme init <目录>` 使用同一组风格参数。CLI 接收结构化值，由 AI 解读自然语言和参考图。选项顺序不影响结果。

| 参数 | 取值与映射 |
|---|---|
| `--mode` | light、dark。与主色独立 |
| `--primary` | 科技蓝 blue、青绿色 teal、活力橙 orange。自定义回答可用已支持的色名或带引号的三位、六位 HEX。精确色值作为主色第 6 级，交互色与图表色阶联动，状态色独立 |
| `--density` | 紧凑 compact、标准 comfortable、宽松 spacious。依次搭配 tight / small、normal / normal、relaxed / large 的间距与圆角 |
| `--spacing` | tight、normal、relaxed。只改空间尺度和相关布局间距 |
| `--radius` | square、small、normal、large。分别对应 0、4、12、16px 面板圆角，联动控件与菜单 |
| `--elevation` | flat、subtle、elevated。控制表面阴影，保留键盘焦点与边框 |

间距、圆角与阴影不单独出题。若指定精确值超出档位，在项目 custom.css 通过已有 Token 表达差异。没有指定的维度沿用母版或所选密度的联动值。跳过全部问题且无已知值时直接使用原浅色母版。所有初始参数写入 base.css，随工程交付本地 src/theme、实际档位与重建方式。

## 调整已有项目

- 先区分全局密度、单一属性和局部需求。整体太紧时从当前档位放宽一档，太松时收紧一档。先检查 base.css、custom.css 及实际计算样式，不把已有定制强行重置。已经在边界时根据实际需要细调本地变量，保持可读性。
- 在项目目录运行 `node "$SKILL_ROOT/scripts/resolve.mjs" theme density . comfortable`。compact、comfortable、spacious 三档的默认控件高度依次为 28、32、36px，正文字号为 12、14、16px，布局间距为 12、16、20px。调整命令联动覆盖控件尺寸、字体、行高、图标、行与字段间距及空间尺度，保留已有圆角和阴影。核对实际表格、表单和容器各层间距及换行。
- 命令只更新工程 src/theme/custom.css 末尾的密度区块，保留之前的其他覆盖。用 `theme density . reset` 移除这段覆盖，恢复切换前的配置。整份导入会替换所有覆盖，需保留密度时先导入再应用档位。离线产物需重新构建。
- 只改字号或颜色时只调整对应本地 Token，保留无关覆盖。仅指定区域时使用局部作用域或公开尺寸选项。不要通过全局密度修正列宽、内容分配或数据错误。

## 首次接入 Umi 4

1. 在已有 package.json 的项目根目录执行与用户需求相符的一条命令。SKILL_ROOT 指向本 Skill 根目录。命令只补缺失文件，保留已有 custom.css，遇到不同的同名模块时先检查并合并。

```sh
# 跳过问答且无已知值
node "$SKILL_ROOT/scripts/resolve.mjs" theme init .
# 橙色主色、浅色界面
node "$SKILL_ROOT/scripts/resolve.mjs" theme init . --primary orange --mode light
# 指定品牌色、深色界面、紧凑排版、大圆角、扁平阴影
node "$SKILL_ROOT/scripts/resolve.mjs" theme init . --primary '#ff7312' --mode dark --density compact --radius large --elevation flat
```

2. 用工程包管理器安装开发依赖 css-tree@3.2.1 和 fflate@0.8.3。TypeScript 配置需提供 Node 类型。业务依赖为 React、React DOM、@easyv/theme-variables-react、@easyv/theme-variables-styles 和 @easyv/react-icons。按目标项目授权配置安装，凭据不写入 Skill、源码或提交记录。
3. 在生效的 Umi 配置 plugins 数组追加 `require.resolve('./scripts/project-theme.cjs')`。路径从配置文件所在位置解析，config/config.ts 对应 `../scripts/project-theme.cjs`。保留原有插件。脚本只在 development 注册本机开发中间件，正式部署只交付构建产物。
4. [AppLayout](../app-layout.tsx) 与[布局样式](../app-layout.css) 放在 src/layouts 下。已有外壳只复用所需的入口，保持开发环境条件加载。将下面的装配合入根布局。独立全屏应用给 body 同步主题以覆盖挂载在外面的弹层，嵌入式应用沿用宿主边界。

```tsx
import { useEffect, type ReactNode } from 'react';
import { UiTheme } from '@easyv/theme-variables-react';
import { projectTheme } from '../theme';
import './app-layout.css';

export function ProjectScope({ children }: { children: ReactNode }) {
  useEffect(() => {
    const old = document.body.dataset.uiTheme;
    document.body.dataset.uiTheme = projectTheme;
    return () => {
      if (old === undefined) delete document.body.dataset.uiTheme;
      else document.body.dataset.uiTheme = old;
    };
  }, []);
  return <UiTheme name={projectTheme}>{children}</UiTheme>;
}
```

5. 用 ProjectScope 包裹一次应用外壳。运行 `node "$SKILL_ROOT/scripts/resolve.mjs" theme .` 核对公开导出、文件和依赖。该检查不替代下方运行验证。

## 替换与交付

- 通过 localhost 或 127.0.0.1 打开本地开发页面。右上角下载的 CSS 模板以工程 base.css 的变量名生成，值为空。填入需要改变的值后上传。一次上传整体替换 custom.css，未填项来自 base.css，旧覆盖不会累积。无需按名称管理多份主题。
- 也可以在应用根目录运行 `node scripts/project-theme.cjs /path/to/brand.css`。Skill 的 `node "$SKILL_ROOT/scripts/resolve.mjs" theme import . /path/to/brand.css` 调用同一个写入器。非 Umi 项目可直接用工程命令，无需更换框架。
- CSS 只允许一个 data-ui-theme 标识和已知的 --ui-* 变量。JSON 支持 tokens 对象，或 id 和 cssText。ZIP 根目录只放 theme.css 与 theme.json，清单含 formatVersion 为 1、id 与选择器一致、css 为 theme.css。单文件上限 512 KB，ZIP 上限 1 MB。解析失败、空覆盖、外部资源、未知变量或循环引用会拒绝写入。通过后统一生成 project 作用域的 CSS，原始压缩包不进入应用。
- 先在未上传时核对主色、按钮文字、侧栏选中态、图表和明暗模式。验证热更新、同名替换、无效文件保留上次结果、新浏览器会话和生产构建。核对关键组件的实际计算样式。生产页面没有上传菜单和写入服务。使用 Git 或完整工程交付 src/theme、scripts/project-theme.cjs、布局、依赖和配置。其他设备需要同步工程或访问重新部署后的站点。
