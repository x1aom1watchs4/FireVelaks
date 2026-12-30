// Fixed-cell bitmap fallback for firmware with no Cyrillic fonts.
export function glyphPath(c,theme){
  var n=c.charCodeAt(0)
  if(!((n>=32&&n<=126)||(n>=0x400&&n<=0x4ff)))n=63
  return '/common/glyph/'+theme+n+'.png'
}
export function bitmapRows(value,columns,theme){
  var s=String(value||'').replace(/\s+/g,' ').trim().slice(0,240), rows=[]
  while(s.length&&rows.length<12){
    var end=s.length<=columns?s.length:s.lastIndexOf(' ',columns)
    if(end<1)end=Math.min(columns,s.length)
    var line=s.slice(0,end), cells=[]
    for(var i=0;i<line.length;i++)cells.push({src:glyphPath(line.charAt(i),theme)})
    rows.push({cells:cells});s=s.slice(end).trim()
  }
  return rows
}
export function decorate(nodes){return nodes.map(function(n){var out={};for(var k in n)out[k]=n[k];out.rows=bitmapRows(n.text,26,n.kind==='link'?'b':'d');return out})}
export function keys(rows){return rows.map(function(row){return row.map(function(c){return {value:c,src:glyphPath(c,'w')}})})}
