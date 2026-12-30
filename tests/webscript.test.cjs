const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('src/common/webscript.js','utf8').replace(/^import .*$/m,'').replace(/export /g,'');
const run=vm.runInNewContext(code+'\nrunScripts',{parse:require('acorn').parse});
test('arithmetic, DOM text and Cyrillic',()=>{let p=run('<p id="x">old</p><script>var x=2+3; document.getElementById("x").textContent="Привет "+x;</script>');assert.match(p.html,/Привет 5/);assert.equal(p.changed,1)});
test('host access and loops not allowed',()=>{let p=run('<script>while(true){} </script><script>fetch("https://example.org")</script><script src="remote.js"></script>');assert.equal(p.skipped,3)});
test('write escapes markup',()=>{let p=run('<body><script>document.write("<img src=x>")</script></body>');assert.match(p.html,/&lt;img src=x&gt;/)});
