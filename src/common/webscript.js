// Restricted JavaScript AST interpreter. No host eval, network, timers or native APIs.
import {parse} from 'acorn'
function esc(s){return String(s).slice(0,2000).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
export function runScripts(html){
  var input=String(html).slice(0,200000), scripts=[], changed=0, skipped=0, budget=3000
  var output=input.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi,function(all,a,code){
    if(/\bsrc\s*=/i.test(a)||/\btype\s*=\s*['"]?(?!text\/javascript|application\/javascript)[a-z]/i.test(a)||scripts.length>=8||code.length>6000){skipped++;return ''}
    scripts.push(code);return ''
  })
  var env=Object.create(null), writes=[]
  function tick(){if(--budget<0)throw Error('script limit')}
  function string(v){if(v===null)return 'null';if(typeof v==='object')throw Error('object');return String(v).slice(0,2000)}
  function prop(n){if(n.type!=='MemberExpression'||n.computed||n.property.type!=='Identifier')throw Error('property');return n.property.name}
  function doc(n){return n&&n.type==='Identifier'&&n.name==='document'}
  function idCall(n){if(!n||n.type!=='CallExpression'||prop(n.callee)!=='getElementById'||!doc(n.callee.object)||n.arguments.length!==1)throw Error('DOM');return string(expr(n.arguments[0]))}
  function setText(id,value){
    if(!/^[A-Za-z0-9_:-]{1,80}$/.test(id))throw Error('id')
    var safe=id.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
    var re=new RegExp('(<([a-z][a-z0-9]*)\\b[^>]*\\bid\\s*=\\s*(?:"'+safe+'"|\\x27'+safe+'\\x27)[^>]*>)[\\s\\S]*?(<\\/\\2\\s*>)','i')
    output=output.replace(re,function(all,open,tag,close){changed++;return open+esc(value)+close})
  }
  function expr(n){
    tick();if(!n)throw Error('expression')
    if(n.type==='Literal'&&(n.value===null||/^(string|number|boolean)$/.test(typeof n.value)))return typeof n.value==='string'?n.value.slice(0,2000):n.value
    if(n.type==='Identifier'&&Object.prototype.hasOwnProperty.call(env,n.name))return env[n.name]
    if(n.type==='BinaryExpression'||n.type==='LogicalExpression'){
      var a=expr(n.left);if(n.operator==='&&')return a&&expr(n.right);if(n.operator==='||')return a||expr(n.right);var b=expr(n.right)
      switch(n.operator){case '+':return typeof a==='string'||typeof b==='string'?(string(a)+string(b)).slice(0,2000):a+b;case '-':return a-b;case '*':return a*b;case '/':return a/b;case '%':return a%b;case '===':return a===b;case '!==':return a!==b;case '<':return a<b;case '>':return a>b;case '<=':return a<=b;case '>=':return a>=b}
    }
    if(n.type==='UnaryExpression'){var v=expr(n.argument);if(n.operator==='!')return !v;if(n.operator==='-')return -v;if(n.operator==='+')return +v}
    if(n.type==='ConditionalExpression')return expr(n.test)?expr(n.consequent):expr(n.alternate)
    if(n.type==='AssignmentExpression'&&n.operator==='='){
      var v=expr(n.right),l=n.left
      if(l.type==='Identifier'&&Object.prototype.hasOwnProperty.call(env,l.name)){env[l.name]=v;return v}
      var key=prop(l)
      if(key==='title'&&doc(l.object)){output=output.replace(/(<title\b[^>]*>)[\s\S]*?(<\/title>)/i,function(all,a,b){changed++;return a+esc(v)+b});return v}
      if(key==='textContent'||key==='innerText'){setText(idCall(l.object),v);return v}
    }
    if(n.type==='CallExpression'&&prop(n.callee)==='write'&&doc(n.callee.object)){
      if(writes.length<16){writes.push('<p>'+esc(expr(n.arguments[0]))+'</p>');changed++}return null
    }
    throw Error('unsupported expression')
  }
  function statement(n){
    tick();switch(n.type){
      case 'Program':case 'BlockStatement':for(var i=0;i<n.body.length;i++)statement(n.body[i]);return
      case 'VariableDeclaration':for(var j=0;j<n.declarations.length;j++){var d=n.declarations[j];if(d.id.type!=='Identifier'||d.id.name==='document')throw Error('variable');env[d.id.name]=d.init?expr(d.init):null}return
      case 'ExpressionStatement':expr(n.expression);return
      case 'IfStatement':if(expr(n.test))statement(n.consequent);else if(n.alternate)statement(n.alternate);return
      case 'EmptyStatement':return
      default:throw Error('unsupported statement')
    }
  }
  for(var i=0;i<scripts.length;i++){try{statement(parse(scripts[i],{ecmaVersion:2020}))}catch(e){skipped++}if(budget<0)break}
  if(writes.length){var w=writes.join('');output=/<\/body\s*>/i.test(output)?output.replace(/<\/body\s*>/i,function(m){return w+m}):output+w}
  return {html:output,changed:changed,skipped:skipped}
}
