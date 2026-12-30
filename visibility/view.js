function view(index, zh, root) {
  const t = (en, cn) => zh ? cn : en
  const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const category = b => b ? t(index.groups[b.group].name, [
    '项目管理','客户关系管理','邮件营销','客服工单','财务软件','支付处理','薪酬管理','人力资源','招聘管理','密码管理','终端安全','商业智能','数据仓库与 ETL','电商平台','网站搭建','预约排期','视频会议与网络研讨会','电子签名','营销自动化','SEO 工具','AI 写作'
  ][b.group]) : t('All sources','全部引用来源')
  const url = r => root + index.path(r,zh)
  const workspace = root + (zh ? '' : 'en/') + 'workspace.html'
  const home = root + (zh ? 'zh/' : '')
  const pick = b => index.report(b.domains[0],index.products.indexOf(b))
  function link(b, content) {
    return `<a data-check href="${url(pick(b))}">${content}</a>`
  }
  function title(r) {
    if (!r) return t('AI Visibility Checker – ChatGPT Mentions & AEO Checker | FreeGEO','AI 可见度卡 · ChatGPT 提及次数与 AEO 检测 | FreeGEO')
    if (!r.known) return r.name + t(' – Outside the sample',' · 暂未收录') + ' | FreeGEO'
    return r.b ? t(`${r.name} AI Visibility Checker – ${r.mentioned}/100 ChatGPT mentions`,`${r.name} AI 可见度卡 · ChatGPT 提及 ${r.mentioned}/100 次`) + ' | FreeGEO'
      : t(`${r.name} in ChatGPT Search – ${r.count} cited answers`,`${r.name} 的 ChatGPT 搜索引用 · ${r.count} 条回答`) + ' | FreeGEO'
  }
  function description(r) {
    if (!r) return t('Free AI visibility checker and AEO checker. Search a brand or domain for ChatGPT mentions, rankings, citations and competitors in 2,100 answers. Share a PNG for free.','输入品牌或域名，查询 2,100 条 ChatGPT 联网搜索回答中的提及、排名、推荐和引用，生成 AI 可见度卡。免费 AEO 检测，免登录。')
    if (!r.known) return t('Coverage unavailable for this brand in the September 2026 sample.','2026 年 9 月样本未收录此品牌。')
    const rank = r.rank ? '#' + r.rank + '/' + r.size : '—'
    return r.b ? t(`${r.host} · ${category(r.b)} · ${r.rec.length} recommendations, rank ${rank} by shortlists. See which questions featured ${r.name} and which competitors ChatGPT recommended.`,`${r.host} · ${category(r.b)} · 获推荐 ${r.rec.length} 次，按入选次数排名 ${rank}。查看原问题与其他获推荐品牌。`)
      : t(`Check ${r.host} across 2,100 ChatGPT search answers. Citation rank ${rank}. See source questions and compare other domains.`,`在 2,100 条 ChatGPT 搜索回答中核查 ${r.host} 的引用，引用排名 ${rank}，对比其他域名并查阅原问题。`)
  }
  function share(r) {
    const peers = r.peers.filter(b=>!r.b||b.recommendations.length).map(b=>b.name).join(zh?'、':', ')
    const result = !r.known ? t(`${r.name} isn’t in this FreeGEO sample. Who shows up in ChatGPT search?`,`这批样本还没收录 ${r.name}。你的品牌在 ChatGPT 搜索中出现了吗？`)
      : r.b ? t(`${r.name} got ${r.mentioned} mentions and made ${r.count}/100 ChatGPT shortlists for ${category(r.b)} (${r.score}% visibility${r.rank ? ', #'+r.rank : ''}). Also recommended: ${peers}.`,`${category(r.b)}的 100 条 ChatGPT 回答里，${r.name} 被提及 ${r.mentioned} 次，入选 ${r.count} 次，可见度 ${r.score}%${r.rank ? '，排名第 '+r.rank+' 名' : ''}。获推荐的还有 ${peers}。`)
      : t(`${r.host} was cited in ${r.count}/2,100 ChatGPT answers (#${r.rank} by cited answers). Top sources: ${peers}.`,`${r.host} 被 ${r.count}/2,100 条 ChatGPT 回答引用，引用排名第 ${r.rank}。热门来源有 ${peers}。`)
    return result + t(' September 2026 · Check yours → ',' 2026 年 9 月样本 · 查查你的 → ') + url(r)
  }
  function card(r, demo) {
    const metric = (value, label) => `<div><strong>${value}</strong><small>${label}</small></div>`
    const {b,name,group,host,count,total,rank,known} = r
    const choices = r.options.length > 1 ? `<details class="choices"><summary>${t('Switch product or category','切换产品或品类')} (${r.options.length})</summary>${t('Products on this domain','该域名下的产品')} ${r.options.map(x=>link(x,esc(x.name)+' · '+esc(category(x)))).join('')}</details>` : ''
    const countLabel = b ? t('Mentions','提及次数') : t('Cited answers','引用回答')
    return `<div class="strip"><span>${demo ? t('Example report','示例报告') : t('Your visibility report','查询结果')}</span><span>${group?.date || '2026-09-08 → 09-26'} · ChatGPT Search</span></div>
    <div class="grid">
      <article id="card" aria-label="${t('AI visibility card','AI 可见度卡')}">
        <div class="cap"><span class="spark">✳</span> ${b ? t('AI VISIBILITY CARD','AI 可见度卡') : t('AI CITATION CARD','AI 引用卡')}</div>
        <h2>${esc(name)}</h2><p class="domain">${b?esc(host)+' · ':''}${esc(category(b))}</p>
        <div class="gauge"><canvas width="480" height="480" aria-hidden="true"></canvas><div><b>${known ? r.score : '—'}${known?'<i>%</i>':''}</b><small>${known ? b ? t('Visibility','可见度') : t('Citation rate','引用率') : t('Untracked','未收录')}</small></div></div>
        <div class="stats">${metric(known ? (b?r.mentioned:count)+'<em> / '+total.toLocaleString('en-US')+'</em>' : '—',countLabel)}
        ${metric(rank ? '#'+rank+'<em> / '+r.size.toLocaleString('en-US')+'</em>' : '—',b ? t('Category rank','品类排名') : t('Source rank','来源排名'))}
        ${metric(b?r.rec.length:known?new Set(r.cited.map(i=>Math.floor(i/100))).size:'—',b?t('Recommended','获推荐'):t('Categories','覆盖品类'))}</div>
      </article>
      <aside><h2>${b ? t('Who else gets picked?','AI 还推荐了谁？') : t('Most cited sources','最常引用的来源')}</h2>
        <p>${b ? t('Recommendations in the same 100 answers','同一组 100 条回答中的推荐次数') : t('By number of answers citing each site','按引用该网站的回答数排序')}</p>
        ${r.peers.map((p,i)=>{
          const n = b?p.recommendations.length:p.mentions.length
          return link(p,`<span class="av a${i}">${esc(p.name[0].toUpperCase())}</span><span class="player">${esc(p.name)}<span class="track"><span style="width:${100*n/total}%"></span></span></span><strong>${n}</strong><span aria-hidden="true">↗</span>`)
        }).join('')}
      </aside>
    </div>
    ${b ? `<p class="breakdown">${t(`${r.mentioned} mentions · ${count} as an option, ${b.passing.length} in passing · Visibility and rank use shortlist appearances.`,`共提及 ${r.mentioned} 次，其中入选 ${count} 次、顺带提及 ${b.passing.length} 次。可见度和排名按入选次数计算。`)}</p>` : ''}
    ${choices}
    ${!b ? `<p class="notice">${!known ? t('Outside this sample. No matching product or cited domain was found. Visibility and rank are unknown.','该名称或域名未匹配到产品或引用记录，可见度和排名未知。') : t('This domain appears as a source. Brand mentions were not tracked for it.','该域名有引用记录，样本未追踪它的品牌提及。')} <a href="${workspace}">${t('Measure your own questions ↗','去工作台测自己的问题 ↗')}</a></p>` : ''}
    <div class="actions">
      <button id="copy"><span aria-hidden="true">⧉</span> ${t('Copy share text','复制分享文案')}</button>
      <button id="png"><span aria-hidden="true">↓</span> ${t('Save PNG','保存 PNG')}</button>
      <button id="link"><span aria-hidden="true">↗</span> ${t('Copy link','复制链接')}</button>
    </div><div id="feedback" role="status"></div>
    <div id="manual" hidden><textarea readonly aria-label="Share"></textarea></div>`
  }
  function evidence(r) {
    const {b, group, cited, hits, rec} = r
    const sample = (ids) => ids.map(i=>`<li><small>${Math.floor(i/100)+1} · q${String(i%100+1).padStart(3,'0')}</small> ${esc(index.panel.questions[i])} ${rec.includes(i)?t(' · Recommended',' · 推荐'):hits.includes(i)&&b?t(' · Listed',' · 列为选项'):b?.passing.includes(i)?t(' · Passing',' · 顺带提及'):''}${cited.includes(i)?t(' · Cited',' · 引用'):''}</li>`).join('')
    const ids = [...new Set([...hits,...cited,...(b?.passing || [])])].sort((x,y)=>x-y)
    return `<details id="proof"><summary>${t('Inspect the questions','核对原问题')} <small>${ids.length}</small></summary>
      ${b?`<p>${esc(group.name)} · ${b.mentions.length} ${t('shortlists','次入选')} · ${b.passing.length} ${t('passing mentions','次顺带提及')} · ${cited.length} ${t('answers citing','条回答引用')} ${esc(r.host)}. <a href="${esc(group.page)}" target="_blank" rel="noopener noreferrer">${t('Study ↗','原研究 ↗')}</a></p>`:''}
      <ol>${sample(ids.slice(0,6))}</ol>${ids.length>6 ? `<details><summary>${t('Show all matches','展开其余问题')}</summary><ol>${sample(ids.slice(6))}</ol></details>`:''}
      <a href="${index.panel.source}/mentions.csv" target="_blank" rel="noopener noreferrer">mentions.csv ↗</a> · <a href="${index.panel.source}/citations.csv" target="_blank" rel="noopener noreferrer">citations.csv ↗</a></details>`
  }
  return {t,esc,link,category,url,home,workspace,pick,title,description,share,card,evidence}
}
if (typeof module !== 'undefined') module.exports = view
