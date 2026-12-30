// Deliberately a text reader, not an HTML renderer. Never execute page code.
export function normalize(value) {
  var s = String(value || '').trim()
  if (!s || s.length > 1024 || /[\s\\\x00-\x1f]/.test(s)) return ''
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s
  if (!/^https:\/\/[^/?#@:\s]+(?::[0-9]+)?(?:[/?#]|$)/i.test(s)) return ''
  return s
}
export function decode(s) {
  var named = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '}
  return s.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi,function(all,key) {
    if (key.charAt(0) === '#') {
      var num = key.charAt(1).toLowerCase() === 'x' ? parseInt(key.slice(2),16) : parseInt(key.slice(1),10)
      return num > 0 && num < 65536 && !(num >= 55296 && num <= 57343) ? String.fromCharCode(num) : ' '
    }
    return Object.prototype.hasOwnProperty.call(named,key.toLowerCase()) ? named[key.toLowerCase()] : all
  })
}
export function resolve(base,href) {
  href = decode(href || '').trim()
  if (!href || href.charAt(0)==='#' || /[\s\\]/.test(href)) return ''
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return normalize(href)
  if (href.slice(0,2)==='//') return normalize('https:'+href)
  var m = /^(https:\/\/[^/?#]+)([^?#]*)/i.exec(base)
  if (!m) return ''
  if (href.charAt(0)==='?') return normalize(m[1]+(m[2]||'/')+href)
  var raw = href.charAt(0)==='/' ? href : (m[2]||'/').replace(/[^/]*$/,'')+href
  var suffix = /[?#].*$/.exec(raw)
  var parts = raw.split(/[?#]/)[0].split('/'), stack = []
  for (var i=0;i<parts.length;i++) {
    if (parts[i]==='..') { if(stack.length) stack.pop() }
    else if (parts[i] && parts[i]!=='.') stack.push(parts[i])
  }
  return normalize(m[1]+'/'+stack.join('/')+(/\/$/.test(raw.split(/[?#]/)[0])&&stack.length?'/':'')+(suffix?suffix[0]:''))
}
function clean(s) { return decode(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim() }
export function parsePage(body,base) {
  var source=String(body==null?'':body).slice(0,180000)
    .replace(/<!--[\s\S]*?-->/g,' ')
    .replace(/<(script|style|noscript|iframe|svg|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
    .replace(/<(script|style|noscript|iframe|svg|template)\b[^>]*>[\s\S]*$/i,' ')
  var title=/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(source)
  var links=[], match
  var re=/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a\s*>/gi
  while ((match=re.exec(source)) && links.length<20) {
    var url=resolve(base,match[1]||match[2]||match[3]), label=clean(match[4]).slice(0,60)
    if(url && label && !links.some(function(x){return x.url===url})) links.push({url:url,label:label})
  }
  var bodyMatch=/<body\b[^>]*>([\s\S]*)/i.exec(source)
  var plain=clean(bodyMatch?bodyMatch[1]:source.replace(/<head\b[^>]*>[\s\S]*?<\/head\s*>/gi,' ')).slice(0,12000)
  var pages=[]
  while(plain.length && pages.length<80) {
    var end=plain.length<=150?plain.length:plain.lastIndexOf(' ',150)
    if(end<50 && plain.length>150) end=150
    pages.push(plain.slice(0,end)); plain=plain.slice(end).trim()
  }
  return {title:title?clean(title[1]).slice(0,48):'FireVelaks',pages:pages.length?pages:['Нет доступного текста'],links:links}
}
