# GEO 内容工厂：先修复，再扩张（2026-12-03）

## 研究来源与边界

- [指定 X 评论](https://x.com/gosailglobal/status/2128028130564792698) · [可读镜像](https://zamantika.com/zh/GoSailGlobal/status/2128028130564792698) · [上游实验摘要](https://zamantika.com/zh/GoSailGlobal/status/2128028109480096134)
- Jason Zhu (Yansen Zhu), [SEO / GEO 内容工厂 Skill](https://jasonzhu.ai/zh/skills/seo-content-factory-audit)，v1.0.0，2026-12-02，MIT。FreeGEO 为独立实现，保留思想来源，不复制其原始代码，也不依赖 OpenSEO MCP 或商业模型。
- [AI 可读性诊断工具](https://jasonzhu.ai/zh/go-global/ai-readiness)：评论称 26 项，当前工具页面列出 24 项基础 + 4 项实验检查。评分是工具作者的自定义口径，不等于搜索平台排名或引用概率。
- [Google 官方 AI 优化指南](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [引用与事实性](https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality) · [2026-12-01 Search Console 更新](https://developers.google.com/search/blog/2026/12/the-ai-search-conversation)：支持原创价值、搜索基础、相关检索和可见性测量；不要把批量同质页面当作增长方法。

作者披露的 657 条 AI 回答、47 个非品牌问题中，进入 Google 前 20 与 ChatGPT 引用率 56% 对 0% 相关（作者报告置换检验 p=0.0002）。原 X 长文未成功取得；未核查完整原始数据、各组分母、查询聚类或统计代码，因此仅列为待复现实证，不视作必然规律或因果结论。Google 的规则也不能直接外推至 ChatGPT。60 天、排名 4.5–20、100 展示/2.5% CTR、0.55/0.72 相似度都是操作阈值，不是平台规定。

## 使用方式（Node 18+，离线、无需 API）

1. 从真实用户需求、Search Console 和有权限的站点诊断整理页面清单，保存为 factory.json；不要用模型猜测排名。每条 intent 是人工确认的统一搜索意图标签。未采集指标留空。
2. 用下面的命令获得逐页行动及相似度报告，先审查冻结/技术告警，再改善已有页面，然后考虑新增。CSV 仅包含行动表，相似度明细在 JSON 中。
3. 对每个候选补充第一手证据、草稿和审核记录；核对同一搜索意图的所有页面。人工检查标题、H1、canonical、内部链接、可访问正文、实际 HTTP、索引资格及 sitemap；通过后另行确认上线。与 FreeGEO 原有固定面板结合，在相同问题、入口、地区、语言下复测并记录业务事件。

```sh
node content_factory.js factory.json > factory-plan.json
node content_factory.js factory.json --csv > plan.csv
node content_factory.js --self-test
```

### 最小输入示例（DEMO，非真实排名、非真实客户成果）

```json
{
  "as_of": "2026-12-03",
  "cooldown_days": 60,
  "pages": [
    {"url":"https://example.com/tool","kind":"existing","intent":"GEO 工具选择","position":12,"impressions":300,"ctr":0.01,"status":200,"indexable":true,"last_edited":"2026-09-01"},
    {"url":"https://example.com/tool-new","kind":"proposed","intent":"GEO 工具选择","demand_verified":true},
    {"url":"https://example.com/report","kind":"proposed","intent":"如何分析引用数据","demand_verified":true,"proof":"DEMO: 可下载的固定面板对照实验","proof_verified":true,"reviewed":false,"draft_text":"DEMO：待人工审核的实验方法。"}
  ]
}
```

字段：url（规范 HTTP(S) URL，ASCII/Punycode 主机名，不含 query、fragment、端口；路径等价需人工归一）、kind（existing/proposed）、intent（统一标签）必填。status、indexable、position、impressions、ctr（0–1 小数）、last_edited、frozen_until 为可选观测。demand_verified、proof_verified、reviewed 是人工声明，不是工具自动核验；proof 和 draft_text 是文本。未知日期不能证明页面已解冻，操作前必须核对实验台账。限制 200 页、草稿每页 10000 字符、输入文件 10 MB。

| 决策 | 意义 |
|---|---|
| FROZEN_HOLD | 保护活跃实验或冷却期；若 HTTP 出错仍提示技术告警，人工决定是否紧急例外 |
| IMPROVE | 技术问题、排名接近首页或高曝光低点击，优先研究已有 URL |
| MERGE | 同一意图存在多个旧页面，人工确认是否合并；不自动选择 canonical |
| CREATE | 清单中没有相同意图且有已核验需求和原创证据 |
| KEEP | 已有采集指标且未触发规则，不代表最佳状态 |
| REVIEW | 缺证据、重复候选或其他需要人工判断的问题 |

不会自动 CUT/删除/重定向任何 URL。与源 Skill 的区别：本工具用归一化意图标签检测精确重复，用字符三元组集合 Jaccard 做中英文草稿近似扫描，非源作者的复合模板检测；短文本不扫描，不等价于语义模型或 Google 反垃圾判决。相似度超过 0.55 阻断候选发布审核。无草稿、无原创证据、无人审或残留 CHECK/TODO/TBD 同样阻断。即使全部通过，仍输出 MANUAL_TECHNICAL_REVIEW_REQUIRED，不自动发布。

## 每周闭环

以最近 28 天真实数据排优先级：接近首页、曝光高点击低、点击下降、错误承接页；Search Console 支持时单独记录 AI 搜索词组、展示份额、点击，不和 ChatGPT 自采样直接相加。将本周计划保存版本，固定实验页，登记变更；持续看有效咨询、使用与成交，而不以发布文章数量作为成果。

## 验收

内置 15 项自测覆盖冻结、紧急告警、意图冲突、原创证据、相似度、CSV 公式注入、日期边界、CTR、KEEP 和非法输入。核心函数在提交前的 JavaScript 执行环境验证；Node CLI、现有全量 CI、网页/PDF 构建和真实采样结果仍需独立验收。本次新增独立 CLI 模块，不改变旧工作台的数据格式或浏览器界面。
