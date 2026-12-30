// Shared by the static renderer, the checker and the PNG export.
function makeIndex(panel) {
  const groups = panel.groups
  const products = groups.flatMap(g => g.brands)
  const domains = new Map()
  const names = new Map()
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '')
  function add(map, key, b) {
    if (!map.has(key)) map.set(key, [])
    if (!map.get(key).includes(b)) map.get(key).push(b)
  }
  // Keep products sharing a corporate domain distinct.
  for (const b of products) {
    for (const host of b.domains) add(domains, host, b)
    for (const name of [b.name, ...b.aliases]) add(names, normalize(name), b)
  }
  for (const host of Object.keys(panel.citations)) {
    if (!domains.has(host)) domains.set(host, [])
  }
  for (const list of domains.values()) list.sort((a,b) => b.mentions.length - a.mentions.length)
  const sources = Object.keys(panel.citations).sort((a,b) => panel.citations[b].length - panel.citations[a].length)
  function find(value) {
    const raw = value.trim().normalize('NFKC')
    if (!raw || raw.length > 2048 || /[<>\\\x00-\x1f]/.test(raw)) return null
    const list = names.get(normalize(raw)) || []
    const product = list.find(b => normalize(b.name) === normalize(raw)) || list[0]
    if (product && !raw.includes(".") && !raw.includes("/")) return product
    if (/[./:?#]/.test(raw) && !/\s/.test(raw.split(/[/?#]/)[0])) {
      if (/^[a-z]+:/i.test(raw) && !/^https?:\/\//i.test(raw)) return null
      try {
        const url = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw)
        const host = url.hostname.replace(/^www\./,'').replace(/\.$/,'')
        if (url.username || url.password || host.length > 253 || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host)
          || host.split('.').some(s => s.length > 63 || /^-|-$/.test(s)) || /\.\d+$/.test(host)) return null
        return host
      } catch { return null }
    }
    if (raw.length > 80 || !/[\p{L}\p{N}]/u.test(raw) || /[/:?#@]/.test(raw)) return null
    if (product) return product
    const key = raw.toLowerCase()
    const matches = [...domains.keys()].filter(host=>host.split('.')[0]===key)
    return matches.length === 1 ? matches[0] : key
  }
  function report(value, variant) {
    const input = find(value)
    if (!input) return null
    const host = typeof input === 'string' ? input : input.domains[0]
    const options = domains.get(host) || []
    const b = options.find(x => products.indexOf(x) === variant) ||
      (typeof input === 'object' ? input : options[0])
    const links = Object.hasOwn(panel.citations, host) ? panel.citations[host] : []
    const group = b && groups[b.group]
    const peers = b ? group.brands : sources.map(name => ({name, mentions:panel.citations[name], domains:[name]}))
    const hits = b ? b.mentions : links
    const known = !!b || !!links.length
    const count = hits.length
    const rank = count ? 1 + peers.filter(x => x.mentions.length > count).length : null
    const total = b ? 100 : panel.questions.length
    const rec = b ? b.recommendations : []
    return {host, b, group, known, options, hits, count, rank, total, rec,
      mentioned: b ? count + b.passing.length : null,
      name: b ? b.name : host, size:peers.length,
      score: Math.round(count / total * 1000) / 10,
      cited: b ? links.filter(i => Math.floor(i/100) === b.group) : links,
      peers: peers.filter(p => p !== b && (b || p.name !== host))
        .sort((a,z) => b ? z.recommendations.length - a.recommendations.length : z.mentions.length - a.mentions.length)
        .slice(0,3)}
  }
  function path(r, zh) {
    const home = zh ? 'zh/' : ''
    if (!domains.has(r.host)) return home + '?q=' + encodeURIComponent(r.host)
    const variant = r.b && r.options[0] !== r.b ? '?product=' + products.indexOf(r.b) : ''
    return home + 'check/' + r.host + '/' + variant
  }
  return {find, report, domains, products, path, groups, panel}
}

if (typeof module !== 'undefined') module.exports = makeIndex
