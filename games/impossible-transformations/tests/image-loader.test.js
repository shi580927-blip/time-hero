import test from 'node:test';
import assert from 'node:assert/strict';
import {createImageLoader} from '../dist/image-loader.js';
function fixture(){const requests=[];const loader=createImageLoader(()=>{const img={decode:async()=>{},set src(value){this.url=value;requests.push(this);}};return img;});return {loader,requests};}
test('selected result shares the prefetch request and raises its priority',async()=>{
 const {loader,requests}=fixture();const bg=loader.load('one.webp','low'),fg=loader.load('one.webp');
 assert.equal(bg,fg);assert.equal(requests.length,1);assert.equal(requests[0].fetchPriority,'high');requests[0].onload();await fg;
});
test('image promise waits for decoding and failed requests can be retried',async()=>{
 const {loader,requests}=fixture();let release;const p=loader.load('one.webp');requests[0].decode=()=>new Promise(resolve=>release=resolve);
 let done=false;p.then(()=>done=true);requests[0].onload();await Promise.resolve();assert.equal(done,false);release();await p;assert.equal(done,true);
 const fail=loader.load('two.webp');requests[1].onerror();await assert.rejects(fail);const retry=loader.load('two.webp');assert.equal(requests.length,3);requests[2].onload();await retry;
});
test('background prefetch is sequential, deduplicated and tolerates failure',async()=>{
 const {loader,requests}=fixture();const all=loader.prefetch(['a','a','b','c']);assert.equal(requests.length,1);
 requests[0].onload();await new Promise(resolve=>setImmediate(resolve));assert.equal(requests.length,2);
 requests[1].onerror();await new Promise(resolve=>setImmediate(resolve));assert.equal(requests.length,3);
 requests[2].onload();await all;
});
