// Run from the project root with node visibility/build.js after importing the panel.
const fs = require('node:fs')
const index = require('./model')(require('./panel.json'))
const base = 'https://aipmandy.github.io/FreeGEO/'
const paths = ['workspace.html','en/workspace.html','docs/research.html','docs/quickstart.html']
const source = index.panel.source
const data = JSON.stringify(index.panel)
fs.writeFileSync('visibility/panel.js', 'const survey = ' + data + '\n')
const hosts = [...index.domains.keys()].sort()
for (const zh of [false,true]) {
  const prefix=zh?'zh/':''
  const lang=zh?'zh-CN':'en'
  const root=zh?'../':'./'
  const page = (file, body) => {
    fs.mkdirSync(file,{recursive:true})
    fs.writeFileSync(file+'/index.html',body.replace(/[ \t]+$/gm,''))
    paths.push(file==='.'?'':file.replace(/\/$/,'')+'/')
  }
  function render(host, mirror=false) {
    const r=index.report(host || 'Notion')
    const path=host ? 'check/'+host+'/' : ''
    const here=prefix+path
    const up=mirror?'../':host?'../../'+(zh?'../':''):root
    const ui=require('./view')(index,zh,up)
    const {t,esc,home,workspace}=ui
    const title=esc(ui.title(host && r)), desc=esc(ui.description(host && r))
    const examples = ['notion.com','stripe.com','chatgpt.com','shopify.com'].map(host=>{
      const ex=index.report(host)
      return `<a data-check href="${ui.url(ex)}">${ex.name}</a>`
    }).join('')
    const alt=(zh?'':'zh/')+path
    const html=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="canonical" href="${base+here}">
<link rel="alternate" hreflang="en" href="${base+path}"><link rel="alternate" hreflang="zh-CN" href="${base+'zh/'+path}">
<link rel="alternate" hreflang="x-default" href="${base+path}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<meta property="og:url" content="${base+here}"><meta property="og:image" content="${base}visibility/${zh?'zh':'en'}.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${base}visibility/${zh?'zh':'en'}.png">
<meta name="author" content="AI酋长 Andy"><meta name="theme-color" content="#faf9f5">
${host?'':`<script>
const legacy = new URLSearchParams(location.search)
if (legacy.has('module') || ['#overview','#field-note','#brand-contact','#top'].includes(location.hash)) location.replace('workspace.html'+location.search+location.hash)
else if (legacy.get('lang')==='zh' && document.documentElement.lang==='en') location.replace('${up}zh/'+location.search+location.hash)
</script>`}
<link rel="stylesheet" href="${up}visibility/check.css">
<link rel="sitemap" type="application/xml" href="${up}sitemap.xml">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':host?'WebPage':'WebApplication',name:ui.title(host && r),description:ui.description(host && r),url:base+here,inLanguage:lang,author:{'@type':'Person',name:'AI酋长 Andy'},citation:source})}</script>
<script defer src="${up}visibility/model.js"></script><script defer src="${up}visibility/view.js"></script>
<script defer src="${up}visibility/panel.js"></script><script defer src="${up}visibility/check.js"></script>
<script defer src="${up}andyweb-visit.js"></script></head>
<body data-root="${up}"><header><a class="brand" href="${home}"><span class="mark">✳</span>FreeGEO</a>
<nav><a href="#method">${t('Methodology','计算方法')}</a><a href="${workspace}">${t('Workspace','工作台')} ↗</a><a id="lang" hreflang="${zh?'en':'zh-CN'}" href="${up+alt}">${t('中文','English')}</a></nav></header>
<main><section class="hero">
<div class="eyebrow"><span></span>${t('Free AI visibility checker','免费 AI 可见度查询')}</div>
<h1>${host ? esc(r.name)+t(' in ChatGPT search',' 的 AI 可见度') : t('Does ChatGPT <em>mention you?</em>','ChatGPT 会<em>提到你吗？</em>')}</h1>
<p>${t('See your mentions, rank and rivals in 2,100 ChatGPT answers from September 2026.','查 2026 年 9 月的 2,100 条 ChatGPT 回答，看看谁被提及、谁获推荐。')}</p>
<form id="search"><span class="magnify" aria-hidden="true"></span>
<input type="search" list="products" aria-label="${t('Brand or domain','品牌或域名')}" required autocomplete="off" maxlength="2048" placeholder="${t('Enter a brand or domain','输入品牌或域名')}" value="${host ? esc(host) : ''}">
<button>${t('Check visibility','立即查询')} <span aria-hidden="true">→</span></button></form><datalist id="products"></datalist>
<p id="error" role="alert"></p>
<div class="examples">${t('Try','试试')}${examples}</div>
</section>
<noscript>${t('Enable JavaScript to search or save a card.','开启 JavaScript 即可查询和保存卡片。')}</noscript>
<section id="report" aria-live="polite" tabindex="-1">${ui.card(r,!host)}</section>
<div id="answers">${ui.evidence(r)}</div>
<details id="method"><summary>${t('How the AI visibility score works','AI 可见度怎么算？')}</summary>
<p>${t('High Salience collected 2,100 English ChatGPT answers with web search enabled in the US, September 8–26, 2026. Each of 21 software categories has 100 buyer questions, including comparisons that name brands. One answer per question. This checker searches that snapshot.','High Salience 于 2026 年 9 月 8 日至 26 日在美国使用 ChatGPT 联网搜索，采集了 21 个软件品类、每类 100 个英文购买问题的回答。包含点名品牌的对比题，每题一次。此处查询的是这批历史样本。')}</p>
<p>${t('Visibility = answers recommending or listing a product ÷ 100. Each answer counts once. Passing references and the subject of an alternatives question are excluded. Rank is one plus the number of products with more appearances in the same category. Ties share rank. Products without appearances have no rank. Peers are ordered by recommendations, excluding the selected product.','可见度 = 推荐或列为选项的回答数 ÷ 100。每题至多计一次，排除顺带一提和替代品问题中的原品牌。排名为同品类入选更多的产品数加一，同分并列，未入选不排名。右侧按推荐次数列出其他产品。')}</p>
<p>${t('We match the study’s product aliases or exact domains. If several products match one domain, the one with most appearances opens first. Citation-only domains are ranked separately by distinct answers citing the domain out of all 2,100. A citation can be a review or a reference. An untracked brand has no measured score.','按研究中的产品别名或域名匹配。一个域名对应多个产品时，默认展示入选最多的产品。仅有引用记录的域名按 2,100 条回答中引用它的回答数单独排名。引用也可能来自评测或资料。未收录品牌暂无得分。')}</p>
<p><a href="https://highsalience.com/research/">High Salience (2026)</a> · <a href="${source}">ChatGPT Software Recommendations ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · ${t('Grouped and ranked by FreeGEO','FreeGEO 汇总与排名')}</p></details>
<details><summary>${t('Explore 21 categories','浏览 21 个品类')}</summary><div class="catalog">${index.groups.map(g=>ui.esc(ui.category(g.brands[0]))+' · '+ui.link(g.brands[0],ui.esc(g.brands[0].name))).join('<br>')}</div></details>
</main>
<footer><span>FreeGEO · AI酋长 Andy</span><a href="${up}docs/quickstart.html">${t('User guide','使用指南')}</a><a href="https://github.com/AIPMAndy/FreeGEO">GitHub ↗</a></footer></body></html>\n`
    page(mirror?'en':here||'.',html)
  }
  render()
  if (!zh) render(null,true)
  for (const host of hosts) {
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)) throw Error(host)
    render(host)
  }
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  paths.filter(x=>x!=='en/').map(p=>'  <url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n')
console.log(hosts.length, 'domains')
