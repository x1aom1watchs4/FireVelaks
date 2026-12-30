const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync('src/common/reader.js','utf8');
const lib=import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
test('HTTPS only and relative links',async()=>{
 const {normalize,resolve}=await lib;
 assert.equal(normalize('example.org'),'https://example.org');
 assert.equal(normalize('javascript:alert(1)'),'');
 assert.equal(normalize('http://example.org'),'');
 assert.equal(normalize('https://user@example.org'),'');
 assert.equal(resolve('https://example.org/a/b','../c'),'https://example.org/c');
 assert.equal(resolve('https://example.org/a/b','?q=1'),'https://example.org/a/b?q=1');
});
test('text only, strips scripts and unsafe links',async()=>{
 const {parsePage}=await lib;
 const p=parsePage('<title>Test</title><body>Hi &amp; bye<script>bad()</script><a href="/a">Next</a><a href="javascript:bad()">X</a></body>','https://example.org');
 assert.equal(p.title,'Test');
 assert.match(p.pages.join(' '),/Hi & bye/);
 assert.doesNotMatch(p.pages.join(' '),/bad\(\)/);
 assert.deepEqual(p.links,[{label:'Next',url:'https://example.org/a'}]);
});
test('bounded text',async()=>{
 const {parsePage}=await lib;
 const p=parsePage('word '.repeat(40000),'https://example.org');
 assert.ok(p.pages.length<=80);
 assert.ok(p.pages.every(x=>x.length<=150));
});
