// Restrict reminders to known desktop entry points. Never forward query strings.
(() => {
  const routes = [
    ['dy', '抖音', 'www.douyin.com', ['/','/jingxuan','/recommend']],
    ['red', '小红书', 'www.xiaohongshu.com', ['/','/explore']],
    ['yt', 'YouTube', 'www.youtube.com', ['/','/shorts']],
    ['bili', '哔哩哔哩', 'www.bilibili.com', ['/']]
  ];
  function getRoute(token) {
    for (const [id, name, host, paths] of routes) {
      const index = paths.findIndex((_, i) => token === id + i);
      if (index !== -1) return {token, id, name, href: 'https://' + host + paths[index]};
    }
    return null;
  }
  function matchEntry(href) {
    let url;
    try { url = new URL(href) } catch { return null }
    if (url.protocol !== 'https:' || url.port || url.hash || url.username || url.password) return null;
    // Unknown parameters may open a note, search or video. Fail open.
    for (const key of url.searchParams.keys()) {
      if (!/^(?:utm_[a-z_]+|spm_id_from|source|from|is_from_webapp|app|feature|hl|gl|bp|spm|share_source)$/i.test(key)) return null;
    }
    for (const [id, , host, paths] of routes) {
      if (url.hostname !== host && url.hostname !== host.substring(4)) continue;
      const path = url.pathname.length>1 ? url.pathname.replace(/\/$/, '') : url.pathname;
      const index=paths.indexOf(path);
      if(index!==-1) return getRoute(id + index);
    }
    return null;
  }
  function active(until, now=Date.now()) {
    return Number.isSafeInteger(until) && until > now && until-now <= 24 * 3600 * 1000;
  }
  globalThis.BuildLensEntry = Object.freeze({getRoute,matchEntry,active});
})();
