(() => {
  if(window !== window.top || location.protocol !== 'chrome-extension:') return;
  const rules = globalThis.BuildLensEntry;
  const route = rules.getRoute(location.hash.slice(1));
  if (!route) return;
  const $ = id => document.getElementById(id);
  const db = chrome.storage.local;
  const key = 'blPause.' + route.id;
  const allow = $('allow');
  let until = 0;
  let passUntil = 0;
  let loaded = false;
  let revision = 0;
  function update() {
    const active = rules.active(until) && !rules.active(passUntil);
    const left = Math.max(0, Math.ceil((until-Date.now()) / 60000));
    $('state').textContent = active ? '专注中 · 剩余约 ' + left + ' 分钟' : '浏览提醒已关闭';
    $('headline').textContent = active ? '现在想去' + route.name + '做什么？' : '可以继续浏览了';
    $('hint').textContent = active ? '如果想去找资料，可以暂时放行这个网站。5 分钟后再次打开它的首页时，提醒会重新生效。' : '这次浏览不会再触发专注提醒。';
    allow.textContent = active ? '放行 5 分钟' : '打开' + route.name;
    let note;
    try { note=JSON.parse(localStorage.getItem('bl.guard.note')) } catch {}
    $('task').textContent = active && note?.until===until && typeof note.title==='string' ? note.title : '';
    $('task').hidden = !$('task').textContent;
    allow.hidden = false;
  }
  async function sync() {
    const generation = ++revision;
    try {
      const state = await db.get(['blGuardUntil',key]);
      if (generation !== revision) return;
      const pass = state[key];
      until = state.blGuardUntil;
      passUntil = pass?.session === until ? pass.end : 0;
      loaded=true;
      update();
    } catch {
      $('error').textContent='无法读取本地状态。请回到任务关闭提醒，或在扩展管理页暂时停用 BuildLens。';
      $('error').hidden=false;
    }
  }
  allow.addEventListener('click', async () => {
    if (!loaded || allow.disabled) return;
    allow.disabled = true;
    try {
      if(rules.active(until) && !rules.active(passUntil)) await db.set({[key]:{session:until, end:Math.min(until,Date.now()+300000)}});
      location.replace(route.href);
    } catch {
      allow.disabled=false;
      $('error').textContent='未能保存临时放行。你可以回到任务关闭提醒，或暂时停用扩展。';
      $('error').hidden=false;
    }
  });
  chrome.storage.onChanged.addListener((changes,area) => {
    if(area==='local' && ('blGuardUntil' in changes || key in changes)) sync();
  });
  window.addEventListener('pageshow',sync);
  setInterval(()=>{if(loaded)update()},1000);
  sync();
})();
