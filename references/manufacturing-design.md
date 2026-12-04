# 制造业务设计

## 先确认工厂如何运转

先查订单来源、生产模式、工厂和产线、关键工艺、交付对象及现场例外。取一张可脱敏的旧工单及其物料清单、工艺版本、领退料、实际用量、产出、质检、库存流水和回执，跟岗位核对发生顺序、录入条件、数据粒度与负责人。客户实况以这一轮现场资料和确认结果为依据。参考资料用于提问、备选流程和术语校准。

企业资源计划（ERP）常管计划和订单，制造执行（MES）常管车间实绩，仓储（WMS）常管出入库，质量（QMS）常管检验和判定。逐对象确定实际责任方，系统可能合并，物料与工艺也可能由产品生命周期管理系统（PLM）提供。ISA-95 的业务计划与制造运营边界用来检查两侧该交换哪些事实。OPC Foundation 的对象模型补充人员、角色设备、物理资产和物料的区别，设备业务标识不等同于传感器或采集点标识。 [ISA-95](https://www.isa.org/standards-and-publications/isa-standards/isa-95-standard) · [OPC Foundation 概念与范围](https://reference.opcfoundation.org/specs/OPC-10030/4)

## 按闭环拆模块

| 业务段 | 要找的角色、记录与规则 | 涉及异常时追问 |
|---|---|---|
| 需求与计划 | 订单或补库触发、计划工单、工厂/产线、数量和交期。写清谁能下达、拆单或改期。 | 短料、产能冲突、变更已下达工单，在制量和承诺怎样处理。 |
| 工艺与资源 | 物料清单（BOM）或配方、路线和工序、工位、人员资质及检验标准的版本与生效期。 | 旧工单如何保留原版本，替代料、返工路线和设备停机由谁批准。 |
| 备料与投料 | 预留、领料、退料、工位交接分清库存变动和实际消耗。按批号或序列号及单位登记。 | 缺料谁接手，部分发料能否开工，替代料和现场余料如何回账。 |
| 作业与报工 | 待办、开工、暂停、工序完工、部分产出、不良品与损耗。把计划数量和实绩、工单状态和工序状态分别核对。 | 断网补报、重复报工、并行工序汇合、部分完工、补单与已生效更正。 |
| 检验与处置 | 明确进料、过程或成品的检验触发及放行粒度。检验结果、放行决定、隔离记录与库存可用是相互关联的业务事实。 | 抽样失败覆盖多少数量，谁能放行、复检、返工或报废，先前预留和发运如何受控制。 |
| 入库、关单与对账 | 入库数量、库位、批号、原处置记录和对账回执。分别确认库存入账、可分配、工单关单和已同步的条件。 | 超时先查原过账，数量差异回责任岗位。退回、冲销或报废仍能追到最初记录。 |
| 可选环节 | 场景需要时增加采购质检、委外、设备维修、成品发运/召回、成本或绩效。拆分跨组织交接、外部批号、接收回执和责任。 | 设备或人员不可用的替代调度，外协余料、供应商返料、商检或召回范围按真实流程验证。 |

生产生命周期的状态名、报工时是否直接入库、检验启用方式依产品及项目配置而定。Dynamics 文档展示多种生产方式及检验/锁定选项。Odoo 的补单、报废与委外文档给出可比较的产品做法。工信部指引覆盖计划调度、生产作业、质量、设备与仓储等场景。 [工信部《智能制造典型场景参考指引》](https://www.gov.cn/zhengce/zhengceku/202504/P020250427538942317583.pdf) · [生产生命周期](https://learn.microsoft.com/en-us/dynamics365/supply-chain/production-control/production-process-overview) · [工艺路线与版本](https://learn.microsoft.com/en-us/dynamics365/supply-chain/production-control/routes-operations) · [质量单与阻止库存使用](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/quality-orders) · [不合格品处置](https://learn.microsoft.com/en-us/dynamics365/business-central/qms-non-compliant-processing) · [补单](https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/manufacturing/workflows/manufacturing_backorders.html) · [报废](https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/manufacturing/workflows/scrap_manufacturing.html) · [委外](https://www.odoo.com/documentation/19.0/applications/inventory_and_mrp/manufacturing/subcontracting.html)

## 按生产模式调整数据

| 模式 | 重点核对 |
|---|---|
| 离散装配 | 订单和工序、BOM/路线版本、组件批次或序列号、半成品与成品的转换关系。混批、拆批、返工和代料要能沿记录重走。 |
| 流程或配方生产 | 配方版本、投料批与产出批、混合及拆分、联副产品、原辅料损耗、计量单位及收率。用该厂实际质量或体积口径对账。 |
| 多品种小批或委外 | 计划重排、部分产出和尾量，委外发料、回货、验收与供应商批号映射。明确可并行的作业和必需的汇合条件。 |

批次追溯先确定哪些收货、消耗、转化、分拆和移库是关键事件，再确定要记的时间、地点、业务对象、责任方、数量与单位。转化记录必须能连起实际投入批次和产出批次；一次工单产生多个批次时，应核对是否能细化到工序或转换事件。用成品回查原料，再用问题原料正查受影响成品。跨工厂、企业或供应商时核实权限、编码映射和系统覆盖。 [GS1 全球追溯标准第 3 节](https://ref.gs1.org/standards/global-traceability/2.0.0/) · [Dynamics 原料及产品双向追溯](https://learn.microsoft.com/en-us/dynamics365/supply-chain/inventory/trace-items-raw-materials-inventory-production-sales)

## 用样例核对进度和库存

- 用模板的离散装配批次走查主线。100 件成品全数待检，授权放行 80 件并过账入库，剩余 20 件仍隔离。核对同一计量口径内已放行、隔离和待判数量合计等于待判时的批次数量。若有进一步处置，回查原判定和数量分段，使用当前有效决定，溯源保留历次记录。
- 将可用库存与实物所在位置、质量资格及已有预留分别检查。部分隔离时确认数量段如何映射到物理批标签、序列号或隔离库位。涉及发运时，仓储在确认出库前核对当前放行、实物标识和预留。已拣货后收到隔离判定时，拦截受影响数量并按实际规则撤回或重配。交接超时由接收方按原业务操作标识回查，防止重复扣料或入库。 [不合格品库存处置条件](https://learn.microsoft.com/en-us/dynamics365/business-central/qms-non-compliant-processing) · [Microsoft 事务消息与重复处理参考](https://learn.microsoft.com/en-us/power-platform/architecture/reference-architectures/transactional-outbox-pattern)
- 对应人办理的页面顺序优先按计划下达、仓库拣发、工位报工、质量处置和收货复核的独立待办推导。每个岗位确认一条正常和一条失败或回程路径。工作内容、字段、小计与合计都有对应业务职责。

以上数量、系统分工和质检顺序用于走查模板。采用前确认粒度、权限、部分放行、报废、回执时限和关单条件。
