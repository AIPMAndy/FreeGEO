const test = require('node:test')
const assert = require('node:assert/strict')
const panel = require('../visibility/panel.json')
const index = require('../visibility/model')(panel)
const view = require('../visibility/view')(index,false,'https://aipmandy.github.io/FreeGEO/')

test('Shortlists, passing mentions, citations and rank stay distinct', () => {
  const r = index.report('https://WWW.Notion.com/path?q=private#info')
  assert.deepEqual([r.host,r.mentioned,r.count,r.rec.length,r.rank,r.size], ['notion.com',39,37,37,5,48])
  assert.equal(r.b.passing.length,2)
  assert.equal(r.peers[0].name,'Asana')
  assert.equal(r.peers[0].recommendations.length,73)
  assert.equal(index.report('NOTION').score,37)
  assert.equal(view.url(r),'https://aipmandy.github.io/FreeGEO/check/notion.com/')
  assert.match(view.share(r), /Asana/)
  assert.ok(!view.share(r).includes('private'))
  assert.match(view.evidence(r),/q001/)
})

test('Shared domains and category-specific products round-trip',()=>{
  for (const [i,b] of index.products.entries()) {
    const r=index.report(b.domains[0],i)
    const url=new URL(view.url(r))
    const resolved=index.report(url.pathname.split('/').at(-2),Number(url.searchParams.get('product') ?? -1))
    assert.equal(resolved.b,b)
    assert.equal(new Set([...b.mentions,...b.passing]).size,r.mentioned)
    assert.ok(b.recommendations.every(q=>b.mentions.includes(q)))
    assert.ok(b.mentions.every(q=>Math.floor(q/100)===b.group))
    assert.ok(r.mentioned<=100 && r.score<=100)
    assert.ok(!r.peers.includes(b))
  }
})

test('Sources count unique citing answers. Unknown domains have no measured score',()=>{
  const r=index.report('g2.com')
  assert.ok(!r.b && r.known && r.count>0)
  assert.equal(r.count, new Set(panel.citations['g2.com']).size)
  assert.equal(r.total,2100)
  assert.equal(index.report('constructor').known,false)
  assert.equal(index.report('https://www.nosuchbrand.example/a').rank,null)
  assert.match(view.card(index.report('nosuchbrand.example')),/unknown/i)
  for (const bad of ['','https://','a..b','<svg/onload=bad>','javascript:foo','https://me@example.com/']) {
    assert.equal(index.report(bad),null)
  }
})
