// This isolated content script only checks the entry URL, never page content.
(async () => {
  if(window !== window.top) return;
  const rules = globalThis.BuildLensEntry;
  const href = location.href;
  const route = rules.matchEntry(href);
  if (!route) return;
  try {
    const start = Date.now();
    const passKey = 'blPause.' + route.id;
    const state = await chrome.storage.local.get(['blGuardUntil',passKey]);
    const now = Date.now();
    if (href!==location.href || now-start>1200 || !rules.active(state.blGuardUntil,now)) return;
    const pass = state[passKey];
    if(pass?.session === state.blGuardUntil && rules.active(pass.end,now)) return;
    location.replace(chrome.runtime.getURL('focus-guard.html') + '#' + route.token);
  } catch { /* Disabled extension or unavailable storage: leave the site alone. */ }
})();
