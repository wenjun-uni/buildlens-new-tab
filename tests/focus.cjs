const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const dir=__dirname+'/../';
const src=n=>fs.readFileSync(dir+n+'.js','utf8');
const conf=JSON.parse(fs.readFileSync(dir+'manifest.json','utf8'));
const exact=conf.content_scripts[0].matches;
assert.equal(conf.manifest_version,3);
assert.deepEqual(conf.permissions,['storage']);assert.equal(conf.chrome_url_overrides.newtab,'index.html');
assert.equal(conf.web_accessible_resources.length,1);assert.deepEqual(conf.web_accessible_resources[0].resources,['focus-guard.html']);
for(const name of conf.content_scripts[0].js)assert.ok(fs.existsSync(dir+name));
const chromeOrigin='chrome-extension://buildlens/';
let now=Date.now();const DateMock={now:()=>now};
const local={};let onStorage=[];
const chrome={runtime:{id:'buildlens',getURL:t=>chromeOrigin+t},storage:{local:{async get(names){return Object.fromEntries(names.map(n=>[n,local[n]]))},async set(kv){Object.assign(local,kv);onStorage.forEach(f=>f(kv,'local'))}},onChanged:{addListener(f){onStorage.push(f)}}}};
const bg={};const localStorage={setItem(k,v){bg[k]=v}, getItem(k){return bg[k]},removeItem(k){delete bg[k]}};
const page=(href='chrome-extension://buildlens/index.html')=>{
 const listeners={}; const w={chrome,URL,Date:DateMock,localStorage,location:{href,protocol:new URL(href).protocol,hash:new URL(href).hash,replace(url){this.next=url}},console,addEventListener(k,v){listeners[k]=v},listeners};
 w.self=w.top=w.window=w;return vm.createContext(w);
};
const bridge=page();
vm.runInContext(src('extension-bridge'),bridge);
const focus=(until,shield=true)=>bridge.listeners['buildlens-focus']({detail:{title:'任务 A <script>',until,shield}});
const gate=async href=>{const p=page(href);vm.runInContext(src('focus-routes'),p);await vm.runInContext(src('focus-gate'),p);return p.location.next};
const guard=async href=>{
 const p=page(href);const els={},timers=[];
 p.document={getElementById(k){return els[k]??={hidden:true,addEventListener(type,cb){this[type]=cb}}}};p.els=els;
 p.setInterval=f=>timers.push(f);p.timers=timers;
 vm.runInContext(src('focus-routes'),p);vm.runInContext(src('focus-guard'),p);await new Promise(setImmediate);return p;
};
const match=u=>exact.some(p=>p.endsWith('*')?u.startsWith(p.slice(0,-1)):p===u);
(async()=>{
 const tab=page('https://example.com/');vm.runInContext(src('extension-bridge'),tab);assert(!tab.listeners['buildlens-focus']);
 const blocked={
  'https://www.douyin.com/':'dy0','https://www.douyin.com/jingxuan':'dy1','https://douyin.com/recommend/?source=web':'dy2',
  'https://www.xiaohongshu.com/explore':'red1','https://xiaohongshu.com/':'red0','https://www.xiaohongshu.com/explore?source=web':'red1',
  'https://www.youtube.com/':'yt0','https://youtube.com/shorts/':'yt1','https://www.bilibili.com/?spm_id_from=333.1007':'bili0'
 };
 const allowed=[
 'https://www.douyin.com/?modal_id=123','https://www.douyin.com/jingxuan?modal_id=abc','https://www.douyin.com/search/ai',
 'https://www.douyin.com/video/123','https://www.xiaohongshu.com/explore/12','https://www.xiaohongshu.com/search_result?keyword=ai',
 'https://www.youtube.com/watch?v=123','https://www.youtube.com/shorts/video','https://www.youtube.com/results?search_query=AI',
 'https://www.bilibili.com/video/BV123','https://search.bilibili.com/?keyword=AI','https://channels.weixin.qq.com/',
 'https://www.youtube.com/?x=unknown','https://www.youtube.com.example.net/','https://youtube.com:90/','https://www.youtube.com/#/f',
 'https://youtube.com//@evil.net','https://www.bilibili.com/fee','https://youtube.com@attacker.invalid/','http://www.youtube.com/'
 ];
 const yt='https://www.youtube.com/'; const until=now+1500000;
 assert.equal(await gate(yt),undefined);
 focus(until,false);assert.equal(await gate(yt),undefined);
 focus(until);assert.equal(local.blGuardUntil,until);assert(!JSON.stringify(local).includes('任务'));
 for(const [url,id] of Object.entries(blocked)){
  assert(match(url),url);
  assert.equal(await gate(url),chromeOrigin+'focus-guard.html#'+id,url);
 }
 for(const url of allowed)assert.equal(await gate(url),undefined,url);
 const g=await guard(await gate(yt));
 assert.equal(g.els.task.textContent,'任务 A <script>');assert.equal(g.els.task.hidden,false);
 await g.els.allow.click();
 assert.equal(g.location.next,yt);
 assert.equal(await gate(yt),undefined);
 assert.notEqual(await gate('https://www.douyin.com/'),undefined);
 now+=300001;assert.notEqual(await gate(yt),undefined);
 g.timers[0]();assert.equal(g.els.allow.textContent,'放行 5 分钟');
 const g2=await guard(await gate(yt));
 focus(0);await new Promise(setImmediate);assert.equal(g2.els.task.hidden,true);
 assert.equal(await gate(yt),undefined);
 focus(until+5000);assert.notEqual(await gate(yt),undefined);
 now=until+5000;assert.equal(await gate(yt),undefined);
 focus(now+86500000);assert.equal(await gate(yt),undefined);
 focus('123');assert.equal(await gate(yt),undefined);
 const bad=await guard(chromeOrigin+'focus-guard.html#javascript:evil()');assert.equal(bad.els.allow,undefined);
 const old=chrome.storage.local.get;chrome.storage.local.get=()=>Promise.reject(new Error('unavailable'));assert.equal(await gate(yt),undefined);chrome.storage.local.get=old;
 console.log('PASS manifest, isolated scripts, 9 blocked / 20 allowed URLs, task text, site-only 5-minute bypass, expiry, session stop, explicit opt-in, malformed state, fail-open.');
})().catch(e=>{console.error(e);process.exitCode=1})
