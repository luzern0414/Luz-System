---
name: luz-system
description: 用于系统架构、数据底座、业务逻辑与泳道、功能拆解、UI 功能框架或现场硬件方案。明确系统边界、模块职责、数据归属、岗位交接、状态和异常，再定义各端入口与逐页内容。先用 scripts/context.py 读任务规则卡。System 交逻辑设计，视觉和原型归 Luz-Design，产品代码与技术实现归 Luz-Dev。
---

# Luz 系统

把需求写成可检查的业务模块、数据、角色权限、动作、状态与页面路径。System 负责系统框架、业务逻辑和 UI 功能框架的评审与交接。按[交接分工](../Luz-Design/docs/workflow/ui-ownership.md)把界面功能合同交给 Luz-Design，把已批准的业务规则交给 Luz-Dev。System 的 HTML 是逻辑评审材料，供确认与验收追溯。

用户只有一个想法时，先读 `context.py business-discovery`，从一件事的开始、办理、结果与恢复推导候选模块。做界面功能设计时，同读这张卡，按[页面模块与控件](references/system-design.html#page-structure)逐页确定内容、动作、主次与上下顺序。在业务方确认范围后进入正式会话。可运行[预约改期合同示例](examples/booking-change.ui.json)，参考[功能清单设计](references/function-list-design.html)。

## 调用协议

按 [WORKFLOW.md](WORKFLOW.md) 执行。项目任务接入[项目流程](../Luz-Project/references/skill-architecture.md)，需要的阶段质量规则用 `quality_rules.py list --owner luz-system --stage <阶段>` 选取。

1. `py -X utf8 scripts/context.py list` 选类型，`scripts/context.py <类型> [<类型> …]` 读所选规则卡。按手册用 `new_session.py` 建独立会话，有显式项目上下文时传 `--project <状态根>`。
2. 按[阶段依据](../Luz-Crawl/references/evidence-policy.md)和[调用方法](../Luz-Crawl/references/preflight.md)运行 `crawl_preflight.py run --caller luz-system`。本地依据登记后 `check`。联网依据读正文、`conclude` 后 `check`。
3. 按手册为该阶段和准确产出路径绑定 Design 模板。使用对应生成器登记哈希，运行 `validate_session.py --strict-production` 与 Design 的 `check_document.py`，再实看桌面与 390 px 手机。硬件清单另用 `hw_build.py`。
4. 独立会话按[审批](WORKFLOW.md#审批)逐个确认模块范围、架构、系统设计、视觉、原型和硬件清单。独立会话批准绑定文件哈希。平台销售演示可按手册在生成前取得单次授权，各阶段照常产出和复核。
5. `experience.py note` 写入或确认实践，BRIEF 写“采用的规则”和“本次沉淀”，`publish.py` 在阶段条件满足后发布。正式成果按[文档验收](../Luz-Design/docs/workflow/document-evidence.md)复核。

商业系统按岗位列出模块与控件。每项功能记录入口、查询维度、业务对象、可执行动作、生效条件、关联记录和验证结果。第二批确认前确定原型操作范围，以及依赖实物或外部服务的验收条件。仓储系统中的商品、库存、收货上架、拣货发运各有独立入口，单据与库存流水通过单号关联。

系统设计同读[系统功能设计规范](references/business-function-standards.html)。先核对通用，再查范围内的行业、使用端和管理端。以已确认的需求、岗位权限、业务资料和现有系统确定项目功能。各领域启用条件和单页维护规则见[功能参考目录](WORKFLOW.md#功能参考目录)。

有具体项目的功能设计或实质调整时，读 `context.py project-function-spec`，按[项目功能说明](references/handoff.md#项目功能说明)生成项目自己的 `01-功能说明.html`。Luz-Project 决定阶段、归档和审批，Luz-Design 提供阅读 HTML 模板。先用 `project.py next` 和 `context` 读取准确输出路径。现行矩阵归档到 `docs/03-开发文档/`，仍按旧商业矩阵运行的项目按其登记路径使用 `docs/03-开发资料/`。商业项目在 `design` 阶段和其余三份开发说明同批生成及确认。功能编号、入口、状态和验收结果与前后端说明、原型及用例对齐。

按范围加读专项规则卡。传统软件按用户端和管理端分开写实际任务，智能体平台用对话、知识库、记忆、工具，两端省去工作台。订餐、电商、财务、合同、制造、仓储、办公和获客从[领域入口](WORKFLOW.md#各领域的入口与办理)选本项目适用的规则。

多端、导航和逐页设计读 `context.py login-navigation-ownership page-layout-reference`。按实际岗位列登录后默认页、主导航顺序及唯一办理入口。再逐页从上到下写区域、筛选、字段、按钮、展示形态、反馈和回程，用同一业务记录衔接跨岗办理。详细要求见[导航、布局与交互](WORKFLOW.md#导航布局与交互)。

采用左侧主导航的 Web 工作区，左栏固定占位，换页或滚动时仍在原位。新开的业务页面、弹窗和遮罩全部限制在右侧业务区。按[Web 左栏常驻](references/business-function-standards.html#fixed-web-sidebar)编写页面要求和验收条件。

需要集中处理指标和待办的岗位读 `context.py data-workbench`，按[工作台页面顺序](references/business-function-standards.html#workbench-layout)核对计算口径、明细和权限。各领域是否需要工作台按实际岗位任务确定。

有显式 Project 上下文时先读 `project.py next` 与 `project.py context <项目> <阶段> --skill luz-system`。System 主持商业项目的范围和设计两批，详见[商业项目](WORKFLOW.md#商业项目)。独立设计由本会话审批，既有项目沿用创建时的矩阵。

商业系统先核对[成熟系统与界面取证](references/system-design.html#research-evidence)，再完成角色和功能、[架构视图与部署](references/system-design.html#architecture-views)、[业务逻辑与结果](references/system-design.html#business-logic)。功能编号连接入口、规则、接口、状态、数据与验收结果。仓储的完整示例与检查表见[系统设计规范](references/handbooks/系统设计规范.pdf)。

按[逐模块设计与经验](references/system-design.html#module-sheet)选真实业务记录，推演触发、角色、数据归属、状态、异常及回程，再写模块功能、业务数据、页面布局、交互和完整流程。开始用 `experience.py search <模块名> <问题>` 查判断和适用条件，按证据缺口调用 Luz-Crawl。结束用 `experience.py note` 记录证据、适用范围、出错时怎样识别和复核。同一条经验沿用原键。写进规范的经验用 `--codified` 标明章节，再用相近问题搜索验明可复用。会话简报记录采纳、修正及留给后续复核的判断。

## 从业务到系统与界面

1. **定业务闭环。** 根据原始资料确认目标、范围、岗位、触发、交付以及例外。按同类系统寻找问题和可选做法，再交业务方确认实际规则。
2. **拆模块和数据。** 列能力、权威对象和功能闭环。需要明确数据归属、跨系统流转、指标或追溯时读 `context.py data-foundation`，用[数据底座 3D 组件](template/data-foundation.html)评审来源、关联粒度、关键字段及对账。
3. **逐步拆逻辑。** 有状态转换或跨岗交接时读 `context.py business-process`，用[业务流程 HTML 组件](template/business-process.html)核对权限、主线、分支、停留点、接手与恢复。两份组件按[配置方式](references/data-and-process-design.md#复用组件)装入实际业务数据，同一流程引用相同的功能和数据对象。设计产品内的可视化编排器使用 `workflow-canvas`。
4. **推导 UI 并交接。** 从各岗位真正的办理入口推出页面顺序、每屏功能、数据、反馈和返回。用同一编号把需求、业务规则和验收例接到 UI 合同。细节见[数据底座与业务流程设计](references/data-and-process-design.md)。

## 规则页

- [模块与业务规则](references/system-design.html)、[共用界面行为](references/ui-standards.html)、[功能清单](references/function-list-design.html)。
- [后台](references/admin-design.html)、[小程序](references/miniprogram-design.html)、[网站](references/website-design.html)。
- [智能体](references/agent-design.html)、[智能体配置台](references/platform-console-design.html)、[远程配置](references/config-design.html)。
- [交易与营销](references/commerce-design.html)、[硬件](references/hardware-design.html)。

## 硬边界

- 提供账号密码登录的新系统统一按[默认初始账号](references/system-design.html#initial-account)搭建。系统设计、开发初始化与首次登录验收共用这一规则。
- 改版保留现有功能集合，建议在界面之外交给用户。真实系统使用实际品牌、范围、登录方式和后端数据。原型演示条件按 [WORKFLOW.md](WORKFLOW.md#视觉与原型)。
- 产品主题与外观开关仅在已批准任务要求时提供。页面组件语义、状态与动作按本技能规则页，视觉和文档样式按 Luz-Design 的[组件复用](../Luz-Design/docs/workflow/component-reuse.md)和[文件设计](../Luz-Design/references/file-design.html)。
- 联系方式和未获公开授权的第三方素材仅保存在本地。

## 项目与经验

商业项目的 design 阶段交项目功能说明，既有逐文件项目按架构阶段的登记规则衔接。有界面的项目配套交用 `entrances_check.py` 检查的 `entrances.json`，以及用 `ui_requirements.py` 检查的[动作与业务规则合同](references/handoff.md#动作归属与业务规则)。按 Project 手册登记 `rules` 与 `specialist`，由 Project 路由成果。

经验沿用同一个键确认。项目经验用 `--scope project`，维护经验用 `--scope maintenance`，已写入规则页的加 `--codified`。硬件样本用 `hw_experience.py add`。修改技能后用 `context.py check` 与 `validate_skill.py --package-only`。
