# 设计与内容迭代记录

核对日期：2026-12-30。范围：卒中 300 张案例阅读器、内容与对应言语素材。本轮不变更踝关节术后阶段处方。以下为设计与资料核对，非临床签审。

## 设计比较与采用理由

| 官方参考 | 对本项目有用的原则 | 本轮落实 |
| --- | --- | --- |
| [Apple UI Design Dos and Don’ts](https://developer.apple.com/design/tips/) | 内容对齐、清楚的层级、足够对比度；触控目标至少 44×44 pt | 延续单卡阅读；削减彩色大卡头和装饰圆环，使用白底、细分隔线、左对齐标题。主操作统一至少 48×48 CSS px；网页单位不等同于原生 pt。 |
| [Apple Larger Text evaluation criteria](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria) | 正文可放大到至少 200%；放大后重排，不能严重截断；Apple Books 的自定义字号是文中例子 | 四档字号，自动记忆；最大档为默认字号的 200%。大字时取消吸顶主题栏，翻页控件分行，给正文留出空间。 |
| [Google Material 3：Grids & spacing / Density](https://m3.material.io/foundations/layout/grids-spacing/density) | 专注任务不宜压缩点击区域；默认目标至少 48×48 CSS px；布局密度应服务任务 | 主题切换、字号、急救入口和翻页采用大点击区域；仍一次显示一张，不加入多列卡片或搜索入口。 |
| [NHS：How we write](https://service-manual.nhs.uk/content/how-we-write) | 准确、清楚、简短；用主动语态说明要做的事；临床信息需要合格临床人员核对 | 肢体卡按“开始前—步骤—留意”排列；复杂说明置于需要时展开的区块，停练提示保留在卡片正文。英文阅读年龄指标不直接套用到中文。 |
| [W3C：WCAG 2.2，2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) | 拖动操作需要单次点按替代；文中明确举出轮播上一项/下一项按钮 | 保留滑动，并提供“上一张 / 下一张”文字按钮；键盘可翻页，但操作下拉框、链接、按钮和媒体时不劫持左右键。屏幕边缘 24 px 内不发起卡片滑动。 |

选择的是 Apple 的阅读层级、Material 的触控尺度和 NHS 的内容表达。它们是设计取舍的依据，不表示本页符合所有平台原生规范或已通过 WCAG 认证。

### 与上一版的差异

- 默认正文由 17 px 调整为 18 px（浏览器默认字号 16 px 时）；可放大到 36 px。
- 翻页由 46 px 圆形箭头变为至少 48 px 高的文字按钮，放在卡片上方。手部控制困难时可逐次点按。
- 色彩用于主题和提示，移除阅读器的渐变大卡头及装饰波纹。
- 肢体卡的适用条件有“开始前”标识；言语卡直接显示替代沟通方式和暂停、复评提示。
- 保持直接进入练习、300 张数量、案例顺序、已有哈希地址和浏览自动缓存。

## 新增专业依据与内容改动

沿用已核对的国家卫健委《脑血管病防治指南（2024 年版）》、NICE NG236，以及美国卒中协会/美国失语症协会的沟通资料；本轮补充加拿大 2025 年卒中最佳实践建议原文。

| 领域与原文 | 原文支持的要点 | 发现与改动 |
| --- | --- | --- |
| [肩痛与 CRPS，§2.1–2.2](https://www.strokebestpractices.ca/recommendations/stroke-rehabilitation-delivery/2-shoulder-pain-and-complex-regional-pain-syndrome) | 支撑患臂；不牵拉；不用头顶滑轮；肩痛需评估原因。被动活动存在具体肩胛与肱骨条件。 | 补充休息及转移时的肩保护；不把原文角度阈值变成无监督的居家活动指令。68 张上肢卡可直接打开肩部保护依据。 |
| [跌倒预防与管理，§5，第1–5条](https://www.strokebestpractices.ca/recommendations/stroke-rehabilitation-delivery/5-falls-prevention-and-management) | 个体化防跌方案；训练照护者与辅具使用；跌倒、健康状态改变后重评。 | 下肢说明增加跌倒后的伤情和原因评估。路线组删除“超出能力就折返”，改成协助下就近休息并复核；删除自行判断或纠正膝关节“锁住”的表述。44 张下肢卡链接此依据。 |
| [语言与沟通，§7，第2–7条及临床考虑](https://www.strokebestpractices.ca/recommendations/stroke-rehabilitation-delivery/7-language-and-communication) | 由专业人员筛查与评估；训练沟通伙伴；采用易于失语者理解的信息、书写及非言语支持。 | 120 张言语卡均显示“说、写或指认，一次一句，等待回应”。说明区区分失语、构音困难、言语失用；不把沉默/点头直接当同意。复杂否定、数量和先后任务需按能力选用。 |
| [睡眠与卒中后疲劳，§2.1–2.3](https://www.strokebestpractices.ca/recommendations/activity-participation-following-stroke/2--sleep-health-and-post-stroke-fatigue) | 疲劳需持续关注，评估可处理原因；平衡活动与休息，优先安排重要活动，并表达休息需要。 | “把身体累和心里烦分开说”补充疲劳评估路径及直接依据。新增“怎样安排今天的练习”：案例数不是每日训练量，页码不是进阶等级，次数和时长按个人方案。 |
| [视觉与视觉知觉，§8.0–8.1](https://www.strokebestpractices.ca/recommendations/stroke-rehabilitation-delivery/8-visual-and-visual-perceptual-impairment) | 筛查视力、视野和视觉知觉，按评估调整照明、对比度和任务。 | 增加漏看一侧、重影、读图吃力的求助路径；明确字号设置不替代视觉评估。设备活动组增加突发视觉变化的急症分流。 |
| [Heart & Stroke：FAST 与其他症状](https://www.heartandstroke.ca/stroke/signs-of-stroke/fast-signs-of-stroke-are-there-other-signs) | 视觉模糊、重影等可为卒中表现；短暂症状也不能忽略。当地电话号码在中国大陆使用 120。 | “说清眼镜需要擦拭”原句“我看得有点模糊”容易被理解为先排除镜片问题。改成明确的“眼镜上有个手印”，重制 `scene-015` 的 MP4、M4A、VTT；卡片提示区分已知污渍与新发视觉变化。 |
| [NICE NG236，§1.2.3 / §1.6](https://www.nice.org.uk/guidance/ng236/chapter/Recommendations#psychological-functioning) | 评估情绪、难以控制的哭笑、抑郁/焦虑和自杀风险。 | “给哭泣的人留一点选择”增加哭笑难控制或与感受不一致时评估；不直接把它判断为抑郁。原有自伤想法当天求助、眼前危险立即急救的分层保留。 |
| [NICE NG236，§1.2.7](https://www.nice.org.uk/guidance/ng236/chapter/Recommendations#planning-and-delivering-stroke-rehabilitation) | 目标应与本人有关、有意义、聚焦活动与参与且可实现。 | 日常练习安排明确由本人和团队选择任务；没有把指南中的机构康复服务时数换算为所有人通用的居家练习量。 |

### 核对边界

300 张为本站编写的生活任务和对话示例，不是 300 个经过临床试验的方案，也不是已完成专业签审的真实病例。资料支持的是任务类别、沟通策略和保护原则，不代表每张卡均获指南推荐。

本轮由 AI 辅助阅读了 12 张基础卡、15 张扩展卡、156 张分组生活卡和 117 个新增对话脚本，重点检查新发症状、停练后复核、身体保护、理解负担及是否暗示自行进阶。这不是临床人员人工审校。数量和可访问性另由浏览器脚本遍历；自动化检查不能判断治疗有效性。

仍需临床人员逐卡确认姿势、协助程度和适用能力；言语治疗师需要试听合成普通话并评估提示顺序。失语者和照护者的实际理解、左右滑动能力以及真机读屏效果需要用户走查。没有新增药物剂量、通用训练时长或疗效承诺。

## 工程验证入口

启动服务后，用已有 Playwright 环境运行：

```bash
python tools/check_reader.py chrome
python tools/check_reader.py webkit
```

检查 300 张逐张可达、四种宽度×四档字号×四个主题、200% 大字下溢出、主要点击目标、键盘/来源返回、字号记忆及断网刷新后新版文案/字幕/媒体 Range 响应。输出截图默认放在 `/tmp/xbook-reader-check/`。

本轮结果：Chrome、WebKit 均通过。每个引擎逐张验证 300 张案例，并通过 64 种布局组合（320/390/768/1280 px × 100%/125%/150%/200% × 四主题）。字号记忆、主要触控目标、来源返回、断网后的新版文字/字幕、媒体 206 Range 响应均通过。392 项离线资源的大小及 SHA-256 与清单一致；重制视频及音轨解码通过。

验证中修正了 WebKit 原生下拉框忽略最小高度的问题。WebKit 在自动遍历时有 `pushState` 每 10 秒最多 100 次的限制，穷举测试使用 150 ms 按压节奏；不将其解读为真实患者的操作速度。

既有手势/历史回归在两引擎通过；Chrome 另外通过 CDP 触摸输入验证横滑翻页、真实页面纵向滚动及视频手势隔离。浏览器自动化不等同于手机真机和患者验证。500 MB 缓存算法本轮未变更，本轮未重新执行容量压测。
