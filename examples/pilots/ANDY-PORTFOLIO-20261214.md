# 星觉矩阵 SEO / GEO 项目库 · 2026-12-14

本文件仅覆盖用户提供的 19 个公开入口（不等于 19 个独立主域）。`andy-portfolio-20261214.json` 为 FreeGEO v1 项目库；恢复全部会替换现有浏览器项目库，先备份，或提取各 projects[].data 逐一导入以保留已有数据。不自动部署、不代替索引检查、不调用付费 API。

## 证据口径
- 6 个精确入口读取到公开正文；FreeCover 精确 editor URL 未读到，但同站首页及编辑器源码已取得；其他 12 个精确入口本轮未取得正文。工具访问失败不代表真实网站故障或拒绝索引。
- 所有问题均为假设，英文问题不意味着产品已有英文版。没有 Search Console、Bing、AI 答案或转化数据，保留空数组。事实仅指观察到的公开页面/源码。
- FreeKit [PR #11](https://github.com/AIPMAndy/FreeKit/pull/11) 是已提交未合并的真实修复，需与既有 PR #2 协调；完整测试及线上验收尚未执行。
- 个人首页范围包含子页；IPClaw、测评、工作单另有独立任务，汇总时按最终 canonical URL 去重。
- 用户内容、账户、邀请令牌、私密信件、游戏存档等不得公开给爬虫；robots.txt 不是访问控制。搜索爬虫与训练爬虫政策独立，未授权不改变训练授权。
- Google/Bing 仍以可抓取、可索引、有真实价值的内容为基础；不承诺排名和引用，llms.txt 不是 Google 排名条件。
- 优先处理 P0 商业承接及索引阻塞，再处理工具搜索意图和游戏的真实玩法描述；优先级为工作假设，不是流量预测。禁止生成重复薄内容。
- 若已取得源码，先核对活动分支、构建和真实发布位置。统一验收：匿名 200、有效 canonical、同主题双语互链、可索引 URL 的 sitemap、根 robots、正文真实可见、关键流程/移动端、私有数据保护。仅在确认真实发布后登记上线。
- 需要数据时使用现有 Site Doctor（`python3 site_doctor.py --live --url URL --json`）逐站采集匿名公开页面；仅在授权网络环境执行。核对真实 GSC/Bing/AI 样本后复测，保留原始证据。

## 官方参考
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://developers.openai.com/api/docs/bots
- https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a
