// FireVelaks native block renderer. Never evaluates scripts or event attributes.
import {normalize,resolve,decode} from './reader.js'
function attrs(s) {
  var out={}, m, re=/([a-z_:][-a-z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi
  while ((m=re.exec(s))) {var k=m[1].toLowerCase();if(k!=='__proto__'&&k!=='constructor'&&k!=='prototype')out[k]=m[2]!==undefined?m[2]:m[3]!==undefined?m[3]:m[4]}
  return out
}
// Deliberately allow only a bounded subset of CSS; no external resource expressions.
function declarations(s){
  var out={},list=String(s||'').split(';')
  for(var i=0;i<list.length;i++){
    var pos=list[i].indexOf(':');if(pos<0)continue
    var k=list[i].slice(0,pos).trim().toLowerCase(),v=list[i].slice(pos+1).trim().toLowerCase()
    if(k==='color'&&/^#[0-9a-f]{6}$/.test(v))out.color=v
    if(k==='font-weight'&&/^(bold|[6-9]00)$/.test(v))out.weight='bold'
    if(k==='font-size'&&/^\d{1,2}px$/.test(v))out.size=Math.max(16,Math.min(28,parseInt(v,10)))
    if(k==='text-align'&&/^(left|center|right)$/.test(v))out.align=v
    if(k==='display'&&v==='none')out.hidden=true
  }
  return out
}
function cssRules(raw){
  var rules=[],m,re=/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi
  while((m=re.exec(raw))&&rules.length<100){
    var css=m[1].slice(0,20000).replace(/\/\*[\s\S]*?\*\//g,''),q,rr=/([^{}]+)\{([^{}]*)\}/g
    while((q=rr.exec(css))&&rules.length<100){
      var selectors=q[1].split(',')
      for(var i=0;i<selectors.length&&rules.length<100;i++){var s=selectors[i].trim();if(/^(?:[a-z][a-z0-9-]*|[.#][a-z_][a-z0-9_-]*)$/i.test(s))rules.push({selector:s,style:declarations(q[2]),rank:s[0]==='#'?3:s[0]==='.'?2:1})}
    }
  }
  return rules
}
function mergeStyle(base,extra){var out={},k;for(k in base)out[k]=base[k];for(k in extra)out[k]=extra[k];return out}
function elementStyle(rules,name,a,parent){
  var out=parent||{},classes=(' '+(a.class||'').replace(/\s+/g,' ')+' ')
  for(var rank=1;rank<=3;rank++)for(var i=0;i<rules.length;i++){
    var r=rules[i],s=r.selector
    if(r.rank===rank&&(s===name||s[0]==='#'&&s.slice(1)===a.id||s[0]==='.'&&classes.indexOf(' '+s.slice(1)+' ')>=0))out=mergeStyle(out,r.style)
  }
  if(name==='b'||name==='strong')out=mergeStyle(out,{weight:'bold'})
  return mergeStyle(out,declarations(a.style))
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
  var nodes=[], buf='', heading='', link='', images=0, remaining=16000, rules=cssRules(raw), stack=[], current={}
  var baseTag=/<base\b[^>]*>/i.exec(raw);if(baseTag){var candidate=resolve(base,attrs(baseTag[0]).href||'');if(candidate)base=candidate}
  function add(kind,text,url,src) {
    if(nodes.length>=120)return
    if(current.hidden)return
    nodes.push({kind:kind,text:text||'',url:url||'',src:src||'',color:current.color||(kind==='link'?'#145ac4':'#232132'),weight:current.weight||(kind==='heading'?'bold':'normal'),size:current.size||(kind==='heading'?25:19),align:current.align||'left'})
  }
  function flush() {
    var s=tidy(buf).slice(0,remaining);buf='';remaining-=s.length;if(current.hidden)return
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
    if(name!=='img'&&!/^(br|hr|meta|input|link|source|area|wbr|base)$/.test(name)){
      flush()
      if(close){for(var j=stack.length-1;j>=0;j--)if(stack[j].name===name){stack.length=j;break}}
      else if(stack.length<48){a=attrs(s.slice(tag[0].length));stack.push({name:name,style:elementStyle(rules,name,a,current)})}
      current=stack.length?stack[stack.length-1].style:{}
    }
    if(name==='a'){flush();link=close?'':resolve(base,attrs(s.slice(tag[0].length)).href||'');continue}
    if(/^h[1-6]$/.test(name)){flush();heading=close?'':name;continue}
    if(name==='img'&&!close){
      flush();a=attrs(s.slice(tag[0].length))
      if(current.hidden)continue
      var src=resolve(base,a['data-src']||a.src||((a.srcset||'').split(',')[0].trim().split(/\s+/)[0])||'')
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
