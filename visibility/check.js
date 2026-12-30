(() => {
  const $ = query => document.querySelector(query)
  const root = new URL(document.body.dataset.root, location.href).href
  // Freeze the shell links before pushState changes the base path.
  for (const a of document.links) {
    if (!a.getAttribute('href').startsWith('#')) a.href = a.href
  }
  const zh = document.documentElement.lang === 'zh-CN'
  const index = makeIndex(survey)
  const ui = view(index, zh, root)
  const {t} = ui
  let current
  const form = $('#search')
  const input = $('input')

  const productNames = [...new Set(index.products.map(p=>p.name))]
  input.addEventListener('input',()=>{
    const q = input.value.trim().toLowerCase()
    const suggestions = q ? productNames.filter(x=>x.toLowerCase().startsWith(q)).slice(0,7) : []
    $('#products').replaceChildren(...suggestions.map(value=>new Option(value,value)))
  })

  // One tick per question on product cards, one per percentage point for citations.
  function ring(ctx, x, y, radius, score) {
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(radius/100,radius/100)
    for (let i=0;i<100;i++) {
      ctx.rotate(i===0?0:Math.PI/50)
      const on = i < score
      ctx.fillStyle = on ? '#ff693c' : '#53595e'
      const height = i%5 === 0 ? 22 : 16
      ctx.beginPath()
      ctx.roundRect(-1.6,-96,3.2,height,2)
      ctx.fill()
    }
    ctx.restore()
  }
  function paint(r) {
    const canvas = $('#card canvas')
    ring(canvas.getContext('2d'),240,240,229,r.known ? r.score : 0)
  }
  function load() {
    const url = new URL(location.href)
    const name = url.pathname.match(/\/check\/([^/]+)\//)?.[1] || url.searchParams.get('q')
    const r = index.report(name || 'Notion',Number(url.searchParams.get('product') ?? -1))
    if (!r) {
      $('#report').replaceChildren()
      $('#answers').replaceChildren()
      $('#error').textContent = t('Enter a valid domain or brand name.','请输入有效域名或品牌。')
      return
    }
    current = r
    $('meta[name="robots"]')?.remove()
    if (!r.known) {
      const robots = document.createElement('meta')
      robots.name='robots'
      robots.content='noindex,follow'
      document.head.append(robots)
    }
    input.value = name ? r.name : ''
    $('#error').textContent = ''
    $('h1').textContent = ''
    if (name) $('h1').textContent = r.name + t(' in ChatGPT search',' 的 AI 可见度')
    else $('h1').innerHTML = t('Does ChatGPT <em>mention you?</em>','ChatGPT 会<em>提到你吗？</em>')
    document.title = ui.title(name && r)
    const canonical = name ? ui.url(r) : ui.home
    $('link[rel=canonical]').href = canonical
    $('meta[property="og:url"]').content = canonical
    for (const selector of ['meta[property="og:title"]','meta[name="twitter:title"]']) $(selector).content = document.title
    for (const selector of ['meta[name="description"]','meta[property="og:description"]','meta[name="twitter:description"]']) $(selector).content = ui.description(name && r)
    $('#lang').href = root + (name ? index.path(r,!zh) : zh?'':'zh/')
    $('#report').innerHTML = ui.card(r,!name)
    $('#answers').innerHTML = ui.evidence(r)
    paint(r)
  }
  function show(href) {
    history.pushState(null,'',href)
    load()
    if ($('#report').getBoundingClientRect().bottom > innerHeight || $('#report').getBoundingClientRect().top < 0)
      $('#report').scrollIntoView({block:'start'})
    input.blur()
  }
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const r = index.report(input.value)
    if (r) show(ui.url(r))
    else {
      $('#error').textContent = t('Use a brand or a public domain, e.g. notion.com.','请填写品牌或公开域名，例如 notion.com。')
      input.focus()
    }
  })
  document.addEventListener('click',e=>{
    const a = e.target.closest('a[data-check]')
    if (a && e.button===0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault()
      show(a.href)
    }
  })
  window.addEventListener('popstate',load)
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      $('#feedback').textContent=t('Copied to clipboard.','已复制到剪贴板。')
    } catch {
      $('#manual').hidden=false
      $('textarea').value=text
      $('textarea').select()
      $('#feedback').textContent=t('Select and copy the text below.','请手动复制下方文字。')
    }
  }
  function poster(r) {
    const canvas = document.createElement('canvas')
    canvas.width=1200
    canvas.height=720
    const ctx=canvas.getContext('2d')
    function line(text,x,y,size,color='#fff',weight=600,width=1060,align='left') {
      ctx.fillStyle=color
      ctx.textAlign=align
      do {
        ctx.font=weight+' '+size+'px "Helvetica Neue",Arial,sans-serif'
        size--
      } while(size>20 && ctx.measureText(text).width>width)
      ctx.fillText(text,x,y,width)
    }
    const orange='#ff693c', muted='#c2c8cb'
    ctx.fillStyle='#191d21'
    ctx.fillRect(0,0,1200,720)
    for(let x=618;x<1200;x+=18) for(let y=0;y<485;y+=18) {
      ctx.fillStyle='#ffffff19'
      ctx.fillRect(x,y,2,2)
    }
    line('✳',58,78,48,orange)
    line('FreeGEO',110,75,34)
    line(!r.known?t('OUTSIDE THE SAMPLE','样本未收录'):r.b?t('AI VISIBILITY CARD','AI 可见度卡'):t('AI CITATION CARD','AI 引用卡'),1140,75,22,muted,600,460,'right')
    line(r.name,60,211,88,'#fff',700,680)
    line((r.b?r.host+'  ·  ':'')+ui.category(r.b),62,265,29,muted,400,685)
    ring(ctx,932,286,193,r.score)
    line(r.known?r.score+'%':'—',932,295,80,'white',700,242,'center')
    line(!r.known?t('Untracked','未收录'):r.b?t('Visibility','可见度'):t('Citation rate','引用率'),932,342,24,muted,400,215,'center')
    const stat=(x,value,label)=>{
      line(value,x,395,48,'#fff',650,205)
      line(label,x,435,23,muted,400,210)
    }
    stat(60,r.known?(r.b?r.mentioned:r.count)+' / '+r.total:'—',r.b?t('Mentions','提及次数'):t('Cited answers','引用回答'))
    stat(288,r.rank?'#'+r.rank+' / '+r.size:'—',r.b?t('Category rank','品类排名'):t('Source rank','来源排名'))
    stat(523,r.b?r.rec.length:r.known?new Set(r.cited.map(i=>Math.floor(i/100))).size:'—',r.b?t('Recommended','获推荐'):t('Categories','覆盖品类'))
    if (r.b) line(t(r.count+' shortlisted · '+r.b.passing.length+' in passing · Rank by shortlists',r.count+' 次入选 · '+r.b.passing.length+' 次顺带提及 · 按入选次数排名'),60,476,22,muted,400,680)
    ctx.fillStyle='#373c41'
    ctx.fillRect(60,497,1080,2)
    line(r.b?t('ALSO RECOMMENDED','还获得推荐的品牌'):t('TOP SOURCES','热门引用来源'),60,551,21,orange)
    line(r.peers.map(p=>p.name+'  '+(r.b?p.recommendations.length:p.mentions.length)).join('    /    '),60,603,35)
    line('ChatGPT Search  ·  '+(r.group?.date||'Sep 2026')+'  ·  High Salience (CC BY 4.0)',60,675,21,muted,450,735)
    line('aipmandy.github.io/FreeGEO',1140,675,22,'white',550,340,'right')
    return canvas
  }
  $('#report').addEventListener('click',e=>{
    const button=e.target.closest('button')
    if (!button) return
    const r=current
    $('#manual').hidden=true
    if (button.id==='copy') copy(ui.share(r))
    if (button.id==='link') copy(ui.url(r))
    if (button.id==='png') {
      const a=document.createElement('a')
      a.download='FreeGEO-'+r.host.replace(/[^a-z0-9.-]+/gi,'-')+'.png'
      a.href=poster(r).toDataURL('image/png')
      a.click()
      $('#feedback').textContent=t('PNG ready · 1200 × 720','PNG 已生成 · 1200 × 720')
    }
  })
  load()
})()
