'use strict';
const G=window.GEO,X=window.Growth,W=window.Workflow,P=window.Projects,$=id=>document.getElementById(id);
let loaded;try{loaded=P.read(localStorage,G.blank());}catch(e){loaded={lib:P.initial(G.blank()),raw:null,error:'浏览器存储不可用，请及时备份。'};}
let storageSnapshot=null;try{storageSnapshot=localStorage.getItem(P.key);}catch{}let library=loaded.lib,state=W.upgrade(P.active(library)),tab='start',editId=null,filters={batch:'',engine:'',surface:'',region:'',language:''},storageError=loaded.error,recoveryRaw=loaded.raw;
const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function add(p,...nodes){nodes.forEach(n=>p.append(n));return p;}
let lastNotice='',noticeTab;
function note(t){
 lastNotice=t||'';noticeTab=tab;
 $('notice').classList.remove('invalid');
 showNotice();
}
function readableIssue(line){
 const [key,...rest]=line.split(' '),field=config[noticeTab]?.[key];
 const suffix=rest.join(' ');
 const messages={'必填':['请填写','is required.'],'日期无效':['请检查日期','needs a valid date.'],'必须为 http(s) URL':['请输入有效的网址','must be an HTTP or HTTPS URL.'],'不在允许值中':['请重新选择','has an invalid value.']};
 if(field&&messages[suffix]){
  const label=siteUI.label(field.label),[zh,en]=messages[suffix];
  return siteUI.pick(suffix==='必填'?zh+'「'+label+'」。':label+' · '+zh+'。',label+' '+en);
 }
 const translated=siteUI.label(line);
 return siteUI.english&&/[一-龥]/.test(translated)?'Original message (Chinese) · '+translated:translated;
}
function showNotice(){
 $('notice').textContent=lastNotice.split('\n').map(readableIssue).join('\n');
}
function save(){if(recoveryRaw!==null){note('检测到无法恢复的旧工作区。请先导出原始备份，再启用新项目；当前修改仅在内存。');return false;}try{library=P.update(library,state);if(localStorage.getItem(P.key)!==storageSnapshot)throw Error('其他页面修改过项目库，请先导出内存中的备份，再刷新并合并');P.write(localStorage,library);storageSnapshot=localStorage.getItem(P.key);return true;}catch(e){note('无法保存；当前数据仍在内存中，请立即导出。'+e.message);return false;}}
function button(t,fn,cls='secondary'){const b=E('button',t,cls);b.type='button';b.onclick=fn;return b;}
const labels={start:'开始 · 执行计划',opportunities:'机会与缺口',campaigns:'固定采样实验',tasks:'修复与验收',overview:'概览',sources:'引用分析',sampling:'采样计划',questions:'问题库',facts:'事实库',observations:'答案观测',experiments:'实验台',events:'商业事件',audit:'页面体检'};
const S=(label,opts)=>({label,opts}),T=(label,wide=false)=>({label,wide}),A=label=>({label,wide:true,area:true}),D=label=>({label,date:true});
const config={
questions:{prompt:A('自然语言问题'),intent:S('用户意图',G.values.intent),stage:S('需求验证',G.values.stage),audience:T('目标人群 / 场景'),target:T('承接页面 URL（可空）'),evidence:A('用户原话、来源或待验证假设')},
facts:{claim:A('可核查事实 / 主张'),source:T('证据来源 URL'),evidenceType:S('证据类型',G.values.evidenceType),factStatus:S('验证状态',G.values.factStatus),checked:D('核验日期（已核验必填）'),notes:A('补充说明 / 冲突 / 证据有效期')},
observations:{qid:S('对应问题',[]),engine:T('引擎 / 模型'),surface:T('终端（Web / App / API）'),region:T('地区'),language:T('语言'),date:D('采样日期'),batch:T('批次（如 baseline）'),status:S('采样状态',G.values.status),search:S('已联网',G.values.search),mention:S('提及目标品牌',G.values.flag),recommend:S('明确推荐目标品牌',G.values.flag),citation:S('引用自有 URL',G.values.flag),sources:A('答案中实际引用链接，空格/换行分隔'),evidence:A('原始回答 / 核验记录（失败可写原因）')},
experiments:{change:A('单一干预与预注册假设'),before:T('基线批次名'),after:T('复测批次名'),date:D('干预日期'),notes:A('对照页、成本、限制、结果解释')},
events:{date:D('事件日期'),eventType:S('事件类型',G.values.eventType),attribution:S('归因方式',G.values.attribution),amount:T('金额（付费/退款必填）'),currency:T('币种（如 CNY / USD）'),source:T('来源证据（订单脱敏编号 / 访问来源）'),notes:A('说明（不记录客户敏感信息）')}
};
const descriptions={questions:'从真实用户问题开始；未验证的拓词只是需求假设。',facts:'记录实际事实和证据。已核验必须有 URL 与日期；不同来源不一定独立。',observations:'手工记录真实引擎回答。失败或无法判断的结果标为未知；API 与网页结果分开。',experiments:'基于两个已记录批次计算匹配条件的变化；不是因果推断。',events:'一条记录代表一次真实事件；不重复计入同一交易。退款录入正数并单列。'};
function pct(x){return x===null?'—':(x*100).toFixed(1)+'%';}
function metric(p,label,num,sub){add(p,add(E('div',undefined,'metric'),E('span',label),E('strong',num),E('span',sub)));}
function table(p,cols,rows){const wrap=E('div',undefined,'scroll'),t=E('table'),head=E('tr');cols.forEach(c=>head.append(E('th',c)));t.append(add(E('thead'),head));const body=E('tbody');rows.forEach(row=>{const tr=E('tr');row.forEach(c=>{const td=E('td');if(c instanceof Node)td.append(c);else td.textContent=String(c??'—');tr.append(td);});body.append(tr);});t.append(body);wrap.append(t);p.append(wrap);
 if(cols.length>3){
  wrap.tabIndex=0;wrap.setAttribute('role','region');
  wrap.setAttribute('aria-label','数据表格，可左右滚动');
 } }
function overview(p){add(p,E('h3','真实可见性监测'),E('p','比率以每项成功且明确的记录为分母，未知与失败不计入；不是平台全量数据。','muted'));const f=E('div',undefined,'filters');for(const k of Object.keys(filters)){const l=E('label',({batch:'批次',engine:'引擎',surface:'终端',region:'地区',language:'语言'})[k]),s=E('select');let opts=[['','全部'],...Array.from(new Set(state.observations.map(r=>r[k]))).map(x=>[x,x])];opts.forEach(([v,n])=>{const o=E('option',n);o.value=v;s.append(o);});s.value=filters[k];if(s.value!==filters[k])filters[k]='';s.dataset.filter=k;
s.onchange=()=>{filters[k]=s.value;renderPanel();p.querySelector('[data-filter="'+k+'"]').focus({preventScroll:true})};add(f,add(l,s));}p.append(f);
if(Object.values(filters).some(Boolean)){
 const reset=button('清空筛选',()=>{
  for(const key of Object.keys(filters))filters[key]='';
  renderPanel();
  p.querySelector('.filters select').focus();
 });
 reset.id='clear-filters';p.append(reset);
}
const rows=state.observations.filter(r=>Object.keys(filters).every(k=>!filters[k]||r[k]===filters[k]));const v=X.summarize({...state,observations:rows}),m=E('div',undefined,'metrics');metric(m,'成功样本',v.success,siteUI.pick(`失败 ${v.failed} / 全部 ${v.total}`,`Failed ${v.failed} / Total ${v.total}`));for(const [k,l] of [['search','联网率'],['mention','品牌提及率'],['recommend','明确推荐率'],['citation','自有引用率']]){const r=v[k];metric(m,l,pct(r.rate),`${r.k}/${r.n} · ${siteUI.pick('未知','Unknown')} ${r.unknown}${r.interval?siteUI.pick(' · 描述区间 ',' · Interval ')+r.interval.map(pct).join('–'):''}`);}p.append(m);const g=new Map();for(const r of rows){const key=JSON.stringify([r.engine,r.surface,r.region,r.language]);if(!g.has(key))g.set(key,[]);g.get(key).push(r);}add(p,E('h3','分层观测'));if(g.size)table(p,['引擎 / 终端 / 地区 / 语言','成功 / 失败','提及','推荐','自有引用'],[...g].map(([k,rs])=>{const s=X.summarize({...state,observations:rs});return[JSON.parse(k).map(v=>state.demo&&siteUI.english?({'示例引擎':'Demo engine','示例地区':'Sample region'})[v]||v:v).join(' / '),`${s.success} / ${s.failed}`,...['mention','recommend','citation'].map(x=>`${pct(s[x].rate)} (${s[x].k}/${s[x].n})`)];}));else{
 const empty=E('p',state.observations.length?'没有匹配的观测记录。':'还没有观测数据。请先建立问题并记录真实回答。','muted');
 empty.setAttribute('role','status');p.append(empty);
}add(p,E('h3','商业事件（整个项目，非上方筛选）'));const r=G.revenue(state.events);if(Object.keys(r).length)table(p,['币种','直接归因净收入','辅助归因净收入','未知归因净收入'],Object.entries(r).map(([k,x])=>[k,x.direct.toFixed(2),x.assisted.toFixed(2),x.unknown.toFixed(2)]));else p.append(E('p','尚无已记录的付费或退款；不等于零收入。','muted'));p.append(E('p',`${siteUI.pick('问题','Questions')} ${state.questions.length} · ${siteUI.pick('事实','Facts')} ${state.facts.length} · ${siteUI.pick('干预','Changes')} ${state.experiments.length} · ${siteUI.pick('商业事件','Conversions')} ${state.events.length}`,'muted'));}
function uuid(){return globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;}
function form(p,t){p.append(E('p',descriptions[t],'muted'));if(t==='observations'&&!state.questions.length){p.append(button('先创建一个问题',()=>switchTab('questions')));return;}let row=state[t].find(r=>r.id===editId);const f=E('form',undefined,'gridform'),inputs={};for(const [k,c] of Object.entries(config[t])){const l=E('label',c.label,c.wide?'wide':'');let x;if(c.opts){x=E('select');const opts=k==='qid'?state.questions.map(q=>[q.id,q.prompt.slice(0,120)]):c.opts.map(v=>[v,v]);opts.forEach(([v,n])=>{const o=E('option',n);o.value=v;x.append(o);});if(['search','mention','recommend','citation','attribution'].includes(k))x.value='未知';}else{x=E(c.area?'textarea':'input');if(!c.area){if(c.date)x.type='date';else if(k==='amount'){x.inputMode='decimal';}else x.type='text';}x.maxLength=20000;}if(row)x.value=row[k];else if(c.date&&k!=='checked')x.value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);if(k==='currency'&&!row)x.value='CNY';inputs[k]=x;l.append(x);f.append(l);}if(t==='observations'){inputs.citation.title='仅在实际可见引用列表完整时选否；自有范围在开始页配置，系统重新判定。';inputs.status.onchange=()=>{if(inputs.status.value==='失败')for(const k of ['search','mention','recommend','citation'])inputs[k].value='未知';};}const b=E('button',row?'保存修改':'添加记录');b.type='submit';f.append(add(E('div',undefined,'submitrow'),b,...(row?[button('取消编辑',()=>{editId=null;renderPanel();p.querySelector('.records-title')?.focus()})]:[])));f.onsubmit=e=>{e.preventDefault();const r={id:row?.id||uuid()};Object.entries(inputs).forEach(([k,v])=>r[k]=v.value.trim());const errs=G.validateRow(t,r,state);if(errs.length){
 note(errs.join('\n'));
 const fields=errs.map(message=>inputs[message.split(' ')[0]]).filter(Boolean);
 for(const input of Object.values(inputs)){
  if(fields.includes(input)){
   input.setAttribute('aria-invalid','true');
   input.setAttribute('aria-describedby','notice');
  }else{
   input.removeAttribute('aria-invalid');
   input.removeAttribute('aria-describedby');
  }
 }
 $('notice').classList.add('invalid');
 (fields[0]||b).focus();
 return;
}if(!row&&state[t].length>=10000){note('记录已达到 10000 条上限；请备份后新建项目。');return;}const updated={...state,[t]:row?state[t].map(a=>a.id===r.id?r:a):[...state[t],r]};const locked=W.validate(updated);if(locked.length){note(locked.slice(0,6).join('\n'));return;}state=updated;editId=null;note('记录已更新。');save();renderPanel();
 p.querySelector('.records-title')?.focus();
};
f.oninput=()=>{
 if(!$('notice').classList.contains('invalid'))return;
 const values=Object.fromEntries(Object.entries(inputs).map(([key,input])=>[key,input.value.trim()]));
 const current=G.validateRow(t,{...values,id:row?.id||'draft'},state);
 const remaining=lastNotice.split('\n').filter(issue=>current.includes(issue));
 for(const [key,input] of Object.entries(inputs)){
  if(!remaining.some(issue=>issue.startsWith(key+' '))){
   input.removeAttribute('aria-invalid');
   input.removeAttribute('aria-describedby');
  }
 }
 lastNotice=remaining.join('\n');showNotice();
 if(!lastNotice)$('notice').classList.remove('invalid');
};
p.append(f);}
function records(p,t){if(!state[t].length){p.append(E('p','暂无记录。','muted'));return;}const fields=Object.keys(config[t]);table(p,fields.map(k=>config[t][k].label).concat('操作'),state[t].slice(-200).reverse().map(r=>fields.map(k=>k==='qid'?(state.questions.find(q=>q.id===r[k])?.prompt||r[k]):r[k]||'—').concat([add(E('div'),button('编辑',()=>{editId=r.id;renderPanel();p.querySelector('.gridform :is(input,textarea,select)')?.focus()}),button('删除',()=>{if(t==='questions'&&(state.observations.some(o=>o.qid===r.id)||state.workflow.panels.some(p=>p.rows.some(x=>x.qid===r.id)))){note('该问题已有观测记录，不能删除。');return;}if(!confirm('确定删除这条本地记录？建议先导出备份。'))return;const d={...state,[t]:state[t].filter(x=>x.id!==r.id)};const err=W.validate(d);if(err.length){note(err.slice(0,6).join('\n'));return;}state=d;if(editId===r.id)editId=null;note('记录已删除。');save();renderPanel();},'secondary danger'))])));if(state[t].length>200)p.append(E('p','仅展示最近200条；JSON 导出包含完整数据。','muted'));if(t==='experiments'){p.append(E('h3','匹配面板差值'));for(const r of state.experiments){const div=E('div',undefined,'callout');div.append(E('strong',r.change));const rows=['mention','recommend','citation'].map(k=>{const a=X.experiment(state,r,k);return[({mention:'提及',recommend:'推荐',citation:'自有引用'})[k],`${a.matched}（${a.beforeCells}/${a.afterCells}）`,pct(a.pre),pct(a.post),a.delta===null?'—':`${(a.delta*100).toFixed(1)} pp`,a.warnings.join('；')];});table(div,['指标','匹配组合（基线/复测）','基线','复测','差值','可信度提示'],rows);div.append(E('p','按问题、引擎、终端、地区、语言匹配并等权平均；观测量不同、时间混杂或缺失仍可能影响结果。','muted'));p.append(div);}}}
function auditSummary(out,findings,isExample){
 const advice={
  noindex:['先确认页面是否应公开。若有意限制索引，请保留现状。','Confirm the page is public before changing any indexing restriction.'],
  title:['补充能区分该页面的标题。','Add a specific page title.'],
  h1:['检查主标题是否说明页面用途。','Make the primary heading describe the page.'],
  description:['用一句话概括页面用途。','Summarize the page in its description.'],
  body:['确认主要内容在渲染后可阅读。','Check that the main content is readable after rendering.'],
  jsonld:['先修复无法解析的 JSON-LD。','Fix the invalid JSON-LD syntax.']
 };
 const issues=findings.filter(f=>Object.hasOwn(advice,f.code)).sort((a,b)=>a.priority.localeCompare(b.priority));
 const section=E('div');section.id='check-summary';section.tabIndex=-1;
 const message=E('div');message.setAttribute('role','status');
 const heading=E('strong'), action=E('p');
 const share=button('',e=>{
  const url=new URL(location.href);url.search='?module=audit';url.hash='overview';siteUI.copyLink(e.currentTarget,url);
 });
 const review=button('');review.dataset.ask='';
 const first=issues[0];
 function language(){
  const choose=siteUI.pick;
  heading.textContent=first?choose(issues.length+' 项需复核','Checks to review · '+issues.length)+'   /   '+first.priority+' '+first.code:choose('静态检查完成','Static checks complete');
  if(isExample)heading.textContent=choose('示例 · 不存入项目','Sample · not saved')+' / '+heading.textContent;
  action.textContent=first?choose(...advice[first.code]):choose('再核实 HTTP 响应、robots.txt 与索引情况。','Next verify the HTTP response, robots.txt and indexing.');
  share.textContent=choose('分享体检工具，不含源码','Share checker without HTML');
  review.textContent=choose('咨询企业内容获客','Discuss content strategy')+' ↗';
 }
 language();section.updateText=language;
 message.append(heading,action);section.append(message,share,review);out.prepend(section);
 resultPath.mark('activated');
}
window.addEventListener('site-language',()=>{
 $('check-summary')?.updateText();
 const sample=document.querySelector('.sample-audit');
 if(sample)document.querySelector('#panel textarea')?.setAttribute('aria-label',siteUI.pick('网页 HTML 源码','Page HTML source'));
 if(sample)sample.textContent=siteUI.pick('用示例试一次','Run sample');
});

function audit(p){p.append(E('p','粘贴你有权检查的网页 HTML 源代码。本地解析，不请求网站；不检查真实 HTTP、robots.txt、索引或排名。','muted'));const target=E('input');target.placeholder='https://your-site.example/page';target.value=X.scopes(state.profile)[0]||'';const tl=E('label','目标页面 URL（保存修复任务时必填）');tl.append(target);p.append(tl);const inp=E('textarea');inp.setAttribute('aria-label',siteUI.pick('网页 HTML 源码','Page HTML source'));inp.placeholder='<!doctype html> ...';inp.rows=9;const out=E('div');
 const sampleCode='<title>Example</title><meta name="robots" content="noindex"><h1>Example</h1>';
 const runCheck=button('运行本地检查',()=>{out.replaceChildren();if(!inp.value.trim()){out.append(E('p',siteUI.pick('请先粘贴 HTML。','Paste HTML to check.')));inp.focus();return;}if(inp.value.length>2000000){out.append(E('p','HTML 超过 2MB 字符限制。'));return;}const template=document.createElement('template');template.innerHTML=inp.value;const d=template.content;const q=s=>d.querySelector(s),attr=(s,k)=>q(s)?.getAttribute(k)||'';const json=[...d.querySelectorAll('script[type="application/ld+json"]')];let valid=0;json.forEach(j=>{try{const x=JSON.parse(j.textContent);if(x&&typeof x==='object')valid++;}catch{}});const h=d.querySelectorAll('h1').length,robots=[...d.querySelectorAll('meta[name]')].filter(n=>['robots','googlebot','oai-searchbot'].includes(n.getAttribute('name').toLowerCase())).map(n=>n.getAttribute('content')||'').join('; ');const clone=d.cloneNode(true);clone.querySelectorAll('script,style,noscript,template,title,head,[hidden]').forEach(n=>n.remove());const text=(clone.textContent||'').replace(/\s+/g,' ').trim();table(out,['项目','观测','下一步'],[['Title',q('title')?.textContent||'缺失','准确描述页面'],['Description',attr('meta[name="description"]','content')||'缺失','补充准确摘要'],['H1',h,'检查主标题结构'],['Canonical',attr('link[rel="canonical"]','href')||'未声明','核对目标 URL'],['Robots meta',robots||'未声明',/\bnoindex\b/i.test(robots)?'发现 noindex，确认是否有意':'仍需核实 HTTP 头、robots.txt 与实际索引'],['JSON-LD',add(E('span'),E('span',`${valid}/${json.length} `),E('span','可解析')),'只验证 JSON 语法，不验证 Schema 或内容一致性'],['正文文本近似字符',text.length,'不代表渲染后可见性或内容质量']]);out.append(E('p','检查结果是启发式技术诊断，不是 GEO 分数或真实索引结果。','muted'));const findings=[];const finding=(priority,code,observed,action,accept)=>findings.push({priority,code,observed,action,accept});if(!q('title')?.textContent.trim())finding('P1','title','粘贴源码中缺少非空 title','补充准确且独特的页面标题','修复后的源代码包含真实标题');if(!h||![...d.querySelectorAll('h1')].some(x=>x.textContent.trim()))finding('P1','h1','源码中无非空 H1','添加描述主要任务的可见标题','真实页面主标题可见');if(!attr('meta[name="description"]','content').trim())finding('P2','description','缺少页面摘要','写明真实能力和适用场景','摘要与内容一致');if(/\b(noindex|none)\b/i.test(robots))finding('P0','noindex',robots,'确认是否有意禁止索引，仅修复应公开页面','实际页面和 HTTP 头已核验，不误公开私密内容');if(valid!==json.length)finding('P1','jsonld',`${valid}/${json.length} 可解析`,'修复或删除无效 JSON-LD','结构化数据可解析，且与可见内容一致');if(text.length<100)finding('P1','body',`静态正文约 ${text.length} 字符`,'确认主要任务及证据可读取，避免仅有 JS 空壳','实际用户与授权抓取方式可读主要内容');finding('待核验','http-robots-index','只检查了用户粘贴的静态源码','核查真实 HTTP、根 robots.txt 与站长平台索引状态','实际记录 HTTP、robots 及官方数据，明确未知');auditSummary(out,findings,inp.value===sampleCode);if(inp.value===sampleCode)return;document.dispatchEvent(new Event("aw:audit"));out.append(button('保存诊断并生成修复任务',()=>{try{commitState(W.auditImport(state,{url:target.value.trim(),title:q('title')?.textContent||'',findings},today()),'已保存本地诊断与修复任务；实际 HTTP、robots 和索引仍待核验。');}catch(e){note(e.message);} }));});
 const sample=button(siteUI.pick('用示例试一次','Run sample'),()=>{
  if(inp.value.trim())return;
  inp.value=sampleCode;
  sample.hidden=true;runCheck.click();$('check-summary')?.focus();
 });
 sample.classList.add('sample-audit');
 inp.oninput=()=>{sample.hidden=!!inp.value.trim();out.replaceChildren();};
 p.append(inp,runCheck,sample,out);
}
function bulk(p){const wrap=E('div',undefined,'callout');wrap.append(E('strong','批量导入真实观测 CSV'),E('p','在「采样计划」下载完整模板。执行后填写日期 YYYY-MM-DD、状态成功/失败、联网/提及/推荐/引用为是/否/未知、来源 URL 与原始证据。保持 ID 与问题 ID 不变。固定面板会核验 ID、批次和采样条件；整批先校验再确认，有任一错误不会写入。','muted'));const input=E('input');input.type='file';input.accept='.csv,text/csv';input.setAttribute('aria-label','导入观测 CSV');input.onchange=async()=>{const f=input.files[0];if(!f)return;try{if(f.size>10*1024*1024)throw Error('CSV 文件超过 10MB');const projectId=library.active;const text=await f.text();if(projectId!==library.active)throw Error("项目已切换，请重试");const r=W.append(state,text);if(!confirm(`已校验 ${r.count} 条观测，追加到当前工作区？`))return;state=r.data;note(`已追加 ${r.count} 条观测。`);save();renderPanel();}catch(e){note('批量导入失败（未写入）：'+e.message);}finally{input.value='';}};wrap.append(input);p.append(wrap);}
function labStats(){
 $('question-n').textContent=state.questions.length;
 $('answer-n').textContent=state.observations.length;
 $('rate').textContent=pct(X.summarize(state).citation.rate);
 $('module-picker').value=tab;
}
function renderPanel(){labStats();const p=$('panel');p.replaceChildren();if(tab==='start')start(p);else if(tab==='opportunities')opportunitiesUI(p);else if(tab==='campaigns')campaignUI(p);else if(tab==='tasks')tasksUI(p);else if(tab==='sampling')sampling(p);else if(tab==='sources')sources(p);else if(tab==='overview')overview(p);else if(tab==='audit')audit(p);else{if(tab==='observations')bulk(p);form(p,tab);
 const heading=E('h3','记录明细','records-title');
 heading.tabIndex=-1;heading.setAttribute('aria-describedby','notice');p.append(heading);
 records(p,tab);}}
function switchTab(t){if($('notice').classList.contains('invalid'))note('');const fromTab=$('tabs').contains(document.activeElement);tab=t;editId=null;render();if(!fromTab)$('panel').focus({preventScroll:true});if(fromTab)$('tabs').querySelector('[aria-selected="true"]')?.focus();}
function render(){const picker=$('project-select');picker.replaceChildren();for(const pr of library.projects){const o=E('option',pr.id===library.active?state.name:pr.data.name);o.value=pr.id;picker.append(o);}picker.value=library.active;$('project-name').textContent=state.name+(state.demo&&!state.name.includes('DEMO')?' · DEMO':'');const ts=$('tabs');ts.replaceChildren();for(const [k,v] of Object.entries(labels)){const b=button(v,()=>switchTab(k));b.setAttribute('role','tab');b.setAttribute('aria-selected',String(tab===k));b.id='tab-'+k;b.tabIndex=tab===k?0:-1;b.setAttribute('aria-controls','panel');b.onkeydown=e=>{const keys=Object.keys(labels),i=keys.indexOf(k);let next;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=keys[(i+1)%keys.length];else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=keys[(i+keys.length-1)%keys.length];else if(e.key==='Home')next=keys[0];else if(e.key==='End')next=keys[keys.length-1];else return;e.preventDefault();switchTab(next);};ts.append(b);}$('panel').setAttribute('aria-labelledby','tab-'+tab);renderPanel();}
function resetView(d){state=W.upgrade(d);filters={batch:'',engine:'',surface:'',region:'',language:''};tab=d.demo?'overview':'start';editId=null;note(d.demo?'当前为虚构示例数据，不得当作实际结果。':'已切换项目。');render();}
function replace(d){try{if(recoveryRaw!==null)throw Error('请先处理原始备份');library=P.update(library,state);d=W.upgrade(d);if(d.demo&&!d.profile.scope)d.profile={brand:'DEMO 示例工具',scope:'https://example.com/tool',offer:'虚构的批量水印工具',audience:'虚构自媒体创作者',goal:'工具使用'};library=P.add(library,d);resetView(d);save();}catch(e){note(e.message);}}
function confirmReplace(){return true;}
$('new').onclick=()=>replace(G.blank());$('demo').onclick=()=>replace(G.demo());$('rename').onclick=()=>{const n=prompt(siteUI.pick('项目名称','Project name'),state.name);if(n&&n.trim()){state.name=n.trim().slice(0,120);save();render();}};
$('project-select').onchange=e=>{const id=e.target.value;try{if(recoveryRaw!==null)throw Error('请先处理原始备份');library=P.select(P.update(library,state),id);resetView(P.active(library));save();}catch(e){note(e.message);render();}};
$('export-all').onclick=()=>downloadText('FreeGEO-projects.json',JSON.stringify(P.update(library,state),null,2),'application/json');
$('import-all').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>10*1024*1024)throw Error('文件过大');const incoming=P.validate(JSON.parse(await f.text()));if(!confirm('将整个项目库导入为新的当前项目库？请先下载已有完整备份。'))return;if(localStorage.getItem(P.key)!==storageSnapshot)throw Error('其他页面已经更新项目库。请先导出本页备份，再刷新后重新恢复；没有覆盖任何数据。');P.write(localStorage,incoming);storageSnapshot=localStorage.getItem(P.key);library=incoming;recoveryRaw=null;resetView(P.active(library));}catch(err){note('恢复失败：'+err.message);}};
$('export').onclick=()=>{const b=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),a=E('a'),u=URL.createObjectURL(b);a.href=u;a.download='freegeo-workspace.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
$('import').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>10*1024*1024)throw Error('文件超过 10 MB。');const x=JSON.parse(await file.text()),err=W.validate(x);if(err.length)throw Error(err.slice(0,8).join('\n'));if(confirmReplace())replace(x);}catch(err){note('导入失败：'+err.message);}};
function downloadText(name,text,type='text/plain'){const blob=new Blob([text],{type}),a=E('a'),u=URL.createObjectURL(blob);a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function start(p){p.append(E('h3','1 · 填写业务资料'),E('p','填入品牌、客户和网址，生成按优先级排序的执行计划。工具不会自动请求网站或调用 AI。','muted'));const form=E('form',undefined,'gridform'),inputs={};for(const [k,l] of Object.entries({brand:'品牌 / 产品名称',audience:'目标客户',scope:'自有 URL 范围（每行一个，可包含路径）',offer:'真实产品能力 / 服务',goal:'核心转化目标'})){const label=E('label',l,k==='scope'?'wide':'');const input=E(k==='goal'?'select':k==='scope'||k==='offer'?'textarea':'input');if(k==='goal')X.goals.forEach(v=>input.append(E('option',v)));input.value=state.profile[k];input.maxLength=2000;if(k==='scope')input.placeholder='https://example.com/your-product/\nhttps://www.example.com/';label.append(input);if(k==='brand')input.placeholder='FreeGEO';if(k==='audience')input.placeholder='例如，内容团队';form.append(label);inputs[k]=input;}const submit=E('button','保存业务资料并更新计划');submit.type='submit';form.append(submit);form.onsubmit=e=>{e.preventDefault();const profile=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value.trim()]));const err=W.validate({...state,profile});if(err.length){note(err.join('\n'));return;}state.profile=profile;note('业务资料已保存；自有引用已按范围重新计算。');save();renderPanel();};p.append(form,add(E('div',undefined,'callout'),E('strong','下一步 · 验证问题'),E('p','验证问题 → 固定面板 → 修复任务 → 复测 → 真实业务事件。'),button('找机会与缺口',()=>switchTab('opportunities')),button('建立固定采样实验',()=>switchTab('campaigns'))),E('p','自有范围为严格主机名和路径边界；请分别声明 www、子域及 GitHub Pages 项目路径。系统不会假定整个 github.io 都属于你。','muted'),E('h3','2 · 执行计划（按优先级）'));for(const a of X.plan(state)){const div=E('div',undefined,'callout action-card');add(div,E('strong',`${a.priority} · ${a.title}`),E('p',a.reason,'muted'),E('p',a.action),E('p','验收：'+a.accept,'muted'),button('打开对应工具',()=>switchTab(a.tab)),button('加入修复台账',()=>{try{if(state.workflow.tasks.some(t=>t.title===a.title&&t.status!=='已验收'&&t.status!=='不适用'))throw Error('已有未关闭的同名任务');state=W.taskFrom(state,{priority:a.priority,title:a.title,evidence:a.reason,action:a.action,acceptance:a.accept});note('已加入任务台账');save();renderPanel();}catch(e){note(e.message);}}));p.append(div);}p.append(E('h3','3 · 导出可交付报告'),E('p','包含原始分母、可信度提示、来源分析、实验和下一步动作，可交给技术团队执行。','muted'),button('下载 Markdown 执行报告',()=>downloadText('FreeGEO-执行报告.md',W.report(state),'text/markdown')));}
function sources(p){add(p,E('h3','实际引用来源'),E('p','每个回答中的同一 URL 只计算一次；仅代表用户记录的引用，不等于平台权重。','muted'));const data=X.sourceReport(state);if(!data.length){p.append(E('p','还没有带真实 URL 的答案观测。','muted'),button('记录第一个答案',()=>switchTab('observations')));return;}table(p,['URL','来源类型','出现回答数','涉及问题数'],data.slice(0,300).map(x=>[x.url,x.own?'自有范围':'外部',x.count,x.questions]));p.append(button('导出来源 CSV',()=>downloadText('FreeGEO-sources.csv',X.csv(data,['url','own','count','questions']),'text/csv')));if(data.length>300)p.append(E('p','页面仅展示前 300 行，导出含全部。','muted'));}
function sampling(p){p.append(E('h3','生成固定采样面板'),E('p','使用已验证的真实用户问题，避免用品牌提示词诱导推荐。请在真实搜索入口的新会话执行，前后保持条件一致。','muted'));const form=E('form',undefined,'gridform'),controls={};for(const [k,label,value] of [['engines','AI 入口 / 模型（每行一个）','ChatGPT Search'],['surfaces','终端（每行一个）','Web'],['region','地区','CN'],['language','语言','zh-CN'],['batch','批次','baseline'],['repeats','每个组合重复次数','3']]){const l=E('label',label),input=E(k==='engines'||k==='surfaces'?'textarea':'input');input.value=value;if(k==='repeats'){input.type='number';input.min=1;input.max=20;input.step=1;}controls[k]=input;l.append(input);form.append(l);}const submit=E('button','生成并下载采样任务 CSV');submit.type='submit';form.append(submit);const status=E('p',undefined,'muted');form.onsubmit=e=>{e.preventDefault();try{const rows=X.samplePlan(state,...['engines','surfaces'].map(k=>controls[k].value.split('\n').map(s=>s.trim()).filter(Boolean)),...['region','language','batch'].map(k=>controls[k].value.trim()),Number(controls.repeats.value));const records=rows.map(r=>({...r,id:uuid(),date:'',status:'',search:'未知',mention:'未知',recommend:'未知',citation:'未知',sources:'',evidence:''}));downloadText('FreeGEO-sampling-plan.csv',X.csv(records,['prompt','attempt',...G.fields.observations]),'text/csv');status.textContent=`已生成 ${rows.length} 个待执行任务。实际执行后填写 date、status、search、mention、recommend、citation、sources、evidence，再导回答案观测。`;}catch(err){status.textContent=err.message;}};p.append(form,status,button('执行完毕后记录真实答案',()=>switchTab('observations')));}
function today(){return new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);}
function commitState(d,msg){const err=W.validate(d);if(err.length)throw Error(err.slice(0,8).join('\n'));state=d;note(msg);save();renderPanel();}
function opportunitiesUI(p){p.append(E('h3','机会研究 · 需求与内容缺口'),E('p','问题建议由你的业务资料本地组合，不是搜索量或真实市场证据。先验证客户原话，再进入固定采样。','muted'));const hs=W.hypotheses(state);if(hs.length){const box=E('div',undefined,'callout');box.append(E('strong','待验证问题建议'));const selected=[];for(const h of hs){const l=E('label',undefined,'checkline'),c=E('input');c.type='checkbox';c.checked=false;selected.push([c,h]);l.append(c,E('span',h.intent+' · '+h.prompt));box.append(l);}box.append(button('将勾选问题加入假设库',()=>{try{const qs=selected.filter(([c])=>c.checked).map(([,h])=>({id:uuid(),...h,stage:'假设',target:'',evidence:'本地生成假设，尚无真实用户证据'}));if(!qs.length)throw Error('请至少勾选一条');commitState({...state,questions:[...state.questions,...qs]},`新增 ${qs.length} 条待验证假设`);}catch(e){note(e.message);}}));p.append(box);}else p.append(E('p','暂无新问题建议；先补齐业务资料或添加真实问题。','muted'));const rows=W.opportunities(state);if(rows.length){table(p,['问题 / 意图','阶段','承接页','实际样本 / 自有引用','外部域名（出现回答数）','缺口'],rows.slice(0,300).map(q=>[q.prompt+' / '+q.intent,q.stage,q.target||'未设置',`${q.total} / ${q.citation.k}/${q.citation.n}`,q.external.map(x=>x.join(': ')).join('\n')||'暂无',q.gaps.join('\n')||'未发现所列缺口']));}const brief=E('select');for(const q of state.questions.filter(q=>q.stage==='已验证')){const o=E('option',q.prompt);o.value=q.id;brief.append(o);}if(brief.options.length){const lab=E('label','选择一个已验证问题，生成页面优化任务包');lab.append(brief);p.append(add(E('div',undefined,'callout'),lab,button('下载事实驱动内容 Brief',()=>{try{downloadText('FreeGEO-content-brief.md',W.contentBrief(state,brief.value),'text/markdown');}catch(e){note(e.message);}})));}const comp=E('div',undefined,'callout');comp.append(E('h3','竞品实际引用对比'),E('p','只对实际记录的 URL 进行范围匹配；不是竞品推荐率，不是平台市场份额。零次表示此批成功回答未记录相关 URL，不代表平台未引用。','muted'));const cf=E('form',undefined,'gridform'),n=E('input'),u=E('input'),nl=E('label','竞品名称'),ul=E('label','竞品网址范围');nl.append(n);ul.append(u);const cb=E('button','添加竞品');cb.type='submit';cf.append(nl,ul,cb);cf.onsubmit=e=>{e.preventDefault();try{if((state.workflow.competitors||[]).some(c=>c.scope===u.value.trim()))throw Error('该范围已存在');commitState({...state,workflow:{...state.workflow,competitors:[...(state.workflow.competitors||[]),{name:n.value.trim(),scope:u.value.trim()}]}},'已添加竞品范围');}catch(e){note(e.message);}};comp.append(cf);for(const [i,c] of (state.workflow.competitors||[]).entries())comp.append(add(E('div'),E('span',c.name+' · '+c.scope+' '),button('移除竞品',()=>{if(!confirm('仅移除竞品定义，原始观测不删除。继续？'))return;commitState({...state,workflow:{...state.workflow,competitors:state.workflow.competitors.filter((_,j)=>i!==j)}},'已移除竞品范围');})));table(comp,['品牌','已记录出现次数 / 成功回答数','范围'],W.compareCompetitors(state).map(c=>[c.name,`${c.observed}/${c.denominator}`,c.scopes.join('\n')]));p.append(comp);p.append(button('去问题库核验与绑定页面',()=>switchTab('questions')),button('下载问题缺口 CSV',()=>downloadText('FreeGEO-opportunities.csv',X.csv(rows.map(q=>({...q,gaps:q.gaps.join('; '),external:q.external.map(x=>x.join(': ')).join('; '),citation:`${q.citation.k}/${q.citation.n}`})),['id','prompt','stage','intent','target','total','citation','external','gaps']),'text/csv')));}
function campaignUI(p){p.append(E('h3','固定采样实验 · 可重现的前后比较'),E('p','面板保存问题原文和采样条件。使用真实 AI 入口逐条执行；未执行、失败、未知保留为不同状态。面板不会自动产生回答。','muted'));const f=E('form',undefined,'gridform'),c={};for(const [k,label,v] of [['name','面板名称','首轮 GEO 实验'],['engines','入口 / 模型（每行一个）','ChatGPT Search'],['surfaces','终端（每行一个）','Web'],['region','地区','CN'],['language','语言','zh-CN'],['repeats','每组合重复次数','3']]){const l=E('label',label),a=E(['engines','surfaces'].includes(k)?'textarea':'input');a.value=v;if(k==='repeats'){a.type='number';a.min=1;a.max=20;a.step=1;}c[k]=a;l.append(a);f.append(l);}const submit=E('button','锁定问题并创建采样面板');submit.type='submit';f.append(submit);f.onsubmit=e=>{e.preventDefault();try{const params=Object.fromEntries(Object.entries(c).map(([k,a])=>[k,a.value.trim()]));for(const k of ['engines','surfaces'])params[k]=params[k].split('\n').map(x=>x.trim()).filter(Boolean);params.repeats=Number(params.repeats);params.created=today();const r=W.createPanel(state,params);commitState(r.data,`已锁定 ${r.panel.rows.length} 组条件，每阶段对应一份固定模板。`);}catch(e){note(e.message);}};p.append(f);for(const panel of state.workflow.panels){const box=E('div',undefined,'callout'),v=W.panelProgress(state,panel);box.append(E('h3',panel.name),E('p',`基线 ${v.baseline.recorded}/${v.baseline.expected}（失败 ${v.baseline.failed}）；复测 ${v.retest.recorded}/${v.retest.expected}（失败 ${v.retest.failed}）；双成功 ${v.paired}。`));const cols=['prompt','attempt',...G.fields.observations];for(const [phase,label] of [['baseline','基线'],['retest','复测']])box.append(button(`下载${label}未完成任务 CSV`,()=>{const rows=W.panelRowsFor(state,panel,phase);if(!rows.length){note('该阶段所有任务已有记录');return;}downloadText(`FreeGEO-${phase}.csv`,X.csv(rows,cols),'text/csv');}));box.append(button('回填实际结果',()=>switchTab('observations')));const ex=state.experiments.find(e=>e.before===panel.before&&e.after===panel.after);if(ex){box.append(E('p','已登记干预：'+ex.change));for(const k of ['mention','recommend','citation']){const r=X.experiment(state,ex,k);box.append(E('p',`${k}: ${pct(r.pre)} → ${pct(r.post)}；匹配 ${r.matched} 组。${r.warnings.join('；')}`,'muted'));}}else{const q=E('form',undefined,'gridform'),l=E('label','实际干预日期'),dt=E('input');dt.type='date';dt.value=today();l.append(dt);const l2=E('label','实际修改 / 预注册假设'),a=E('textarea');l2.append(a);const b=E('button','登记干预（绑定固定批次）');b.type='submit';q.append(l,l2,b);q.onsubmit=e=>{e.preventDefault();try{if(v.baseline.recorded!==v.baseline.expected)throw Error('先完成全部基线尝试，失败也要记录');const ex={id:uuid(),change:a.value.trim(),before:panel.before,after:panel.after,date:dt.value,notes:'固定面板；同日排除；非随机对照'};const err=G.validateRow('experiments',ex,state);if(err.length)throw Error(err.join('\n'));if(state.observations.some(o=>o.batch===panel.before&&o.date>=ex.date))throw Error('干预日期必须晚于所有基线记录，按日记录同日不参与比较');commitState({...state,experiments:[...state.experiments,ex]},'干预已登记，按相同条件复测。');}catch(e){note(e.message);}};box.append(q);}p.append(box);}if(!state.workflow.panels.length)p.append(E('p','尚无固定面板。需要至少一条已验证问题。','muted'));}
function taskSummary(){
 const count=state.workflow.tasks.filter(t=>t.status==='已验收').length;
 return siteUI.pick(`任务 ${state.workflow.tasks.length} · 已验收 ${count}`,`Tasks ${state.workflow.tasks.length} · Accepted ${count}`);
}
window.addEventListener('site-language',()=>{
 showNotice();
 if(tab==='overview')renderPanel();
 const status=document.querySelector('.task-total');
 if(status)status.textContent=taskSummary();
});
function tasksUI(p){p.append(E('h3','执行与验收台账'),E('p','从执行计划加入任务，或导入 Site Doctor 的实际 JSON。只有记录执行凭证、复核凭证、复核者与日期才能标为已验收。验收为用户声明，不是独立认证。','muted'));const file=E('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','导入技术诊断 JSON');const date=E('input');date.type='date';date.value=today();const dl=E('label','诊断实际采集日期');dl.append(date);file.onchange=async()=>{const f=file.files[0];if(!f)return;const projectId=library.active;try{if(f.size>2*1024*1024)throw Error('诊断文件过大');const a=JSON.parse(await f.text());if(projectId!==library.active)throw Error('项目已切换，请重试');const d=W.auditImport(state,a,date.value);if(!confirm(`导入 ${a.url} 的 ${a.findings.length} 条诊断结果，并生成修复任务？`))return;commitState(d,'已保存诊断证据与修复任务');}catch(e){note(e.message);}finally{file.value='';}};p.append(add(E('div',undefined,'callout'),E('strong','导入 Site Doctor 诊断'),E('p','在终端运行 python3 site_doctor.py --live --url YOUR_URL --json > audit.json；也可离线审查已保存源码。仅导入你有权检查的页面。','muted'),dl,file));const newForm=E('form',undefined,'gridform'),inputs={};for(const [k,l] of [['priority','优先级'],['title','任务标题'],['target','目标 URL（可空）'],['evidence','问题证据'],['action','具体修复动作'],['acceptance','可核验验收条件']]){const label=E('label',l),a=E(k==='priority'?'select':['evidence','action','acceptance'].includes(k)?'textarea':'input');if(k==='priority')for(const v of W.priorities)a.append(E('option',v));label.append(a);inputs[k]=a;newForm.append(label);}const b=E('button','创建修复任务');b.type='submit';newForm.append(b);newForm.onsubmit=e=>{e.preventDefault();try{commitState(W.taskFrom(state,{...Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.value.trim()])),created:today()}),'已创建任务');}catch(e){note(e.message);}};p.append(newForm,button('下载 AI 工程执行任务包',()=>downloadText('FreeGEO-agent-task.md',W.agentBrief(state),'text/markdown')),E('h3',taskSummary(),'task-total'));for(const t of [...state.workflow.tasks].sort((a,b)=>W.priorities.indexOf(a.priority)-W.priorities.indexOf(b.priority))){const card=E('div',undefined,'callout');card.append(E('strong',`${t.priority} · ${t.title} · ${t.status}`),E('p','目标：'+(t.target||'未指定')),E('p','证据：'+t.evidence),E('p','修复：'+t.action),E('p','验收条件：'+t.acceptance));const f=E('form',undefined,'gridform'),c={};for(const [k,l] of [['status','任务状态'],['execution','执行凭证（差异、commit、记录等）'],['verification','复核凭证 / 不适用理由'],['verifiedBy','复核者'],['verifiedDate','复核日期']]){const label=E('label',l),a=E(k==='status'?'select':['execution','verification'].includes(k)?'textarea':'input');if(k==='status')for(const v of W.stages)a.append(E('option',v));if(k==='verifiedDate')a.type='date';a.value=t[k];label.append(a);c[k]=a;f.append(label);}const sb=E('button','保存任务进展');sb.type='submit';f.append(sb);f.onsubmit=e=>{e.preventDefault();try{commitState(W.taskUpdate(state,t.id,Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.value.trim()]))),'已更新任务证据');}catch(e){note(e.message);}};card.append(f);p.append(card);}if(!state.workflow.tasks.length)p.append(E('p','没有修复任务，先执行诊断。','muted'));}
for(const [name,label] of Object.entries(labels)){
 const option=E('option',label);option.value=name;$('module-picker').append(option);
}
$('module-picker').onchange=e=>switchTab(e.target.value);
document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{
 switchTab(b.dataset.lab); $('overview').scrollIntoView();
});
$('lab-link').onclick=e=>{
 const url=new URL(location.href);
 url.search='?module='+tab; url.hash='overview';
 siteUI.copyLink(e.currentTarget,url);
};
const requestedTab=new URL(location.href).searchParams.get('module');
if(Object.hasOwn(labels,requestedTab))tab=requestedTab;
document.addEventListener('click',e=>{if(!e.target.closest('#manage'))$('manage').open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('manage').open){$('manage').open=false;$('manage').querySelector('summary').focus()}});
render();if(recoveryRaw!==null){const b=button('下载未识别的原始备份',()=>{downloadText('FreeGEO-recovery.json',recoveryRaw,'application/json');});const reset=button('确认启用新工作区',()=>{if(!confirm('确认已下载旧数据备份？允许用当前工作区替换旧数据。'))return;recoveryRaw=null;if(save())note('已允许保存当前工作区。');b.remove();reset.remove();});$('notice').after(b,reset);}if(storageError)note(storageError);else if(state.demo)note('当前为虚构示例数据，不得当作实际结果。');

$('copy-wechat').onclick=async()=>{const status=$('wechat-status');try{await navigator.clipboard.writeText('AIPMAndy');status.textContent='已复制微信号。';}catch{status.textContent='无法自动复制，请手动复制 AIPMAndy。';}};
