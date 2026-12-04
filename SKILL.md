---
name: luz-system
description: 用于系统架构、数据底座、业务逻辑与泳道、功能拆解、UI 功能框架或现场硬件方案。明确系统边界、模块职责、数据归属、岗位交接、状态和异常，再定义各端入口与逐页内容。先用 scripts/context.py 读任务规则卡。System 交逻辑设计，视觉和原型归 Luz-Design，产品代码与技术实现归 Luz-Dev。
---

# Luz 系统

把需求写成可检查的业务模块、数据、角色权限、动作、状态与页面路径。System 负责系统框架、业务逻辑和 UI 功能框架的评审与交接。按[交接分工](../Luz-Design/docs/workflow/ui-ownership.md)把界面功能合同交给 Luz-Design，把已批准的业务规则交给 Luz-Dev。System 的 HTML 是逻辑评审材料，供确认与验收追溯。

用户只有一个想法时，先读 `context.py business-discovery`，从一件事的开始、办理、结果与恢复推导候选模块。做界面功能设计时，同读这张卡，按[页面模块与控件](references/system-design.html#page-structure)逐页确定内容、动作、主次与上下顺序。在业务方确认范围后进入正式会话。可运行[预约改期合同示例](examples/booking-change.ui.json)，参考[功能清单设计](references/function-list-design.html)。

## 调用协议

商业系统按岗位列出模块与控件。每项功能记录入口、查询维度、业务对象、可执行动作、生效条件、关联记录和验证结果。第二批确认前确定原型操作范围，以及依赖实物或外部服务的验收条件。仓储系统中的商品、库存、收货上架、拣货发运各有独立入口，单据与库存流水通过单号关联。

系统设计必须同读[系统功能设计规范](references/business-function-standards.html)。它是跨项目的业务参考目录。先核对[通用](references/business-function-standards.html#common)，再按范围选择[传统软件](references/business-function-standards.html#category-traditional)、[智能体](references/business-function-standards.html#category-agents)、[工业软件](references/business-function-standards.html#category-industrial)、[办公软件](references/business-function-standards.html#category-office)中适用的业务与管理端章节。参考目录用于找出候选能力、核对模块分工和检查遗漏。项目范围来自已确认的需求、岗位权限、业务资料及现有系统。自管账号密码的登录方案核对显示与隐藏密码、记住密码及找回的适用条件。

有具体项目的功能设计或实质调整时，读 `context.py project-function-spec`，按[项目功能说明](references/handoff.md#项目功能说明)生成项目自己的 `01-功能说明.html`。Luz-Project 决定阶段、归档和审批，Luz-Design 提供阅读 HTML 模板。先用 `project.py next` 和 `context` 读取准确输出路径。现行矩阵归档到 `docs/03-开发文档/`，仍按旧商业矩阵运行的项目按其登记路径使用 `docs/03-开发资料/`。商业项目在 `design` 阶段和其余三份开发说明同批生成及确认。功能编号、入口、状态和验收结果与前后端说明、原型及用例对齐。

维护这份参考规范时，只交付一个可离线打开的 HTML。标题后直接进入分类，三级页签用不同的圆角底色标明选中项。可用页签一同置顶，窄屏保持单行横滑，页内跳转避开置顶导航。长页提供回到顶部。操作示例只保留可点按的按钮和短动效。调研依据归档在制作记录。文字及焦点状态禁用矩形描边和下划线，用独立标记保留键盘可见性。

传统软件按「用户端」和「管理端」分别写实际页面、导航和任务顺序。用户端面向顾客、会员或经办岗位。订餐用户端从门店、点餐、我的订单、我的四个入口开始。我的订单管进度、付款、历史和售后，我的管资料、会员权益、积分和优惠券。管理端按岗位分开订单管理、桌台服务、厨房备餐、会员管理、优惠券和营销管理。用原单号核对制作交付、付款退款、积分变化和券核销恢复。后台读 `context.py admin-business`，先核对通用用户、权限和记录，再用日常待办、实际记录和使用数据为各岗位确定菜单顺序。

普通自营电商后台用工作台、订单管理、客户管理、商品库存、营销管理、店铺设置六个一级菜单作为起点。客户管理下办理会员等级和积分。核对成熟开源项目的菜单源码和实际订单页。支付记录归原订单，退换与退款归售后，经营统计归工作台，支付方式及员工权限归店铺设置。有平台分账、商家打款和渠道资金差异处理时，按实际办理岗位与支付渠道单独定义结算模块。会计处理按已确认的财务系统范围办理。

设计[合同管理](references/business-function-standards.html#contracts)时读 `context.py contract-management`，按合同传签台账、合同传签、合同列表、催缴函列表、合同模板确定经办入口。逐笔核对合同编号、发出版本和传签批次，分别记录内部办结、签署、归档和生效。催缴从财务确认的逾期未结明细发起，函件留发出时内容、送达回执和跟进记录，结案以实收核销或获准撤函为依据。

设计[财务](references/business-function-standards.html#finance)时读 `context.py finance-business`。一级菜单用工作台、审批中心、往来收付、报销与票据、报价管理、账务管理。应收、应付、收付款在往来收付切换，对账、凭证、预算、资产、关账和报表从账务管理进入。报价、报销、付款及账务例外在同一审批待办按类型办理。接入上游时按原单号和审批轮次交接。票据核对原件、字段、重复及查验结果，付款回执、对账与核销按各自原记录查证。

做多端或组合业务时读 `context.py login-navigation-ownership`。每个系统从[登录后导航与办理归属](references/business-function-standards.html#post-login-ownership)开始，给使用端、现场岗和管理端分别列登录成功后的默认页、主导航位置、菜单顺序和专属功能。按主对象给各区定职责。对创建、编辑、取消、审批、发布等动作，逐条确认唯一办理入口、负责岗位和结果记录。其他区域可展示必要摘要并带编号打开原入口。跨区写清接手条件、传递字段、回执和失败后从哪里恢复。逐系统用成熟产品手册与实际办理记录核对，有不同做法时记适用场景和项目选择。

优化现有系统时逐端核对一级菜单、工作台、原单和异常接手。同一业务对象连续办理的步骤归到同一入口，常用子页从页内进入。不同岗位独立办理的对象沿用各自入口，例如订餐订单、桌台服务和厨房备餐。每个系统至少用一条经办异常和一条管理处置路径检查状态、权限、回执与返回。工作台的指标直接定位具名明细或正式处理页。

导航同层使用同一命名粒度。面向传统软件实际用户的页签用「用户端」，其他经办页签用「业务端」，后台统一用「管理端」。一级菜单优先用四字业务名，同类入口沿用同一术语。工作台、首页、我的等惯用短名及已确认的固定称谓可例外。名称应指向实际办理对象，手机上保持完整易读。

设计页面时同读 `context.py page-layout-reference`。先排登录与身份验证，再按真实岗位的办理顺序排主菜单及子功能。逐页从上到下列区域、控件、文字、图标、图片或图表，以及状态和动效的触发。对可展开或切换的内容，标明[展示形态](references/business-function-standards.html#interaction-forms)、打开位置、关闭或返回落点，以及保留的内容。实际视觉及组件取用交给 Luz-Design。

用有序列表写逐页排版。每条写区域、展示形态、可见数据、按钮和点击后的反馈。先写页头与主操作，再逐个列筛选项及控件形态，按从左到右写结果字段与行操作，最后写详情、校验、确认和回程。头像、图片或图表写具体形态及位置。列表、详情、表单和工作台按真实对象记录数据权限，写清谁能看、谁能更改、何时生效及哪些历史字段保留。

需要集中追踪指标和待办的后台与数据经办岗位读 `context.py data-workbench`。这类后台首位给数据工作台，数据经办岗在授权的岗位入口查看待办、异常和关联单据。跨组织分析再选经营分析或驾驶舱。买家、顾客、预约者和普通会员从本人任务与记录开始，混合系统按岗位显示入口。按[工作台页面顺序](references/business-function-standards.html#workbench-layout)写可复算的口径、范围与单位、排除、零与缺数处理、负责人、数据截止以及下钻继承的筛选与权限。指标、明细、导出和源单做同口径核对。图表选型与交互同读 Luz-Design 的 `references/visual-design.html` 图表章节和 `references/design/component-catalog.html#rules-charts`。

有显式 Project 上下文时先读 `project.py next` 与 `project.py context <项目> <阶段> --skill luz-system`。System 主持商业项目的范围和设计两批，详见[商业项目](WORKFLOW.md#商业项目)。独立设计由本会话审批，既有项目沿用创建时的矩阵。

每个用户入口按[从入口推到实际页面](references/system-design.html#entry-pages)交可走查路径。各页只承担一个主要职责，同一端与角色中的同一业务动作有一个正式办理位置。每个业务标签（含内层标签）先列出专属功能。根页和子页只呈现本标签功能，按钮、卡片、业务事件与返回均留在本标签。切换只经用户主动操作标签导航，跨角色交接通过业务记录。运行 `ui_requirements.py <合同> --entry <入口编号>` 可展开页面、内容与标签归属。

同一页面中会连续作用于同一对象、视图或草稿的动作，按[按钮组合与状态](references/ui-standards.html#button-combinations)写状态转换和验收。交接同时说明两个操作顺序、可共存或互斥的条件、禁用理由、取消与退出时保留的数据。显示状态与业务状态分别确定归属。

商业系统先核对[成熟系统与界面取证](references/system-design.html#research-evidence)，再完成角色和功能、[架构视图与部署](references/system-design.html#architecture-views)、[业务逻辑与结果](references/system-design.html#business-logic)。功能编号连接入口、规则、接口、状态、数据与验收结果。仓储的完整示例与检查表见[系统设计规范](references/handbooks/系统设计规范.pdf)。

按[逐模块设计与经验](references/system-design.html#module-sheet)选真实业务记录，推演触发、角色、数据归属、状态、异常及回程，再写模块功能、业务数据、页面布局、交互和完整流程。开始用 `experience.py search <模块名> <问题>` 查判断和适用条件，按证据缺口调用 Luz-Crawl。结束用 `experience.py note` 记录证据、适用范围、出错时怎样识别和复核。同一条经验沿用原键。写进规范的经验用 `--codified` 标明章节，再用相近问题搜索验明可复用。会话简报记录采纳、修正及留给后续复核的判断。

按 [WORKFLOW.md](WORKFLOW.md) 执行。项目任务接入[项目流程](../Luz-Project/references/skill-architecture.md)，需要的阶段质量规则用 `quality_rules.py list --owner luz-system --stage <阶段>` 选取。

1. `py -X utf8 scripts/context.py list` 选类型，`scripts/context.py <类型> [<类型> …]` 读所选规则卡。按手册用 `new_session.py` 建独立会话，有显式项目上下文时传 `--project <状态根>`。
2. 按[阶段依据](../Luz-Crawl/references/evidence-policy.md)和[调用方法](../Luz-Crawl/references/preflight.md)运行 `crawl_preflight.py run --caller luz-system`。本地依据登记后 `check`。联网依据读正文、`conclude` 后 `check`。
3. 按手册为该阶段和准确产出路径绑定 Design 模板。使用对应生成器登记哈希，运行 `validate_session.py --strict-production` 与 Design 的 `check_document.py`，再实看桌面与 390 px 手机。硬件清单另用 `hw_build.py`。
4. 独立会话按[审批](WORKFLOW.md#审批)逐个确认模块范围、架构、系统设计、视觉、原型和硬件清单。独立会话批准绑定文件哈希。平台销售演示可按手册在生成前取得单次授权，各阶段照常产出和复核。
5. `experience.py note` 写入或确认实践，BRIEF 写“采用的规则”和“本次沉淀”，`publish.py` 在阶段条件满足后发布。正式成果按[文档验收](../Luz-Design/docs/workflow/document-evidence.md)复核。

## 从业务到系统与界面

1. **定业务闭环。** 根据原始资料确认目标、范围、岗位、触发、交付以及例外。按同类系统寻找问题和可选做法，再交业务方确认实际规则。
2. **拆模块和数据。** 列能力、权威对象和功能闭环。需要明确数据归属、跨系统流转、指标或追溯时读 `context.py data-foundation`，用[数据底座 3D 组件](template/data-foundation.html)评审来源、关联粒度、关键字段及对账。
3. **逐步拆逻辑。** 有状态转换或跨岗交接时读 `context.py business-process`，用[业务流程 HTML 组件](template/business-process.html)核对权限、主线、分支、停留点、接手与恢复。两份组件按[配置方式](references/data-and-process-design.md#复用组件)装入实际业务数据，同一流程引用相同的功能和数据对象。设计产品内的可视化编排器使用 `workflow-canvas`。
4. **推导 UI 并交接。** 从各岗位真正的办理入口推出页面顺序、每屏功能、数据、反馈和返回。用同一编号把需求、业务规则和验收例接到 UI 合同。细节见[数据底座与业务流程设计](references/data-and-process-design.md)。

制造类项目同读 `context.py manufacturing`。按[制造业务设计](references/manufacturing-design.md)查工厂模式和真实工单记录，核对计划、物料、工序、检验、仓储、追溯及差异处理，按范围选需要的流程。

办公协同项目同读 `context.py office-automation`。从办公协同标签的工作流程核对审批、请假、考勤和报销。用实际制度和岗位确认申请、审批、撤销、交接、付款、采购、归档或登记的生效条件。

企业资源计划与仓储项目分别同读 `context.py erp-business` 和 `context.py warehouse-management`。取一笔真实购销业务核对计划、实物、结算及差异。系统协作时写清单据编号、行号、货主或组织、实收实发、批次、业务回执和重办规则。

智能体平台同读 `context.py agent-business`。用户端依次设对话、知识库、记忆、工具，登录默认打开对话，应用从对话顶栏切换。用户浏览和选用获准知识、管理本人记忆，并在工具入口选用获准工具、处理个人授权、确认业务动作与回查结果。管理端直接进入应用构建，分别办理资源配置、版本发布、运行审计和应用权限。智能体平台两端均省去工作台，任务进度随对话查看，运行异常直接进运行审计。按实际交付结合 `agent-ui`、`kb-console` 和 `platform-console` 核对各自范围。获客系统同读 `context.py lead-acquisition`，分别设计员工登录与渠道授权，按实际账号逐项核对关键词搜索、帖子、评论、回复和线索接手。

用[运营数据流转模板](template/quotation-review.html)评审同一业务的两层视图。业务泳道按岗位、来源系统、交接和用途组织。数据库视图按真实源表、落表和核验对象组织，展示关联键、粒度及缺数规则。两层共用业务步骤与数据对象的引用。017 示例覆盖客流、营业、租费和铺位合同，镜像样本保留项目、账期及采集时间。

财务 ERP 商品报价读 `context.py quotation-erp`，按[财务 ERP 报价设计](references/quotation-erp-design.md)核对行情、采购计价、成本、定价和转单。有审批的业务把发起、各级判断、退回、拒绝和放行拆到实际岗位，说明谁接手、如何复核、哪份凭证和哪个版本生效。

## 规则页

- [模块与业务规则](references/system-design.html)、[共用界面行为](references/ui-standards.html)、[功能清单](references/function-list-design.html)。
- [后台](references/admin-design.html)、[小程序](references/miniprogram-design.html)、[网站](references/website-design.html)。
- [智能体](references/agent-design.html)、[智能体配置台](references/platform-console-design.html)、[远程配置](references/config-design.html)。
- [交易与营销](references/commerce-design.html)、[硬件](references/hardware-design.html)。

先确定角色的主任务和各模块的办理入口。按[入口与内容分层](references/ui-standards.html#entry-ownership)检查首页、导航、「我的」、设置和业务办理页，再按[业务模块与规则归属](references/system-design.html#module-boundaries)核对状态及跨模块交接。逐入口按[入口层级](references/ui-standards.html#action-destinations)与[浮层及反馈](references/ui-standards.html#action-feedback)确定何时留在当前页、何时居中弹窗或开独立页，以及怎么完成和返回。

## 硬边界

- 提供账号密码登录的新系统统一按[默认初始账号](references/system-design.html#initial-account)搭建。系统设计、开发初始化与首次登录验收共用这一规则。
- 改版保留现有功能集合，建议在界面之外交给用户。真实系统使用实际品牌、范围、登录方式和后端数据。原型演示条件按 [WORKFLOW.md](WORKFLOW.md#视觉与原型)。
- 产品主题与外观开关仅在已批准任务要求时提供。页面组件语义、状态与动作按本技能规则页，视觉和文档样式按 Luz-Design 的[组件复用](../Luz-Design/docs/workflow/component-reuse.md)和[文件设计](../Luz-Design/references/file-design.html)。
- 联系方式和未获公开授权的第三方素材仅保存在本地。

## 项目与经验

商业项目的 design 阶段交项目功能说明，既有逐文件项目按架构阶段的登记规则衔接。有界面的项目配套交用 `entrances_check.py` 检查的 `entrances.json`，以及用 `ui_requirements.py` 检查的[动作与业务规则合同](references/handoff.md#动作归属与业务规则)。按 Project 手册登记 `rules` 与 `specialist`，由 Project 路由成果。

经验沿用同一个键确认。项目经验用 `--scope project`，维护经验用 `--scope maintenance`，已写入规则页的加 `--codified`。硬件样本用 `hw_experience.py add`。修改技能后用 `context.py check` 与 `validate_skill.py --package-only`。

界面合同登记动作所属页面、受控内容、结果容器和返回位置。逐页标明首个实际业务模块，页面名称用于路由和辅助技术。按对象与用途交接同行的查询、筛选和操作，给出添加与配置的位置、顺序。表格和输入控件交接真实值、格式、长值样本与移动端字段优先级。增加列需说明对当前判断的用途。导航、选择器及填写页服从 [Design 成品要求](../Luz-Design/docs/design/hard-rules.md)，颜色与具体组件由 Design 决定。
