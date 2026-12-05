# Design handoff

提供账号密码登录的新系统按[默认初始账号](system-design.html#initial-account)向 Luz-Dev 交接初始化规则、角色权限与登录入口，向 Luz-Ops 交接首次登录与改密的验收要求。

`HANDOFF.json` is optional. Create it only when the design will be implemented by another team or skill (normally Luz-Dev).

It must contain stable references to:

- pages by `P-*`, functions by `F-*` (in a Luz-Project the function is the project's `FN-001…` from `data/client/features.json`, never renumbered), navigation by `N-*`, components by `C-*` and actions by `A-*`;
- user and recovery journeys by `FL-*` and interface states by `S-*`;
- the interaction contract written in the architecture (system-design.html 架构的交互字段): page entry, goal, primary action, exit and five states; action feedback, confirmation and undo; entity lifecycles; state transitions; flow success ends — the implementation keeps every operation's entry → feedback → result → return;
- for agents, the run event table, the seven run states, the error copy table and the per-run caps from agent-design.html (运行状态, 运行时与可靠性); Luz-Dev implements them as described in its `references/agent-foundation.md` (SSE with `Last-Event-ID` resume, heartbeat, queue and concurrency limits, idempotency keys, retries and circuit breakers, checkpoints, cancel and rollback) and may not replace streaming with polling or whole responses;
- the functions of every screen, as stated in the system design: which columns a list has, the component list of each page, which functions stay at each narrow width, the action table (IDs, copy, enable and disable conditions, results, confirmation, undo, permissions);
- visual references, generated assets, and rights evidence by stable IDs; every visual value (colour, type, radius, shadow, icon shapes, spacing, grid, breakpoints, motion) reaches the implementation through the design token file of Luz-Design (`scripts/export_tokens.py`), never through this handoff;
- for the agent platform console (platform-console-design.html), the optional `platform` object: enabled `capabilities`, the `configBoundary` (what stays in the config file and is read-only in the console, what is edited in the console), and index entries `queuePolicies`, `schedules`, `alertPolicies`, `ruleSets`, `workflows`, `knowledgeBases`, `agentTeams` and `events`, each with a stable ID (`QP-`, `SCH-`, `ALP-`, `RS-`, `WF-`, `KB-`, `TM-`), status, version and a `definitionPath` to the full definition file under `99-delivery` (workflow graph JSON, rule set JSON, alert resume payload schema); the object is optional and every older handoff stays valid;
- content constraints and unresolved assumptions;
- known API or platform intentions without inventing backend behavior;
- the entrance table `entrances.json` for Luz-Design, next to the function list: one row per front-end function (`fn`, `name`, `type`, `category`, `entry`, `destination`, `freq`; format in `scripts/entrances_check.py --schema`), checked with `scripts/entrances_check.py` before the architecture is submitted for approval; Luz-Design lays the home page out from it and adds or removes no entrance;
- editable source files, actual exports, and verification evidence recorded in `99-delivery/MANIFEST.json`.

### 页面结构与控件

新编系统的 `luz-ui-requirements/2` 合同声明顶层 `page_structure_version: 2`。运行 `scripts/ui_requirements.py <合同> --require-module-details`，Design 读取带标记的合同执行同一校验。原先的第 1 版页面结构及旧合同仍能用原命令读取。

| 位置 | 写什么 |
|---|---|
| 顶层 `modules[]` | 每个业务模块有 `id, name, owner, object, outcome`，说明谁负责哪种对象、产出什么。每个功能用 `features[].module_id` 归属一次。跨模块只引用对方的业务事实。 |
| `modules[].data_objects[]` | 每个对象用合同内唯一的 `id`、业务名称 `name`、唯一标识字段名 `identity`、读写权限 `access` 和 `fields[]` 定义。逐字段写 `name, type, source, rule`。规则按需交代必填、缺失、值域、单位及更新时机，引用合同内对象用 `reference` 指向其编号，关系数量写入字段规则。只读外部信息或无业务数据的模块可列空数组，在 `data_note` 说明来源或原因。 |
| `journeys[].module_ids` | 列出实际参与流程的模块，包含各动作的所属模块。只读模块也可以参与。纯后台模块可在 `internal_flow` 写触发、输入、业务结果和失败处理，在 `non_ui_features` 留下没有页面的原因。 |
| `entries[]` 与 `pages[].title` | 每个入口写 `id, label, source, context, page_id, return_to`（编号、名称、来源、带入的对象或筛选、落地页、回程）。合同内跳转按钮作为入口时用 `source_action_id` 绑定真实动作。每页有可理解的名称 `title`。 |
| 业务标签和内层标签 | 同端、同角色共用一个 `entry_scope`。每页用 `tab_root_id` 指向直接所属的功能标签，标签根页指向自身。内层功能标签在自己的根页用 `parent_tab_id` 指明上层标签。每个根登记独立导航入口，将 `source_kind` 设为 `tab-navigation`，省略 `source_action_id`。通知、卡片和按钮都不能冒充用户选择标签。仅过滤同一列表的选项属于页面状态。 |
| 标签的功能清单 | 每个标签根页用 `tab_feature_ids` 列出可在本标签及其普通子页展示的功能编号。每项功能在同一工作区只归一个标签。逐页核对 `feature_ids` 和组件功能，按钮、只读卡、弹窗、“更多”菜单与空态入口均受此约束。当前任务确需的外部数据写入控件的数据来源，例如订单的收货地址。地址簿管理只在所属标签出现。 |
| 业务页首屏 | `title` 用于路由、合同与辅助技术识别。标签落地及下一级、详情、表单都从实际操作或业务内容开始，可在首个业务组内写识别对象所需的短标题，筛选与关键事实优先。页顶、页底禁放编码、校验码和说明文字，办理所需编号归业务字段。点「记忆」先见个人设置和开关。 |
| 工具栏归属 | 每个入口写明受控对象、用途、组内顺序和办理结果。同一结果集的搜索、下拉、查询和重置交为一个单行组。添加与配置集中到所属模块，同类动作同行，按主操作、辅助操作和配置排序。记录操作跟随记录。 |
| 列与字段的内容依据 | 写清表格列的业务用途、数据来源、格式、典型值、最长常用值及异常长值。指出同屏必看列、可放详情的次要信息及窄屏优先级。多行字段提供真实的代表性内容和计划预览行数。只有能帮助当前动作或判断且有来源的字段才进入默认列表。Design 负责按字号量宽。 |
| 动作的打开方式 | 为每个按钮写明原位、就近菜单、居中弹窗或所属业务内的独立页面。菜单和短弹窗是所在页的状态，交代打开、提交或确认、失败、关闭与焦点；独立页声明目标页面、进入权限、刷新或深链接、返回与草稿规则。见[入口层级](ui-standards.html#action-destinations)和[浮层与反馈](ui-standards.html#action-feedback)。 |
| 按钮组合 | 对会共享对象、模式、草稿或资源的动作交操作组合表。写动作编号、两个先后顺序、适用角色和状态、可叠加或互斥、可见结果、写入和退出。两方向与取消恢复进入现有旅程。见[按钮组合与状态](ui-standards.html#button-combinations)。 |
| 同一路由内的不同屏 | 向导或原生应用的两个屏幕可以共用同一 `route`。若各有独立任务、内容与回退，在各页给不同的 `view_key`，沿用各自的页面编号。同页筛选、错误或短确认用所在页的状态表达。 |
| `entries[].paths[]` | 每条分支有 `when, steps, result`。第一屏来自入口的 `page_id`。只阅读可用空步骤。每步写目标 `page_id` 和其一：本页按钮 `action_id`、`back: true` 或触发自动变化的 `event`。留在同页仍可记录错误或反馈；成功回已有页用 `history: "return"`，替换当前页用 `"replace"`，通常进入新页用默认 `"push"`。另一角色用独立入口，由业务流程衔接。 |
| `pages[].sections[]` | 按阅读顺序排列。每组有页内唯一的 `id`、说明这组用途的 `goal` 与有序的 `component_ids`。本页全部功能控件各归一组，组内第一个对象未必最重要。用 `pages[].focus` 说明该角色第一眼要认出的事实或动作。 |
| `components[]` | 每项有 `kind, label, interaction`，如按钮 button、链接 link、标签 tab、卡片 card、字段 input、选项 choice、文字 text、图片 image。按需要扩展 kind。用原有的 `purpose, behavior, data_contract, acceptance` 说明含义、数据来源、条件与验收。装饰样式由 Design 独立处理。相同行项或选项集合用可重复模板表达。 |
| `interaction` | `display` 是展示，`input` 是采集或选择，`action` 是带人去一个地方或触发办理。输入写 `required_when, validation`，选择再写 `options`（枚举或来源、选择数量、默认值、失效规则）。输入型控件可绑定即时动作。可操作控件在每个使用它的页面绑定本页的动作；纯展示项没有自己的动作。 |
| `actions[]` 与 `journeys[]` | 写执行者、前提、成功结果、失败、恢复与跨页目的地。以 `operation_id` 标识实际执行的业务写操作。同一端及角色只声明一次，行级控件用一个模板。流程在同一端及角色中使用一个标签栈。跨角色按可查的业务记录衔接，分别写各自的入口、结果和恢复。 |

本例中，预约详情先显示生效时间和办理状态，再给出“申请改期”入口。选时页按日期展示档期，提交后回原详情看结果。纯阅读公告可以只有一个只读组。页数、组数、卡片数、列数和标签数量随任务而定。运行 `py -X utf8 scripts/ui_requirements.py examples/booking-change.ui.json --module M-requests` 查看改期受理的功能、字段、页面内容组、控件、动作与跨人流程。模块视图直接读取同一合同。

例如收货一级页 `P-receipts` 的 `tab_root_id` 是自身，收货详情、扫码确认和结果都引用它。库存有自己的 `P-stock`。收货时查某条库存资料用本栈的只读详情或选择器，带着对象回当前步骤。校验会核对已声明的根、动作、路径、各角色旅程与重复操作标识。既有合同可继续按原字段读取，实际的控件、返回及恢复需用当前成品走查。

### 动作归属与业务规则

核对实际走法用 `py -X utf8 scripts/ui_requirements.py examples/booking-change.ui.json --entry E-customer-record`。结果按分支列经过的页面和不同页数，并按页给出真实的内容组、控件、首要信息和回程。`E-store-queue` 只统计门店一侧。来源列表在示例范围外，点击后的落地页是本次的第一页。

按[入口与内容分层](ui-standards.html#entry-ownership)归组。新建 `luz-ui-requirements/2` 合同用 `action_groups` 记录组编号 `id`、主入口页 `owner_page_id` 和归属功能 `feature_ids`。同端、同角色上下文的同一功能只归一组。独立的端或角色工作区在页面写 `entry_scope`，单一上下文可省略。一个设置页可承载多组。

每个动作的 `feature_id` 标识它执行或打开的功能。执行动作位于主入口页或由 `parent_page_id` 连到它的子页面。同一标签内的组外快捷入口的 `target_page_id` 指向主入口，组内可以继续导航到子页面。规则变更在所属功能的已确认规则处更新，引用其他功能规则时用 `rule_refs` 写其稳定功能编号。独立合同由 `features[].basis.ref` 指向规则原文。校验器核对归属、页面关系和引用，业务审阅核对两个编号是否实际描述同一操作。已有 `/1` 合同可按原版本复核。

有[数据底座与业务泳道](data-and-process-design.md)时，从已确认的功能编号关联步骤、规则、对象和页面。数据视图给权威来源、粒度、关系、生效与异常对账。流程视图给角色接手、触发、分支和结果证据。页面合同沿用已有入口、动作及对象字段；核查跨岗位用同一业务记录，失败和返回路径能在各自的工作区走通。

The approved editable source remains authoritative for UX intent: `01-system/04-system-design.html` (architecture: `01-system/03-system-architecture.html`), the complete UI package published for the visual and prototype stages (`<stage>-source.zip` beside the summary page, built in the linked Luz-Design session; sessions made before that keep `02-visual/visual-board.html` and `03-prototype/interactive-prototype.html`), and for devices `04-hardware/plan.json`. Implementation may add technical detail, but it must return to Luz System before changing a user-visible flow, permission rule, source claim, or hierarchy.

`handoff.schema.json` here is the master: Luz System produces the handoff and owns its schema. `Luz-Dev/contracts/handoff.schema.json` mirrors it and the two files are the same (Luz-Dev's `validate_skill_package.py` and its tests compare them). Change the schema here, then copy the file to Luz-Dev. Validate a handoff with Luz Dev `scripts/validate_handoff.py`.

Also hand over, in the files the client documents come from: `data/client/features.json` (functions, business logic, `acceptance`, `tags`, and hours only when explicitly requested) so Luz-Ops can map every acceptance item to test evidence; the client never receives HANDOFF.json or any HTML page, only the PDF and Excel Luz-Project builds from the data files.

## 项目功能说明

[系统功能设计规范](business-function-standards.html)是跨项目的参考目录。先读通用，再读已确认范围涉及的行业、使用端和管理端。逐项对照项目需求、已有页面、岗位制度、真实脱敏单据及调研结论。在状态根记参考章节、项目依据、采用或调整、排除和待确认项。参考章节发现的新能力先核对项目范围和验收条件。已确认的项目规则写入正式说明，未确认的决定写明负责人、影响和确认条件。

从项目已有的功能清单或本批 `features` 沿用稳定的 `FN-...`。有界面时同号关联入口表、页面、动作与结果。多个角色围绕同一单据交接时，用同一单号、权威状态及处理记录衔接。说明面向设计、开发和验收，系统架构、接口映射、存储与视觉规格分别进入相应开发说明。

| 阅读顺序 | 项目说明应写到的程度 |
|---|---|
| 项目范围与角色 | 一段说明本期为谁解决什么问题，列使用端、负责岗位、数据范围和纳入的业务对象。既有项目附说明变更影响的角色和原流程。 |
| 登录与岗位导航 | 有登录时，列真实登录方式、身份切换及登录后默认页。桌面左侧、移动底部等实际导航按高频任务和办理顺序列出；每个菜单写岗位、对象、专属功能和落地页。没有登录的场景从真实业务入口开始。 |
| Web 左栏与业务区 | 有左侧主导航时，在公共布局写明左栏固定占位，所有子页和业务浮层在右侧打开与滚动。页面说明写清操作在右侧打开的形态和返回位置。验收时切换菜单、直达子页、打开确认框并滚动长内容，核对左栏的位置和菜单可用性。 |
| 功能与逐页布局 | 按端、一级菜单、页面办理顺序列功能编号。由上到下写页面区域、筛选字段及形态、字段顺序、按钮、详情展示和结果。列出返回后保留的筛选、选择、滚动或草稿。涉及看板才写指标口径及明细入口。纯后台功能写触发、负责岗、结果和回查。 |
| 办理、权限及例外 | 用代表性记录走一遍发起、校验、接手、生效、回执和返回。列权限、单据状态、数据变化及其权威记录。对可发生的失败写原因提示、影响、交接以及安全的补救操作。 |
| 验收和变更 | 逐功能编号列操作者、条件、操作和可观察结果。有目标设备或正式外部身份依赖时列实测条件。范围、权限、动作或结果变化按 Project 变更流程登记，再同步原型、前后端说明及验收用例。 |

### 生成与登记

1. 对具体项目先运行 `project.py next <项目>` 与 `project.py context <项目> <阶段> --skill luz-system`，使用返回的项目根、状态根及实际输出路径。现行目录为 `docs/03-开发文档/01-功能说明.html`；旧商业矩阵仍登记 `docs/03-开发资料/01-功能说明.html` 时沿用该路径。迁移由 Project 的目录流程办理。
2. 商业项目在第二批 `design` 使用[实际批次输入](../../Luz-Project/references/commercial-project.md#执行)。在状态根的事实 JSON 填 `functional`、`features`、必要的 `business_rules` 和 `sources`。保留生成器要求的 `journey`、`permissions`、`states`、`exceptions`，按需补 `overview`、`navigation` 和逐页章节。运行 `project.py templates <项目> design` 绑定包括 `01` 在内的真实阅读模板，再用 `project.py build <项目> design --data <事实.json>` 同批生成四份说明。用 Project 的 `rules` 与 `specialist` 记录已读参考目录、适用章节、项目决定和自检结果。
3. 既有逐文件项目仍按原阶段办理。新编或实质调整时，按架构阶段的项目文档路径从项目事实生成同名阅读 HTML，依 Project 的[开发文档标准](../../Luz-Project/references/dev-documents.md#4-怎么生成)绑定模板并登记为阶段产物。已有效批准的版本继续沿用；有范围或规则变化依项目变更办理。没有明确项目上下文的独立咨询保存在独立会话。
4. 检查成品可离线打开、准确归档且模板输出哈希有效。逐端对照功能编号、主导航、页面、按钮、权限、状态和验收，再用脱敏记录复核一条主流程和适用的异常。规范里的样例名称和其他系统功能应在项目匹配过程中排除。制作源、参考取舍、检索证据和审批回执归状态根。
