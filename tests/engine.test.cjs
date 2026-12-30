const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const reader=fs.readFileSync('src/common/reader.js','utf8').replace(/export /g,'');
const engine=fs.readFileSync('src/common/engine.js','utf8').replace(/^import .*$/m,'').replace(/export /g,'');
const render=vm.runInNewContext(reader+'\n'+engine+'\nrenderPage');
test('renders ordered native blocks and relative HTTPS images',()=>{
 const p=render('<title>Русский</title><body><h1>Заголовок</h1><p>Hello &amp; world</p><a href="/next"><img src="pic.jpg" alt="Фото">Next</a></body>','https://example.org/a/');
 assert.equal(p.title,'Русский');assert.equal(p.nodes[0].kind,'heading');assert.equal(p.nodes[1].text,'Hello & world');assert.equal(p.nodes[2].src,'https://example.org/a/pic.jpg');assert.equal(p.nodes[2].url,'https://example.org/next');assert.equal(p.nodes[3].kind,'link');
});
test('scripts, unsafe URL schemes and head are not rendered',()=>{
 const p=render('<head><title>T</title>hidden</head><script>evil()</script><a href="javascript:evil()">safe</a><img src="data:x">','https://example.org/');
 assert.equal(p.nodes.length,1);assert.equal(p.nodes[0].text,'safe');assert.equal(p.nodes[0].url,'');
});
test('limits image count and text',()=>{
 const p=render('<img src="/a.png">'.repeat(90)+'<p>'+('a '.repeat(20000))+'</p>','https://example.org/');
 assert.equal(p.nodes.filter(n=>n.kind==='image').length,12);assert.ok(p.nodes.length<=120);
});

test('safe CSS subset, base URL and hidden elements',()=>{const p=render('<style>.big {color:#123456;font-size:24px} .off {display:none}</style><base href="/docs/"><p class="big">Title</p><p class="off">secret</p><img srcset="image.png 1x, other.png 2x">','https://example.org/');assert.equal(p.nodes[0].color,'#123456');assert.equal(p.nodes[0].size,24);assert.equal(p.nodes.some(n=>n.text==='secret'),false);assert.equal(p.nodes[1].src,'https://example.org/docs/image.png')});
