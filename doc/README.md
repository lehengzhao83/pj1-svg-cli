# PJ1 Phase 2：插件实践与插件式重构

作者：赵乐恒（24301010014）。需求见 [phase_cli_2.md](../phase_cli_2.md)。同一公开仓库：[pj1-svg-cli](https://github.com/lehengzhao83/pj1-svg-cli)。Phase 1 标签 `final` 保持原位，Phase 2 最终版本使用 `p2`。开发及验证日期：2026-11-26。

## 运行与交付

需要 Node.js ≥22（验证使用 24）及 Git。安装：`npm ci`。

| 入口 | 用途 |
|---|---|
| `npm run cli` | 方式 A，组合根装配 stats、dir、box、star |
| `npm run cli -- --config plugins.config.json` | 方式 B，从配置装配同样的插件 |
| `npm run cli -- --no-plugins` | 仅内置能力，回归 Phase 1 |
| `npm run build` | 输出 dist；`node dist/main.js` 可直接运行 |
| `node dist/main.js --config dist/plugins.config.json` | 编译后的配置装配 |
| `npm run check` | 编译、行为测试、架构检查、双装配/基线对比、扩展构建 |
| `npm run test:vscode` | 本机真实 VSCode 扩展宿主测试和截图（需 VSCode） |
| `npm run metrics -- p2` | 从 git 的 final/p2 生成指标；打标签前参数用 HEAD |

VSCode 启动脚本默认使用已准备的隔离便携版本。其他机器设置环境变量 `PJ1_VSCODE_PATH` 为 Code.exe 的完整路径后运行；此取证脚本以 Windows 本机为目标，不作为 Linux CI 的必需步骤。所有 CLI 自动化及扩展纯解析测试都在通用检查中运行。

源码会话在 [transcript/](transcript/)；实际输出和取证位于 [../docs/evidence/](../docs/evidence/)。示例流程图仍见 examples。Phase 1 文档归档为 [phase1.md](phase1.md)。

## 第一部分：VSCode 扩展

### 启动和观察

先运行 `npm run build:extension`，再在项目根目录启动：
`code --new-window --extensionDevelopmentPath="<项目绝对路径>/vscode-extension" "<项目绝对路径>/vscode-extension/examples"`。
打开 example.svg，在 Explorer 查看右侧标记，在原生 Outline 展开 flow、点击 rect#start，编辑源码后观察刷新。若 VSCode 默认打开图片预览，请右键文件选择 Open With → Text Editor，或在工作区设置 editorAssociations 为 `{"*.svg":"default"}`。扩展不擅自修改用户的编辑器关联。也可将 vscode-extension 目录作为扩展开发目录打开，用 VSCode Extension Development Host 调试。

真实宿主测试先打开 JSON 文本，调用 VSCode 原生符号提供机制观察嵌套大纲，然后切换 SVG。测试与截图脚本为 scripts/test-vscode.mjs、vscode-extension/src/integration.ts。源码示例保留一个无 id 的 text，另有 notes.txt 和名为 folder.svg 的目录用于排除验证。

![SVG 标记和普通文件/目录对照](../docs/evidence/vscode-badge.png)

![原生 Outline 与定位](../docs/evidence/vscode-outline.png)

验证记录见 [vscode-tests.json](../docs/evidence/vscode-tests.json)。截图来自实际扩展宿主；没有使用作业提供的参考截图作为实现证据。

### 分工、注册与调用

VSCode 拥有 Explorer、文件事件、编辑器、原生 Outline、文档版本和导航行为。扩展 activate 创建两个提供者，把 registerFileDecorationProvider 和 registerDocumentSymbolProvider 返回的 Disposable 加入 context.subscriptions。界面需要标记或大纲时由 VSCode 回调提供者，扩展返回元数据；编辑后 VSCode 重新请求文档符号，卸载时宿主释放注册。

SvgFileDecorationProvider 先检查 .svg 后缀，再经 workspace.fs.stat 确认普通文件，返回 badge `[]`。目录、符号链接和非 SVG 文件不装饰；不写文件，也不重命名。SvgOutlineProvider 将 OutlineParser 的树适配成 DocumentSymbol；range 覆盖整个元素，selectionRange 覆盖起始标签名，点击时定位源码。XML 不完整、标签不配对等错误返回空数组。

接口依据：[VSCode 官方 API](https://code.visualstudio.com/api/references/vscode-api)、[程序化语言功能](https://code.visualstudio.com/api/language-extensions/programmatic-language-features)。

### Decorator、Adapter 与复用评估

文件装饰在效果上属于为既有对象附加显示信息，但不是经典 GoF Decorator 对象包裹链：提供者并不实现和文件相同的接口，也不持有文件组件并转发其读写。这里是宿主查询提供者、再组合界面元数据。CLI TreeDecorator 则顺序组合标签，仍是元数据管线，而非递归包装组件。

SvgOutlineProvider 是 Adapter：源接口是 OutlineParser 的树和字符偏移，目标接口是 VSCode DocumentSymbol，适配器利用 document.positionAt 转换为 Range。目录访问的 Adapter 见后文。

Phase 1 的几何模型会为缺 id 的节点分配 id，且只接受六种图形与限定属性，缺少源码位置；直接复用会改变“无 id”显示并拒绝合法但不在 CLI 子集内的 SVG。故大纲使用独立的 saxes 解析器保留源位置，不复用 CLI 的严格图形解码。遍历思想、Composite 层级和错误原子性可复用；领域图形对象不强行跨进编辑器语法树。扩展 out 构建产物不计入 CLI 指标。

## 第二部分：框架架构

### 重构前后

Phase 1 架构：[architecture.puml](architecture.puml) / [组件图](architecture.svg)。

![Phase 1](architecture.svg)

![Phase 2](architecture-p2.svg)

Phase 2 源码：[architecture-p2.puml](architecture-p2.puml)。内核依赖扩展契约，具体插件向内依赖公共领域抽象；host 是唯一组装位置。src/builtins 是可注册的六种图形与既有命令实现，src/plugins 下各目录是独立插件包。src/extensions 是扩展契约及注册机制；src/host 是加载、校验及装配；CLI、应用、历史、领域及 IO 仍按职责分离。

内核不导入 host、builtins 或任何具体可选插件。插件不导入宿主、不导入其他插件包，不直接使用内置命令表。Node 文件系统只出现在适配器和加载侧。scripts/check-architecture.ts 检查方向、一类一文件及无 switch 分派。插件目录的 index.ts 只重新导出同名类文件，不放类实现。

### 扩展点清单与契约

| 接口（内核侧） | 调用位置 | 实现 | 无可选插件时 | 契约失败处理 |
|---|---|---|---|---|
| extensions/ShapeProvider.ts：create/import/restore | domain/ShapeFactory.create/import/restore；SvgCodec.decode 后序恢复 | builtins/BuiltinShapeProvider、box/BoxProvider | 六种内置类型正常；box 创建报 unknown shape type；读回 data-kind 降级为 g | 注册缺少方法拒绝；构造/恢复抛错使 create/read 整体失败 |
| extensions/Command.ts：名称、help、execute | cli/CommandRouter.run，builtins/BuiltinCommands.help | BuiltinCommand、StatsCommand、DirCommand | 原有命令；stats/dir 报 unknown command，不显示插件 help | 同名拒绝；异常转单行 error；读命令不得调用编辑 API 改历史 |
| extensions/TreeDecorator.ts：decorate | cli/TreeRenderer.tree → ExtensionRegistry.suffix | BoxTypeLabel、ModifiedStar | 空后缀，Phase 1 tree 逐字节不变 | 注册缺少方法拒绝；回调异常转 error，不提交文档修改 |
| extensions/AttributeHandler.ts：handles/apply | commands/SetCommand.apply → ExtensionRegistry.set | BoxAttributes | 回退 Phase 1 白名单 | 多重命中拒绝；handles 用克隆查询；apply 抛错不回退，整条命令回滚 |

注册还检查 name 和必要回调。同类名重复报 `error: duplicate registration: <category>/<name>`；无效对象报 invalid extension contract，由 installer 包装为激活失败。插件作为可信扩展遵守契约；这不是恶意 JavaScript 沙箱，不能阻止插件绕过 API 访问进程或改变自己的私有状态。

### 两种装配与配置格式

方式 A：src/host/CodeAssembly.ts 直接构造插件，调用 PluginInstaller.install，提供与 package.json 一致的 contributes。方式 B：PluginLoader 从配置目录解析模块，再实例化默认导出，读取相邻 package.json 的 contributes，调用同一 installer。没有具体包名映射表。

配置根对象必须包含 plugins 数组；各项含非空 module，可含布尔 enabled 和 options。enabled:false 完全跳过。相对路径相对配置所在目录，绝对路径原样解析；包名按 createRequire 的模块规则解析。可使用入口文件，或含 package.json 的目录。TypeScript 源入口通过 tsx 启动；构建脚本复制清单并生成使用 .js 的 dist/plugins.config.json。

options 不解释，原样作为 activate 的第二参数。装入次序为数组顺序。默认导出可为插件类（无参构造）或插件实例。contributes 的 shapes/commands/decorators/attributes 缺省为空，比较各类名称集合，顺序不影响清单相等性；执行及装饰次序仍按注册顺序。

每个插件在独立暂存注册表激活。成功后比较清单，检查和已生效表的重复，再一次合并。失败丢弃暂存项，保留此前插件，继续后续项。模块不存在、无默认导出、清单不符和激活/求值失败分别使用要求中的四种 error。配置语法/结构失败输出 invalid plugin config，以默认内置能力启动。依赖模块缺失不会误报为顶层模块不存在。

### 命令插件与目录 Adapter

StatsCommand 遍历文档先序，叶子用 Map 按首次出现顺序计数；g 和 box 只增加容器数，box 的内部叶子继续计数。空文档输出 `(total 0, containers 0)`。统计没有编辑命令或 IO 屏障。

DirCommand 是适配器客户端，ports/DirectoryReader 是目标接口（cwd/list），NodeDirectoryReader 是 Adapter，把 Node process.cwd/readdirSync 的结果转换为 DirectoryEntry。Node 文件系统是被适配者。宿主将同一目录服务注入插件上下文，因此 A/B 使用相同的接口、命令和适配器。独立测试可以传入不访问磁盘的替身。

目录在前、普通文件随后，组内按 JS 字符串码元升序稳定排序；包含隐藏项。符号链接和其他特殊项以 [LINK] 排在最后，不遍历其目标。标记与名称之间是两个空格。空目录、读目录失败、参数错误均有明确输出。read/save 不改变 cwd；成功或失败的 dir 不改文档、基线或历史。

## ADR

### ADR-001：属性处理器采用显式对象、单命中与文档事务

初始 shapeId-only 接口无法表达处理器的访问边界。改为 handles(Shape, attribute)、apply(Shape, attribute, value, SvgDocument)，仅使用公开对象接口。handles 接收克隆，必须纯查询。零命中回退原白名单；多于一个命中报 ambiguous attribute handler，拒绝执行，不选隐式优先级。

SetCommand 沿用 EditCommand 的工作副本和前后快照，因此修改多个部件仍为一个 undo 单元。处理器部分修改后抛错时丢弃工作文档，不更新 undo/redo；不得转入默认 setter。测试覆盖失败、重入冲突及成功的 undo/redo。

### ADR-002：box 子树与读回

Box 继承 Group，必要部件为 id-rect（rect）与 id-label（text），默认文字偏移 (20,35)、矩形 fill=#4a90d9。创建通过上下文构造基本图形，SvgDocument.add 检查整棵新树 id，冲突无残留。可嵌套其他图形或 box。

保存为普通 g + data-kind=box。读入先构造完整子树，再由已注册 provider.restore 后序恢复 Box。未装插件则保留普通 g 结构；缺部件或部件类型错误拒绝整个 read，重复 id 也拒绝。模板必需部件禁止任何会摘除它们的普通命令（删除、移动归属、分组，包括先摘后插的重排）。移动/缩放 box 本身以及修改部件属性不破坏结构。ungroup 对 box 始终报 cannot ungroup composite shape。

### ADR-003：dirty 以内容为准、向祖先传播

Editor 在 init/read/save 成功时保留基线。init 的空画布视为干净，新节点立即标星。ModifiedStar 实例把基线指纹和 id→子树指纹存在私有字段；不使用模块变量。比较属性、文本、子树与画布尺寸；后代变化、删除或顺序改变使祖先及根标星。undo 回到保存内容时星号消失，redo 后重新出现。失败 IO 不改变基线。

装饰器按注册顺序拼接；默认 box-type-label 在 modified-star 之前，输出 `g#n (box) *`。二者互不导入；无标签时后缀为空。采用内容语义的代价是计算指纹需要遍历子树，课程规模下优先可解释性；大图可缓存版本。

### ADR-004：暂存注册和激活后清单校验

只有 activate 成功、清单集合一致且无重名才提交。两种装配不绕过该路径。加载器属于宿主；内核只认识扩展接口。默认保留内置能力，任何可选插件失败不使 REPL 退出。一个插件的副作用必须限定在其 API/实例内；框架能撤销注册和编辑文档，不能回滚插件自行发起的外部 IO。

## AI 协作、迭代记录与一致性自查

本次由用户要求继续 Phase 2，AI 根据本地完整要求推进。实际关键检查如下：

1. 原工作路径不存在，找到桌面的 Phase 2 材料后从同一仓库 clone，不重建 Phase 1 历史或移动 final。
2. 将原工厂与命令名表移到 builtins，补充公开注册契约。回归通过并不充分：新增 box 测试暴露 Router 仍走旧命令表，导致属性和标签未调用；独立提交修正为注册表分发，之后再次跑完整双装配测试。
3. 发现把插件类直接放 index.ts 违反“一类一同名文件”，改为类文件 + 纯重新导出的入口，并用架构脚本核验。
4. 针对只检查正常路径的不足，加入清单不符、激活部分注册后抛错、重复注册回滚、属性部分修改失败，以及目录访问替身/真实适配器测试。
5. 本机 VSCode 安装版被版本更新互斥锁阻挡；不改动或终止现有更新，改用隔离便携版本取证。截图和 JSON 验证记录随源码提交。
6. A/B 会话在固定临时目录执行，日志写到目录外；对比真实 final 的源码输出，避免把两份重构后的输出一致误当成兼容性证明。
7. 指标由脚本读取 Git 历史产生，非手填；测试、VSCode 扩展和构建依赖不混入 CLI 增量。

模块实际划分与上述方案一致；src/host 包含装配、加载及失败处理，插件目录各自独立；接口位于内核侧。审查命令：`npm run check:architecture`。抽样：SetCommand 仅引用扩展注册机制及领域；DirCommand 只引用目录接口；BoxPlugin 不导入宿主或内置命令；ModifiedStar 不导入 box；PluginLoader 不引用任何具体插件。

OCP 提交差异证据见 [ocp-diffs.json](../docs/evidence/ocp-diffs.json)，由 scripts/verify-ocp.ts 读取真实提交，并先检查插件路径存在再断言内核/既有插件差异为空。包含 code-box、config-box、命令插件和标签的接入提交。代码 A 的改动局限于新插件和 CodeAssembly；配置 B 的已有运行源码差异为零。

## 功能完整性与质量保证

本地通过严格编译、92 项单元/集成行为测试、架构检查、三套 A/B 会话逐字节比较及 final 兼容性比较。检查命令为 `npm run check`。原 Phase 1 的行为断言未删改，只把测试装配改为显式注入内置实现。会话输出见 docs/evidence；VSCode 真实宿主测试另有 API 断言和截图记录。

覆盖四扩展点的注册、调用和无可选扩展回退；box 正常/缺陷读回、部件冲突与结构保护；属性冲突及事务；标签保存/编辑/撤销状态机；dir 测试替身、临时磁盘、隐藏项、排序、失败以及未初始化场景。配置测试包括四类失败、重复注册、清单回滚和关闭插件。公开 CI 在 Windows/Ubuntu 上运行通用检查，状态以 Actions 为准。

### 指标及局限

指标在 [../docs/metrics/](../docs/metrics/)：files.json 提供历史文件清单、角色与行数，summary.json 给出内核/装配/插件三类总量和圈复杂度增量，vscode.json 单列扩展。生成器为 scripts/metrics.ts，读取 git show final 与指定 ref，按 TypeScript AST 统计函数基数及 if、循环、catch、case、三目、短路运算。该计数是一致的项目内比较口径，不等同于任意第三方工具的全部规则。

CLI SVG 子集边界仍与 Phase 1 一致，仅新增 data-kind 恢复机制；不宣称全 SVG 兼容。历史仍采用全量快照，dirty 指纹也非大规模优化实现。插件为可信本地代码，注册事务不提供恶意代码隔离。图形扩展可调用公开构造服务；本阶段未提供 npm 包发布或第三方插件兼容认证。
