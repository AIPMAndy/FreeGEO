#!/usr/bin/env node
'use strict';
// Independent FreeGEO implementation; workflow inspiration: Jason Zhu, MIT, https://jasonzhu.ai/zh/skills/seo-content-factory-audit (2026-12-02).
function plan(input) {
  const fail=m=>{throw Error(m)};
  const norm=s=>String(s??"").normalize("NFKC").trim().toLowerCase().replace(/\s+/g," ");
  const day=s=>{if(typeof s!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(s))fail("Invalid date: "+s);const n=Date.parse(s+"T00:00:00Z");if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==s)fail("Invalid date: "+s);return n};
  const url=s=>{if(typeof s!=="string"||!/^https?:\/\/[a-z0-9]+(?:[.-][a-z0-9]+)*(?:\/[^\s#?\\]*)?$/i.test(s))fail("Use canonical HTTP(S) URL with ASCII hostname, no query or fragment");return s.replace(/^(https?:\/\/[^/]+)/i,x=>x.toLowerCase()).replace(/^(https?:\/\/[^/]+)$/i,"$1/")};
  const num=(v,k,max=Infinity)=>{if(v==null)return null;if(typeof v!=="number"||!Number.isFinite(v)||v<0||v>max)fail("Invalid "+k);return v};
  const flag=(v,k)=>{if(v==null)return null;if(typeof v!=="boolean")fail("Invalid "+k);return v};
  if(!input||!Array.isArray(input.pages)||input.pages.length>200)fail("pages must be an array of up to 200 rows");
  const now=day(input.as_of),cool=input.cooldown_days??60;
  if(!Number.isInteger(cool)||cool<0||cool>365)fail("Invalid cooldown_days");
  const seen=new Set();
  const rows=input.pages.map(p=>{
    if(!p||typeof p.intent!=="string"||!norm(p.intent)||!["existing","proposed"].includes(p.kind))fail("Each row needs url, intent and kind");
    const u=url(p.url);if(seen.has(u))fail("Duplicate URL: "+u);seen.add(u);
    const status=num(p.status,"status",599);if(status!==null&&(!Number.isInteger(status)||status<100))fail("Invalid status");
    const position=num(p.position,"position");if(position===0)fail("Position must be positive");
    const last=p.last_edited==null?null:day(p.last_edited),until=p.frozen_until==null?null:day(p.frozen_until);
    if(last!==null&&last>now)fail("Future last_edited: "+u);
    if(p.draft_text!=null&&(typeof p.draft_text!=="string"||p.draft_text.length>10000))fail("draft_text must be text <=10000 characters");
    return {url:u,intent:norm(p.intent),kind:p.kind,status,position,impressions:num(p.impressions,"impressions"),ctr:num(p.ctr,"ctr",1),indexable:flag(p.indexable,"indexable"),demand:flag(p.demand_verified,"demand_verified"),proof:typeof p.proof==="string"?p.proof.trim():"",verified:flag(p.proof_verified,"proof_verified"),reviewed:flag(p.reviewed,"reviewed"),last,until,draft:p.draft_text??""};
  }).sort((a,b)=>a.url<b.url?-1:a.url>b.url?1:0);
  const groups=new Map();for(const r of rows){if(!groups.has(r.intent))groups.set(r.intent,[]);groups.get(r.intent).push(r)}
  const grams=s=>{const c=Array.from(norm(s).replace(/\d+/g,"#").replace(/[\p{P}\p{Z}]+/gu,""));const g=new Set();for(let i=0;i+2<c.length;i++)g.add(c.slice(i,i+3).join(""));return g};
  const sets=rows.map(r=>grams(r.draft)),similarity=[],risk=new Set();
  for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
    const a=sets[i],b=sets[j];if(a.size<20||b.size<20)continue;
    let n=0;for(const k of a)if(b.has(k))n++;
    const score=n/(a.size+b.size-n);if(score>=.55){similarity.push({url_a:rows[i].url,url_b:rows[j].url,score:Math.round(score*1000)/1000,severity:score>=.72?"HIGH":"REVIEW"});risk.add(rows[i].url);risk.add(rows[j].url)}
  }
  const actions=rows.map(r=>{
    const g=groups.get(r.intent),existing=g.filter(x=>x.kind==="existing"),proposed=g.filter(x=>x.kind==="proposed");
    const frozen=r.kind==="existing"&&((r.until!==null&&r.until>now)||(r.last!==null&&now-r.last<cool*86400000));
    const tech=r.kind==="existing"&&((r.status!==null&&(r.status<200||r.status>=300))||r.indexable===false);
    let verdict,reason;
    if(frozen){verdict="FROZEN_HOLD";reason=tech?"Freeze active; urgent technical alert requires explicit exception":"Active freeze or cooldown"}
    else if(r.kind==="proposed"){
      if(existing.length){verdict="REVIEW";reason="Intent already served; improve existing URL instead"}
      else if(proposed.length>1){verdict="REVIEW";reason="Multiple proposals share intent; choose one manually"}
      else if(r.demand!==true||r.verified!==true||!r.proof){verdict="REVIEW";reason="Missing verified demand or original proof"}
      else{verdict="CREATE";reason="Verified demand and proof; no exact collision in supplied inventory"}
    }else if(tech){verdict="IMPROVE";reason="Technical issue; investigate before changing or removing URL"}
    else if(existing.length>1){verdict="MERGE";reason="Shared intent; review canonical choice and unique value manually"}
    else if(r.position!==null&&r.position>=4.5&&r.position<=20){verdict="IMPROVE";reason="Striking-distance rank heuristic"}
    else if(r.impressions!==null&&r.impressions>=100&&r.ctr!==null&&r.ctr<.025){verdict="IMPROVE";reason="High impressions / low CTR heuristic"}
    else if(r.status!==null&&r.status>=200&&r.status<300&&r.indexable===true&&r.position!==null&&r.impressions!==null&&r.ctr!==null){verdict="KEEP";reason="No configured action trigger; not proof of optimal performance"}
    else{verdict="REVIEW";reason="Incomplete evidence; do not infer healthy performance"}
    const gate=[];
    if(["CREATE","IMPROVE"].includes(verdict)){
      if(!r.proof||r.verified!==true)gate.push("original_proof_unverified");
      if(r.reviewed!==true)gate.push("human_review_missing");
      if(!r.draft.trim())gate.push("draft_missing");
      if(/\[(CHECK|TODO|TBD)\]/i.test(r.draft))gate.push("unresolved_placeholder");
      if(risk.has(r.url))gate.push("cross_page_similarity_review");
    }
    return {url:r.url,intent:r.intent,verdict,reason,related_urls:g.filter(x=>x.url!==r.url).map(x=>x.url).join(" | "),publish_gate:["CREATE","IMPROVE"].includes(verdict)?(gate.length?"BLOCKED":"MANUAL_TECHNICAL_REVIEW_REQUIRED"):"NOT_APPLICABLE",blockers:gate.join(" | "),technical_alert:tech};
  });
  const order={FROZEN_HOLD:0,IMPROVE:1,MERGE:2,REVIEW:3,CREATE:4,KEEP:5};
  actions.sort((a,b)=>order[a.verdict]-order[b.verdict]||(a.url<b.url?-1:a.url>b.url?1:0));
  return {as_of:input.as_of,cooldown_days:cool,actions,similarity,notice:"Offline advisory. Exact intent collisions and trigram similarity are heuristics, not search-engine rules. No automatic publishing, removal or redirects."};
}
function csv(r) {
  const fields=["url","intent","verdict","reason","related_urls","publish_gate","blockers","technical_alert"];
  const cell=v=>{let s=String(v??"");if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  return fields.join(",")+"\r\n"+r.actions.map(a=>fields.map(k=>cell(a[k])).join(",")).join("\r\n")+"\r\n";
}
function selfTest() {
  let count=0;const ok=(v,m)=>{if(!v)throw Error("Test failed: "+m);count++};
  const run=pages=>plan({as_of:"2026-12-03",pages});
  const ex=(path,intent,extra={})=>({url:"https://example.com/"+path,intent,kind:"existing",...extra});
  const prop=(path,intent,extra={})=>({url:"https://example.com/"+path,intent,kind:"proposed",...extra});
  const find=(r,path)=>r.actions.find(a=>a.url.endsWith("/"+path));
  const valid={demand_verified:true,proof:"First-party measured example",proof_verified:true,reviewed:true,draft_text:"Distinct first party evidence and documented method"};
  let r=run([ex("a","foo",{last_edited:"2026-11-20",status:404}),prop("b"," FOO "),ex("c","bar",{position:10}),prop("d","new",valid),prop("e","unknown"),ex("f","other")]);
  ok(find(r,"a").verdict==="FROZEN_HOLD"&&find(r,"a").technical_alert,"freeze and alert");
  ok(find(r,"b").verdict==="REVIEW","block duplicate create");
  ok(find(r,"c").verdict==="IMPROVE"&&find(r,"c").publish_gate==="BLOCKED","improve proof gate");
  ok(find(r,"d").verdict==="CREATE"&&find(r,"d").publish_gate==="MANUAL_TECHNICAL_REVIEW_REQUIRED","new verified topic");
  ok(find(r,"e").verdict==="REVIEW"&&find(r,"f").verdict==="REVIEW","unknown data");
  r=run([ex("a","same"),ex("b","same"),prop("c","new",valid),prop("d","new",valid)]);
  ok(find(r,"a").verdict==="MERGE"&&find(r,"c").verdict==="REVIEW","duplicates");
  r=run([prop("a","new",{...valid,draft_text:"Here is a highly specific long original practical description of testing a product and using it for projects."}),prop("b","different",{...valid,draft_text:"Here is a highly specific long original practical description of testing a product and using it for projects."})]);
  ok(r.similarity.length===1&&r.similarity[0].score===1&&r.actions.every(a=>a.publish_gate==="BLOCKED"),"similarity");
  r=run([prop("a","=FORMULA",{...valid,draft_text:"[TODO] evidence"})]);ok(find(r,"a").blockers.includes("unresolved_placeholder")&&csv(r).includes("\"'=formula\""),"placeholder and CSV injection");
  r=run([ex("a","x",{last_edited:"2026-10-04",position:12})]);ok(find(r,"a").verdict==="IMPROVE","60-day boundary");
  r=run([ex("a","x",{impressions:120,ctr:.01})]);ok(find(r,"a").verdict==="IMPROVE","CTR");
  r=run([ex("a","x",{status:200,indexable:true,position:2,impressions:300,ctr:.1})]);ok(find(r,"a").verdict==="KEEP","keep");
  for(const bad of [[ex("a","x"),ex("a","y")],[ex("a","x",{ctr:3})],[ex("a","x",{last_edited:"2026-02-30"})],[{...ex("a","x"),url:"https://example.com/a?x=1"}]]){let threw=false;try{run(bad)}catch{threw=true}ok(threw,"reject invalid data")}
  return count;
}
module.exports={plan,csv,selfTest};
if(require.main===module){try{const [path,option]=process.argv.slice(2);if(path==='--self-test'){console.log(selfTest()+' checks passed');}else{if(!path||option&&option!=='--csv')throw Error('Usage: node content_factory.js INPUT.json [--csv] | --self-test');const fs=require('node:fs');if(fs.statSync(path).size>10*1024*1024)throw Error('Input exceeds 10 MB');const result=plan(JSON.parse(fs.readFileSync(path,'utf8')));process.stdout.write(option==='--csv'?csv(result):JSON.stringify(result,null,2)+'\n');}}catch(e){console.error(e.message);process.exitCode=1;}}
