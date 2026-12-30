// FireVelaks native block renderer. Never evaluates scripts or event attributes.
import {normalize,resolve,decode} from './reader.js'
function attrs(s) {
  var out={}, m, re=/([a-z_:][-a-z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi
  while ((m=re.exec(s))) {var k=m[1].toLowerCase();if(k!=='__proto__'&&k!=='constructor'&&k!=='prototype')out[k]=m[2]!==undefined?m[2]:m[3]!==undefined?m[3]:m[4]}
  return out
}
function tidy(s){return decode(s).replace(/\s+/g,' ').trim()}
export function renderPage(html,base) {
  var raw=String(html==null?'':html).slice(0,200000)
  var t=/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(raw)
  var title=t?tidy(t[1].replace(/<[^>]*>/g,'')).slice(0,60):'FireVelaks'
  var source=raw.replace(/<!--[\s\S]*?(?:-->|$)/g,'')
    .replace(/<(script|style|iframe|svg|template|noscript|object|video|audio|head)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'')
  var body=/<body\b[^>]*>([\s\S]*)/i.exec(source)
  if(body)source=body[1]
  var nodes=[], buf='', heading='', link='', images=0, remaining=16000
  function add(kind,text,url,src) {
    if(nodes.length>=120)return
    nodes.push({kind:kind,text:text||'',url:url||'',src:src||''})
  }
  function flush() {
    var s=tidy(buf).slice(0,remaining);buf='';remaining-=s.length
    while(s&&nodes.length<120){
      var end=s.length<=220?s.length:s.lastIndexOf(' ',220)
      if(end<50&&s.length>220)end=220
      add(link?'link':heading?'heading':'text',s.slice(0,end),link,'')
      s=s.slice(end).trim()
    }
  }
  var tokens=/<\/?[a-z][a-z0-9:-]*(?:"[^"]*"|'[^']*'|[^'">])*?>|[^<]+|</gi,m
  while((m=tokens.exec(source))&&nodes.length<120&&remaining>0){
    var s=m[0],tag=/^<(\/?)([a-z][a-z0-9:-]*)/i.exec(s)
    if(!tag){buf+=s;if(buf.length>2000)flush();continue}
    var close=!!tag[1],name=tag[2].toLowerCase(),a
    if(name==='a'){flush();link=close?'':resolve(base,attrs(s.slice(tag[0].length)).href||'');continue}
    if(/^h[1-6]$/.test(name)){flush();heading=close?'':name;continue}
    if(name==='img'&&!close){
      flush();a=attrs(s.slice(tag[0].length))
      var src=resolve(base,a['data-src']||a.src||'')
      if(src&&images<12){add('image',tidy(a.alt||'').slice(0,100),link,src);images++}
      else if(a.alt)add('text',tidy(a.alt).slice(0,100),link,'')
      continue
    }
    if(/^(p|div|section|article|li|br|hr|ul|ol|table|tr|blockquote|main|header|footer|nav|figure|figcaption|pre)$/.test(name)){flush();if(name==='li'&&!close)buf='• '}
  }
  flush()
  if(!nodes.length)add('text','Страница не содержит поддерживаемого HTML. Возможно, требуется JavaScript.','','')
  return {title:title,nodes:nodes}
}
