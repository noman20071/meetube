'use strict';
const $ = s => document.querySelector(s);
const ICONS = {"thumbUp": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9,21h9c0.83,0 1.54,-0.5 1.84,-1.22l3.02,-7.05c0.09,-0.23 0.14,-0.47 0.14,-0.73v-2c0,-1.1 -0.9,-2 -2,-2h-6.31l0.95,-4.57 0.03,-0.32c0,-0.41 -0.17,-0.79 -0.44,-1.06L14.17,1 7.58,7.59C7.22,7.95 7,8.45 7,9v10c0,1.1 0.9,2 2,2zM9,9l4.34,-4.34L12,10h9v2l-3,7H9V9zM1,9h4v12H1z\" fill=\"currentColor\"/></svg>", "thumbUpFill": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M1,21h4V9H1V21zM23,10c0,-1.1 -0.9,-2 -2,-2h-6.31l0.95,-4.57 0.03,-0.32c0,-0.41 -0.17,-0.79 -0.44,-1.06L14.17,1 7.59,7.59C7.22,7.95 7,8.45 7,9v10c0,1.1 0.9,2 2,2h9c0.83,0 1.54,-0.5 1.84,-1.22l3.02,-7.05c0.09,-0.23 0.14,-0.47 0.14,-0.73V10z\" fill=\"currentColor\"/></svg>", "thumbDown": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15,3H6c-0.83,0 -1.54,0.5 -1.84,1.22l-3.02,7.05c-0.09,0.23 -0.14,0.47 -0.14,0.73v2c0,1.1 0.9,2 2,2h6.31l-0.95,4.57 -0.03,0.32c0,0.41 0.17,0.79 0.44,1.06L9.83,23l6.59,-6.59c0.36,-0.36 0.58,-0.86 0.58,-1.41V5c0,-1.1 -0.9,-2 -2,-2zM15,15l-4.34,4.34L12,14H3v-2l3,-7h9v10zM19,3h4v12h-4z\" fill=\"currentColor\"/></svg>", "share": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14,4.8L20.8,11.6 14,18.4V14.6C8.9,14.5 5.6,16.3 3.4,19.6 4,14.3 7.4,9.6 14,8.7z\" fill=\"currentColor\"/></svg>", "download": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M19,9h-4V3H9v6H5l7,7 7,-7zM5,18v2h14v-2H5z\" fill=\"currentColor\"/></svg>", "playlistAdd": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14,10L2,10v2h12v-2zM14,6L2,6v2h12L14,6zM18,14v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2,16h8v-2L2,14v2z\" fill=\"currentColor\"/></svg>", "subs": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M18,1L6,1a2,2 0,0 0,-2 2h16a2,2 0,0 0,-2 -2ZM21,5L3,5a2,2 0,0 0,-2 2v13a2,2 0,0 0,2 2h18a2,2 0,0 0,2 -2L23,7a2,2 0,0 0,-2 -2ZM3,20L3,7h18v13L3,20ZM16,13.5L10,10v7l6,-3.5Z\" fill=\"currentColor\"/></svg>", "downloads": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M19,9h-4V3H9v6H5l7,7 7,-7zM11,11V5h2v6h1.17L12,13.17 9.83,11H11zM5,18h14v2H5z\" fill=\"currentColor\"/></svg>", "watchLater": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M11.99,2C6.47,2 2,6.48 2,12s4.47,10 9.99,10C17.52,22 22,17.52 22,12S17.52,2 11.99,2zM12,20c-4.42,0 -8,-3.58 -8,-8s3.58,-8 8,-8 8,3.58 8,8 -3.58,8 -8,8zM12.5,7H11v6l5.25,3.15 0.75,-1.23 -4.5,-2.67z\" fill=\"currentColor\"/></svg>", "history": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12,1C5.925,1 1,5.925 1,12s4.925,11 11,11 11,-4.925 11,-11S18.075,1 12,1ZM12,3a9,9 0,1 1,0 18.001A9,9 0,0 1,12 3ZM12,6a1,1 0,0 0,-1 1v5.565l0.485,0.292 3.33,2a1,1 0,0 0,1.03 -1.714L13,11.435L13,7a1,1 0,0 0,-1 -1Z\" fill=\"currentColor\"/></svg>", "playlists": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15,6L3,6v2h12L15,6zM15,10L3,10v2h12v-2zM3,16h8v-2L3,14v2zM17,6v8.18c-0.31,-0.11 -0.65,-0.18 -1,-0.18 -1.66,0 -3,1.34 -3,3s1.34,3 3,3 3,-1.34 3,-3L19,8h3L22,6h-5z\" fill=\"currentColor\"/></svg>", "play": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M8.75,6.37 L13.18,9.18 L13.18,14.82 L8.75,17.63 Z M13.18,9.18 L17.6,12 L13.18,14.82 Z\" fill=\"currentColor\"/></svg>", "pause": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6.75,5.75 L9.25,5.75 L9.25,18.25 L6.75,18.25 Z M14.75,5.75 L17.25,5.75 L17.25,18.25 L14.75,18.25 Z\" fill=\"currentColor\"/></svg>", "next": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6.75,16.55L13.2,12L6.75,7.45zM16.75,6.75h0.5v10.5h-0.5z\" fill=\"currentColor\"/></svg>", "prev": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6.75,6.75h0.5v10.5h-0.5zM10.8,12L17.25,16.55V7.45z\" fill=\"currentColor\"/></svg>", "volUp": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z\" fill=\"currentColor\"/></svg>", "volOff": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z\" fill=\"currentColor\"/></svg>", "fullscreen": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7,14L5,14v5h5v-2L7,17v-3zM5,10h2L7,7h3L10,5L5,5v5zM17,17h-3v2h5v-5h-2v3zM14,5v2h3v3h2L19,5h-5z\" fill=\"currentColor\"/></svg>", "pip": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M19,7h-8v6h8V7zM17,11h-4V9h4V11zM21,3H3C1.9,3 1,3.9 1,5v14c0,1.1 0.9,2 2,2h18c1.1,0 2,-0.9 2,-2V5C23,3.9 22.1,3 21,3zM21,19.01H3V4.98h18V19.01z\" fill=\"currentColor\"/></svg>", "quality": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3,17v2h6v-2L3,17zM3,5v2h10L13,5L3,5zM13,21v-2h8v-2h-8v-2h-2v6h2zM7,9v2L3,11v2h4v2h2L9,9L7,9zM21,13v-2L11,11v2h10zM15,7h2L17,5h4L21,3h-4L17,1h-2v6z\" fill=\"currentColor\"/></svg>", "cc": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M19,4H5C3.9,4 3,4.9 3,6v12c0,1.1 0.9,2 2,2h14c1.1,0 2,-0.9 2,-2V6C21,4.9 20.1,4 19,4zM11,11H9.5v-0.5h-2v3h2V13H11v1c0,0.55 -0.45,1 -1,1H7c-0.55,0 -1,-0.45 -1,-1v-4c0,-0.55 0.45,-1 1,-1h3c0.55,0 1,0.45 1,1V11zM18,11h-1.5v-0.5h-2v3h2V13H18v1c0,0.55 -0.45,1 -1,1h-3c-0.55,0 -1,-0.45 -1,-1v-4c0,-0.55 0.45,-1 1,-1h3c0.55,0 1,0.45 1,1V11z\" fill=\"currentColor\"/></svg>", "speed": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20.38,8.57l-1.23,1.85a8,8 0,0 1,-0.22 7.58H5.07A8,8 0,0 1,15.58 6.85l1.85,-1.23A10,10 0,0 0,3.35 19a2,2 0,0 0,1.72 1h13.85a2,2 0,0 0,1.74 -1,10 10,0 0,0 -0.27,-10.44zM10.59,15.41a2,2 0,0 0,2.83 0l5.66,-8.49 -8.49,5.66a2,2 0,0 0,0 2.83z\" fill=\"currentColor\"/></svg>", "you": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12,12c2.21,0 4,-1.79 4,-4s-1.79,-4 -4,-4 -4,1.79 -4,4 1.79,4 4,4zM12,14c-2.67,0 -8,1.34 -8,4v2h16v-2c0,-2.66 -5.33,-4 -8,-4z\" fill=\"currentColor\"/></svg>", "shorts": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9,2.5h6a3.5,3.5 0,0 1,3.5 3.5v12a3.5,3.5 0,0 1,-3.5 3.5h-6a3.5,3.5 0,0 1,-3.5 -3.5v-12a3.5,3.5 0,0 1,3.5 -3.5z\" fill=\"currentColor\"/><path d=\"M10.5,9.2v5.6l4.6,-2.8z\" fill=\"currentColor\"/></svg>", "heart": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M16.5,3c-1.74,0 -3.41,0.81 -4.5,2.09C10.91,3.81 9.24,3 7.5,3 4.42,3 2,5.42 2,8.5c0,3.78 3.4,6.86 8.55,11.54L12,21.35l1.45,-1.32C18.6,15.36 22,12.28 22,8.5 22,5.42 19.58,3 16.5,3zM12.1,18.55l-0.1,0.1 -0.1,-0.1C7.14,14.24 4,11.39 4,8.5 4,6.5 5.5,5 7.5,5c1.54,0 3.04,0.99 3.57,2.36h1.87C13.46,5.99 14.96,5 16.5,5c2,0 3.5,1.5 3.5,3.5 0,2.89 -3.14,5.74 -7.9,10.05z\" fill=\"currentColor\"/></svg>", "music": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12,3v10.55c-0.59,-0.34 -1.27,-0.55 -2,-0.55 -2.21,0 -4,1.79 -4,4s1.79,4 4,4 4,-1.79 4,-4V7h4V3h-6z\" fill=\"currentColor\"/></svg>", "games": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7,6h10q3,0 3.8,3.3l1.2,6.1q0.6,3.4 -1.7,3.4q-1.2,0 -2.1,-1.1l-2.4,-2.5H8.2l-2.4,2.5q-1,1.1 -2.1,1.1q-2.3,0 -1.7,-3.4l1.2,-6.1Q4,6 7,6ZM7,8v2H5v2h2v2h2v-2h2v-2H9V8ZM15.5,10.5a1.2,1.2 0,1 0,0.01,0ZM18.5,8.5a1.2,1.2 0,1 0,0.01,0Z\" fill=\"currentColor\"/></svg>", "radio": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.76,16.24C6.67,15.16 6,13.66 6,12s0.67,-3.16 1.76,-4.24l1.42,1.42C8.45,9.9 8,10.9 8,12c0,1.1 0.45,2.1 1.17,2.83L7.76,16.24zM16.24,16.24l-1.42,-1.42C15.55,14.1 16,13.1 16,12s-0.45,-2.1 -1.17,-2.83l1.42,-1.42C17.33,8.84 18,10.34 18,12S17.33,15.16 16.24,16.24zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2s2,-0.9 2,-2S13.1,10 12,10zM20,12c0,2.21 -0.9,4.21 -2.35,5.65l1.42,1.42C20.88,17.26 22,14.76 22,12s-1.12,-5.26 -2.93,-7.07l-1.42,1.42C19.1,7.79 20,9.79 20,12zM6.35,6.35L4.93,4.93C3.12,6.74 2,9.24 2,12s1.12,5.26 2.93,7.07l1.42,-1.42C4.9,16.21 4,14.21 4,12S4.9,7.79 6.35,6.35z\" fill=\"currentColor\"/></svg>", "hyped": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m354-287 126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143ZM233-120l65-281L80-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-350Z\" fill=\"currentColor\"/></svg>", "explore": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12,10.9c-0.61,0 -1.1,0.49 -1.1,1.1s0.49,1.1 1.1,1.1c0.61,0 1.1,-0.49 1.1,-1.1s-0.49,-1.1 -1.1,-1.1zM12,2C6.48,2 2,6.48 2,12s4.48,10 10,10 10,-4.48 10,-10S17.52,2 12,2zM14.19,14.19L6,18l3.81,-8.19L18,6l-3.81,8.19z\" fill=\"currentColor\"/></svg>", "close": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M19,6.41L17.59,5 12,10.59 6.41,5 5,6.41 10.59,12 5,17.59 6.41,19 12,13.41 17.59,19 19,17.59 13.41,12z\" fill=\"currentColor\"/></svg>", "bookmark": "<svg class=\"ic-inline\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17,3H7c-1.1,0 -2,0.9 -2,2v16l7,-3 7,3V5c0,-1.1 -0.9,-2 -2,-2zM17,18l-5,-2.18L7,18V5h10v13z\" fill=\"currentColor\"/></svg>"};
function icon(n){return ICONS[n]||'';}

const content = $('#content');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function fmtViews(v) {
  if (v == null) return '';
  if (v >= 1e9) return (v / 1e9).toFixed(1).replace(/\.0$/, '') + 'B views';
  if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M views';
  if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K views';
  return v + ' views';
}
function fmtNum(v) { return v == null ? '' : fmtViews(v).replace(' views', ''); }
function fmtTime(sec) {
  if (!isFinite(sec) || sec == null) return '0:00';
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
}
let toastTimer = null;
function toast(msg, ms) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms || 3200);
}
function loading() { content.innerHTML = '<div class="spinner"></div>'; }
function fail(msg) { content.innerHTML = '<div class="empty">' + esc(msg) + '<br><br><button class="btn ghost" onclick="location.reload()">Reload app</button></div>'; }

/* ---------- local library (survives updates: stored in app data) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('mt_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mt_' + k, JSON.stringify(v)); } catch (e) {} }
};
let settings = Object.assign({ quality: 1080, sponsor: true, speed: 1, volume: 1, captions: false, cards: 3 }, store.get('settings', {}));
function applyCards() { document.documentElement.style.setProperty('--cards', settings.cards || 3); }
function saveSettings() { store.set('settings', settings); }
function pushHistory(item) {
  let h = store.get('history', []).filter(x => x.id !== item.id);
  h.unshift({ id: item.id, title: item.title, channel: item.channel, channelId: item.channelId, thumb: item.thumb, duration: item.duration, views: item.views, at: Date.now() });
  store.set('history', h.slice(0, 200));
}
function toggleInList(key, item) {
  let list = store.get(key, []);
  const i = list.findIndex(x => x.id === item.id);
  if (i >= 0) { list.splice(i, 1); store.set(key, list); return false; }
  list.unshift(item); store.set(key, list.slice(0, 300)); return true;
}
function inList(key, id) { return store.get(key, []).some(x => x.id === id); }
function isSubbed(channelId) { return store.get('subs', []).some(s => s.id === channelId); }
function toggleSub(channelId, name) {
  let subs = store.get('subs', []);
  const i = subs.findIndex(s => s.id === channelId);
  if (i >= 0) subs.splice(i, 1); else subs.unshift({ id: channelId, name });
  store.set('subs', subs); renderSideSubs();
  return i < 0;
}
function renderSideSubs() {}

/* ---------- cards ---------- */
function cardHtml(v) {
  return '<article class="card" data-id="' + esc(v.id) + '">' +
    '<div class="thumbwrap"><img class="thumb" loading="lazy" src="' + esc(v.thumb) + '" alt="" onerror="this.onerror=null;this.src=\'https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg\'">' +
    (v.live ? '<span class="badge live">● LIVE</span>' : '') +
    (v.durationText || v.duration ? '<span class="badge">' + esc(v.durationText || fmtTime(v.duration)) + '</span>' : '') +
    '</div><div class="below"><div class="avatar">' + esc((v.channel || '?').trim().charAt(0).toUpperCase()) + '</div>' +
    '<div style="min-width:0"><h3>' + esc(v.title) + '</h3><div class="meta">' +
    '<span class="chan" data-chan="' + esc(v.channelId) + '" data-name="' + esc(v.channel) + '">' + esc(v.channel) + '</span>' +
    (v.views != null ? ' • ' + fmtViews(v.views) : '') + '</div></div>' +
    '<button class="dots" title="More">⋮</button></div></article>';
}
function bindCards(root, list) {
  root.querySelectorAll('.card').forEach((el, i) => {
    el.onclick = e => {
      const chan = e.target.closest('.chan');
      if (chan && chan.dataset.chan) { e.stopPropagation(); openChannel(chan.dataset.chan, chan.dataset.name); return; }
      openWatch(list[i]);
    };
  });
}
function showGrid(title, items) {
  if (!items.length) { content.innerHTML = '<div class="empty">Nothing found.</div>'; return; }
  content.innerHTML = (title ? '<div class="page-title">' + esc(title) + '</div>' : '') +
    '<div class="grid">' + items.map(cardHtml).join('') + '</div>';
  bindCards(content, items);
  content.scrollTop = 0;
}
async function api(promise) {
  const r = await promise;
  if (!r || !r.ok) throw new Error((r && r.error) || 'Something went wrong.');
  return r.data;
}

/* ---------- views ---------- */
const CATEGORIES = ['All', 'Music', 'Gaming', 'News', 'Sports', 'Live', 'Podcasts', 'Tech', 'Movies', 'Comedy', 'Education', 'Travel', 'Food', 'Science'];
let currentView = 'home', homeCategory = 'All', searchQuery = '';
function setChips(show) {
  const chips = $('#chips');
  chips.classList.toggle('hidden', !show);
  if (!show) return;
  chips.innerHTML = CATEGORIES.map(c => '<button class="chip' + (c === homeCategory ? ' active' : '') + '" data-cat="' + c + '">' + c + '</button>').join('');
  chips.querySelectorAll('.chip').forEach(b => b.onclick = () => { homeCategory = b.dataset.cat; loadHome(); });
}
function setNav(view) {
  currentView = view;
  document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
}
async function loadHome() {
  setNav('home'); setChips(true); loading();
  const q = homeCategory === 'All' ? 'trending videos today' : homeCategory + ' videos';
  try { showGrid('', await api(window.meetube.search(q, 36))); setChips(true); }
  catch (e) { fail(e.message); }
}
async function doSearch(q) {
  searchQuery = q; setNav(''); setChips(false); loading();
  try { showGrid('Results for “' + q + '”', await api(window.meetube.search(q, 36))); }
  catch (e) { fail(e.message); }
}
function loadSearch() {
  setNav('search'); setChips(false); destroyPlayer();
  const filters = ['All', 'Videos', 'Shorts', 'Live', 'Recently uploaded'];
  content.innerHTML = '<div class="search-head"><button class="back" id="search-back">←</button>' +
    '<div class="search-pill"><input id="search-input" type="text" placeholder="Search MeeTube" autocomplete="off" value="' + esc(searchQuery) + '">' +
    '<button id="search-clear" title="Clear">✕</button><button id="search-go" title="Search">⌕</button></div></div>' +
    '<div class="search-filters">' + filters.map((f, i) => '<button class="chip' + (i === 0 ? ' active' : '') + '" data-f="' + f + '">' + f + '</button>').join('') + '</div>' +
    '<div id="search-results"><div class="empty">Search videos, Shorts, channels and music.</div></div>';
  const input = $('#search-input'); input.focus();
  const run = async (filter) => {
    const q = input.value.trim(); if (!q) return;
    searchQuery = q;
    $('#search-results').innerHTML = '<div class="spinner"></div>';
    let query = q;
    if (filter === 'Shorts') query = q + ' #shorts';
    if (filter === 'Live') query = q + ' live';
    try {
      let items = await api(window.meetube.search(query, 36));
      if (filter === 'Shorts') items = items.filter(v => !v.duration || v.duration <= 180);
      if (filter === 'Live') items = items.filter(v => v.live).concat(items.filter(v => !v.live));
      const box = $('#search-results'); if (!box) return;
      box.innerHTML = items.length ? '<div class="grid">' + items.map(cardHtml).join('') + '</div>' : '<div class="empty">No results.</div>';
      bindCards(box, items);
    } catch (e) { const box = $('#search-results'); if (box) box.innerHTML = '<div class="empty">' + esc(e.message) + '</div>'; }
  };
  $('#search-go').onclick = () => run('All');
  input.addEventListener('keydown', e => { if (e.key === 'Enter') run('All'); });
  $('#search-clear').onclick = () => { input.value = ''; input.focus(); };
  $('#search-back').onclick = loadHome;
  content.querySelectorAll('.search-filters .chip').forEach(b => b.onclick = () => {
    content.querySelectorAll('.search-filters .chip').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); run(b.dataset.f);
  });
  if (searchQuery) run('All');
}
function loadYou() {
  setNav('you'); setChips(false); destroyPlayer();
  const tile = (ic, t, act) => '<div class="tile" data-act="' + act + '"><div class="ic">' + ic + '</div><div class="t">' + t + '</div></div>';
  content.innerHTML = '<div class="you-wrap">' +
    '<div class="you-head"><div class="avatar">' + icon('you') + '</div><h2>Sign in</h2></div>' +
    '<div class="you-pills"><button id="you-accounts">Accounts</button><button id="you-settings">Settings</button></div>' +
    '<div class="you-sec">History <span class="chev">›</span></div>' +
    '<div class="tile-grid">' + tile(icon('subs'), 'Subscriptions', 'subs') + tile(icon('downloads'), 'Downloads', 'downloads') +
    tile(icon('watchLater'), 'Watch later', 'library') + tile(icon('thumbUp'), 'Liked videos', 'library') + '</div>' +
    '<div class="you-sec">Library</div>' +
    '<div class="tile-grid">' + tile(icon('playlists'), 'Playlists', 'library') + tile(icon('play'), 'My videos', 'history') +
    tile(icon('heart'), 'MeeTune', 'music') + tile(icon('shorts'), 'Shorts', 'shorts') + '</div>' +
    '<div class="you-sec">Explore</div>' +
    '<div class="tile-grid">' + tile(icon('you'), 'Kids', 'explore:Kids') + tile(icon('hyped'), 'Sports', 'explore:Sports') +
    tile(icon('radio'), 'Live', 'explore:Live') + tile(icon('games'), 'Gaming', 'explore:Gaming') +
    tile(icon('explore'), 'News', 'explore:News') + tile(icon('music'), 'Music', 'music') + '</div></div>';
  $('#you-settings').onclick = loadSettings;
  $('#you-accounts').onclick = () => toast('Accounts are not signed in on Windows yet — subscriptions and history are saved on this PC.');
  content.querySelectorAll('.tile').forEach(t => t.onclick = () => {
    const a = t.dataset.act;
    if (a.startsWith('explore:')) { homeCategory = a.slice(8); loadHome(); return; }
    ({ subs: loadSubs, downloads: loadDownloads, library: loadLibrary, history: loadHistory, music: loadMusic, shorts: loadShorts }[a] || loadHome)();
  });
  content.scrollTop = 0;
}
async function openChannel(channelId, name) {
  if (!channelId) return;
  setNav(''); setChips(false); loading();
  try {
    const items = await api(window.meetube.channel(channelId, 36));
    const subbed = isSubbed(channelId);
    content.innerHTML = '<div class="chan-head"><div class="chan-banner"></div>' +
      '<div class="chan-idrow"><div class="avatar">' + esc((name || '?').trim().charAt(0).toUpperCase()) + '</div>' +
      '<div><h2>' + esc(name || 'Channel') + '</h2><div class="meta">Channel • ' + items.length + ' videos shown</div></div></div>' +
      '<button class="chan-sub-btn' + (subbed ? ' subbed' : '') + '" id="chan-sub">' + (subbed ? 'Subscribed' : 'Subscribe') + '</button>' +
      '<div class="chan-tabs"><span class="active">Videos</span><span>Shorts</span><span>Live</span><span>Playlists</span><span>Community</span></div>' +
      '<div class="grid">' + items.map(cardHtml).join('') + '</div></div>';
    bindCards(content, items);
    $('#chan-sub').onclick = e => {
      const now = toggleSub(channelId, name || 'Channel');
      e.target.textContent = now ? 'Subscribed' : 'Subscribe';
      e.target.classList.toggle('subbed', now);
      toast(now ? 'Subscribed to ' + (name || 'channel') : 'Unsubscribed');
    };
    content.scrollTop = 0;
  } catch (e) { fail(e.message); }
}
async function loadSubs() {
  setNav('subs'); setChips(false);
  const subs = store.get('subs', []);
  if (!subs.length) {
    content.innerHTML = '<div class="page-title">Subscriptions</div><div class="empty">No subscriptions yet.<br>Open a video and tap Subscribe — new videos from those channels will gather here.</div>';
    return;
  }
  loading();
  try {
    const batches = await Promise.all(subs.slice(0, 8).map(s =>
      api(window.meetube.channel(s.id, 8)).catch(() => [])));
    const items = [].concat.apply([], batches);
    content.innerHTML = '<div class="sub-row">' +
      '<div class="sub-item" data-all="1"><div class="avatar">' + icon('subs') + '</div><div class="n">All</div></div>' +
      subs.map(x => '<div class="sub-item" data-chan="' + esc(x.id) + '" data-name="' + esc(x.name) + '"><div class="avatar">' +
        esc((x.name || '?').trim().charAt(0).toUpperCase()) + '</div><div class="n">' + esc(x.name) + '</div></div>').join('') +
      '</div><div class="grid">' + items.map(cardHtml).join('') + '</div>';
    bindCards(content, items);
    content.querySelectorAll('.sub-item[data-chan]').forEach(el => el.onclick = () => openChannel(el.dataset.chan, el.dataset.name));
    content.scrollTop = 0;
  } catch (e) { fail(e.message); }
}
function loadHistory() {
  setNav('history'); setChips(false);
  const h = store.get('history', []);
  if (!h.length) { content.innerHTML = '<div class="page-title">History</div><div class="empty">Videos you watch will appear here.</div>'; return; }
  content.innerHTML = '<div class="page-title">History</div><p style="margin:-8px 0 18px"><button class="pill" id="clear-hist">Clear history</button></p>' +
    '<div class="grid">' + h.map(cardHtml).join('') + '</div>';
  bindCards(content, h);
  $('#clear-hist').onclick = () => { store.set('history', []); loadHistory(); };
}
function loadLibrary() {
  setNav('library'); setChips(false);
  const liked = store.get('liked', []), saved = store.get('saved', []);
  let html = '<div class="page-title">Library</div>';
  if (!liked.length && !saved.length) html += '<div class="empty">Like or save a video and it will live here.</div>';
  if (saved.length) html += '<h3 style="margin:8px 0 16px">Watch later</h3><div class="grid" id="lib-saved">' + saved.map(cardHtml).join('') + '</div>';
  if (liked.length) html += '<h3 style="margin:30px 0 16px">Liked videos</h3><div class="grid" id="lib-liked">' + liked.map(cardHtml).join('') + '</div>';
  content.innerHTML = html;
  if (saved.length) bindCards($('#lib-saved'), saved);
  if (liked.length) bindCards($('#lib-liked'), liked);
}

/* ---------- player: synced video + audio streams (no ads, up to 4K) ---------- */
let player = null;
function destroyPlayer() {
  if (!player) return;
  clearInterval(player.syncTimer);
  try { player.video.pause(); player.audio.pause(); } catch (e) {}
  player = null;
}
function pickQuality(videos, want) {
  if (!videos.length) return null;
  const sorted = videos.slice().sort((a, b) => a.height - b.height);
  let best = sorted[0];
  for (const v of sorted) if (v.height <= want) best = v;
  return best;
}
function setupPlayer(info, opts) {
  opts = opts || {};
  destroyPlayer(); stopMusic();
  const wrap = $('#player-wrap'), video = $('#player-video'), audio = $('#player-audio');
  const audioStream = info.audios.find(a => a.ext === 'm4a') || info.audios[0];
  const combined = info.combined && info.combined[0];
  let current = pickQuality(info.videos, opts.height || settings.quality);
  player = { info, video, audio, wrap, current, audioStream, segments: info.segments || [], seeking: false };
  video.muted = true;
  audio.volume = settings.volume;
  audio.playbackRate = settings.speed; video.playbackRate = settings.speed;
  if (current && audioStream) { video.src = current.url; audio.src = audioStream.url; }
  else if (combined) { video.src = combined.url; video.muted = false; player.combined = true; }
  else { toast('No playable stream found for this video.'); return; }
  if (info.captions) {
    const track = document.createElement('track');
    track.kind = 'captions'; track.label = 'English'; track.srclang = 'en'; track.src = info.captions;
    video.appendChild(track);
    if (video.textTracks[0]) video.textTracks[0].mode = settings.captions ? 'showing' : 'hidden';
  }
  const bigPlay = $('#big-play'), buffering = $('#buffering');
  const syncUI = () => {
    const dur = audio.duration || video.duration || info.duration || 0;
    const t = player.combined ? video.currentTime : audio.currentTime;
    if (!player.seeking) $('#seek').value = dur ? Math.round(t / dur * 1000) : 0;
    $('#time-label').textContent = fmtTime(t) + ' / ' + fmtTime(dur);
    const paused = player.combined ? video.paused : audio.paused;
    $('#btn-play').innerHTML = icon(paused ? 'play' : 'pause');
    bigPlay.classList.toggle('hidden', !paused);
    wrap.classList.toggle('paused', paused);
  };
  player.syncUI = syncUI;
  player.play = () => { video.play().catch(() => {}); if (!player.combined) audio.play().catch(() => {}); };
  player.pause = () => { video.pause(); audio.pause(); };
  player.toggle = () => { (player.combined ? video.paused : audio.paused) ? player.play() : player.pause(); };
  player.seekTo = t => { video.currentTime = t; if (!player.combined) audio.currentTime = t; syncUI(); };
  player.setQuality = h => {
    const q = pickQuality(info.videos, h);
    if (!q || (player.current && q.formatId === player.current.formatId)) return;
    const t = audio.currentTime, wasPaused = audio.paused;
    player.current = q; video.src = q.url; video.currentTime = t;
    video.playbackRate = settings.speed;
    if (!wasPaused) video.play().catch(() => {});
    toast('Quality: ' + q.height + 'p');
    renderQualityMenu();
  };
  // drift correction: audio is the clock, video follows
  player.syncTimer = setInterval(() => {
    if (!player || player.combined) return;
    if (!audio.paused && !video.paused && Math.abs(video.currentTime - audio.currentTime) > 0.35) {
      video.currentTime = audio.currentTime;
    }
    if (settings.sponsor && !audio.paused) {
      const seg = player.segments.find(s => audio.currentTime >= s.start && audio.currentTime < s.end - 0.4);
      if (seg) { player.seekTo(seg.end); toast('Skipped ' + seg.category + ' (SponsorBlock)'); }
    }
    syncUI();
  }, 400);
  video.addEventListener('waiting', () => buffering.classList.remove('hidden'));
  video.addEventListener('playing', () => buffering.classList.add('hidden'));
  audio.addEventListener('play', syncUI); audio.addEventListener('pause', syncUI);
  video.addEventListener('play', syncUI); video.addEventListener('pause', syncUI);
  audio.addEventListener('ended', () => { if (opts.onEnded) opts.onEnded(); });
  video.addEventListener('ended', () => { if (player && player.combined && opts.onEnded) opts.onEnded(); });
  bigPlay.onclick = () => player.toggle();
  video.onclick = () => player.toggle();
  video.ondblclick = () => toggleFullscreen();
  $('#btn-play').onclick = () => player.toggle();
  const seek = $('#seek');
  seek.oninput = () => { player.seeking = true; const dur = audio.duration || video.duration || 0; $('#time-label').textContent = fmtTime(seek.value / 1000 * dur) + ' / ' + fmtTime(dur); };
  seek.onchange = () => { const dur = audio.duration || video.duration || 0; player.seekTo(seek.value / 1000 * dur); player.seeking = false; };
  const vol = $('#vol'); vol.value = settings.volume;
  vol.oninput = () => { settings.volume = Number(vol.value); audio.volume = settings.volume; if (player.combined) video.volume = settings.volume; saveSettings(); };
  $('#btn-mute').onclick = () => { audio.muted = !audio.muted; video.muted = player.combined ? audio.muted : true; $('#btn-mute').innerHTML = icon(audio.muted ? 'volOff' : 'volUp'); };
  $('#btn-fs').onclick = toggleFullscreen;
  $('#btn-pip').onclick = () => { if (document.pictureInPictureElement) document.exitPictureInPicture(); else video.requestPictureInPicture().catch(() => toast('Picture-in-picture is not available here.')); };
  $('#btn-cc').onclick = () => {
    settings.captions = !settings.captions; saveSettings();
    if (video.textTracks[0]) video.textTracks[0].mode = settings.captions ? 'showing' : 'hidden';
    toast('Captions ' + (settings.captions ? 'on' : 'off'));
  };
  $('#btn-quality').onclick = e => { e.stopPropagation(); renderQualityMenu(); $('#quality-menu').classList.toggle('hidden'); $('#speed-menu').classList.add('hidden'); };
  $('#btn-speed').onclick = e => { e.stopPropagation(); renderSpeedMenu(); $('#speed-menu').classList.toggle('hidden'); $('#quality-menu').classList.add('hidden'); };
  document.addEventListener('click', () => { const q = $('#quality-menu'), s = $('#speed-menu'); if (q) q.classList.add('hidden'); if (s) s.classList.add('hidden'); });
  syncUI();
  player.play();
}
function renderQualityMenu() {
  const menu = $('#quality-menu'); if (!menu || !player) return;
  menu.innerHTML = '<h5>Quality</h5>' + player.info.videos.map(v =>
    '<button data-h="' + v.height + '" class="' + (player.current && v.height === player.current.height ? 'sel' : '') + '">' +
    v.height + 'p' + (v.fps && v.fps > 30 ? v.fps : '') + '<span>' + esc(v.vcodec) + '</span></button>').join('');
  menu.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); settings.quality = Number(b.dataset.h); saveSettings(); player.setQuality(settings.quality); menu.classList.add('hidden'); });
}
function renderSpeedMenu() {
  const menu = $('#speed-menu'); if (!menu || !player) return;
  menu.innerHTML = '<h5>Speed</h5>' + [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map(s =>
    '<button data-s="' + s + '" class="' + (settings.speed === s ? 'sel' : '') + '">' + (s === 1 ? 'Normal' : s + '×') + '</button>').join('');
  menu.querySelectorAll('button').forEach(b => b.onclick = e => {
    e.stopPropagation(); settings.speed = Number(b.dataset.s); saveSettings();
    player.audio.playbackRate = settings.speed; player.video.playbackRate = settings.speed;
    menu.classList.add('hidden'); toast('Speed: ' + settings.speed + '×');
  });
}
function toggleFullscreen() {
  const wrap = $('#player-wrap');
  if (document.fullscreenElement) document.exitFullscreen();
  else if (wrap) wrap.requestFullscreen().catch(() => {});
}
function playerHtml(shorts) {
  return '<div class="' + (shorts ? 'shorts-player' : 'player-wrap') + '" id="player-wrap">' +
    '<video id="player-video" playsinline poster=""></video><audio id="player-audio"></audio>' +
    '<div class="buffering hidden" id="buffering"><div class="spinner"></div></div>' +
    '<div class="big-play hidden" id="big-play"><span>' + icon('play') + '</span></div>' +
    '<div class="menu hidden" id="quality-menu"></div><div class="menu hidden" id="speed-menu"></div>' +
    '<div class="controls"><div class="seekrow"><input type="range" id="seek" min="0" max="1000" value="0"></div>' +
    '<div class="ctlrow"><button id="btn-play" title="Play / pause (Space)">' + icon('play') + '</button>' +
    '<button id="btn-mute" title="Mute (M)">' + icon('volUp') + '</button><input type="range" id="vol" min="0" max="1" step="0.05">' +
    '<span id="time-label">0:00 / 0:00</span><span class="spacer"></span>' +
    '<button id="btn-cc" title="Captions">' + icon('cc') + '</button>' +
    '<button id="btn-speed" title="Speed">' + icon('speed') + '</button>' +
    '<button id="btn-quality" title="Quality">' + icon('quality') + '</button>' +
    (shorts ? '' : '<button id="btn-pip" title="Picture in picture">' + icon('pip') + '</button>') +
    '<button id="btn-fs" title="Fullscreen (F)">' + icon('fullscreen') + '</button></div></div></div>';
}

/* ---------- watch page ---------- */
async function openWatch(item) {
  setNav(''); setChips(false); loading(); destroyPlayer();
  let info;
  try { info = await api(window.meetube.video(item.id)); }
  catch (e) { fail(e.message); return; }
  pushHistory(info);
  const subbed = isSubbed(info.channelId);
  const liked = inList('liked', info.id), saved = inList('saved', info.id);
  content.innerHTML =
    '<div class="watch" id="watch">' + playerHtml(false) +
    '<h1>' + esc(info.title) + '</h1>' +
    '<div class="subline">' + fmtViews(info.views) +
    (info.uploadDate ? ' • ' + esc(info.uploadDate.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3')) : '') + '</div>' +
    '<div class="watch-actions"><div class="chan-block">' +
    '<div class="avatar" id="chan-avatar">' + esc((info.channel || '?').trim().charAt(0).toUpperCase()) + '</div>' +
    '<div><div class="name" id="chan-name">' + esc(info.channel) + '</div><div class="sub">' + fmtViews(info.views) + '</div></div>' +
    '<button class="pill primary' + (subbed ? ' subbed' : '') + '" id="btn-sub">' + (subbed ? 'Subscribed ✓' : 'Subscribe') + '</button></div>' +
    '<button class="pill' + (liked ? ' on' : '') + '" id="btn-like">' + icon('thumbUp') + ' ' + fmtNum(info.likes) + '</button>' +
    (info.dislikes != null ? '<span class="pill" title="Return YouTube Dislike">' + icon('thumbDown') + ' ' + fmtNum(info.dislikes) + '</span>' : '') +
    '<button class="pill" id="btn-save">' + (saved ? 'Saved ✓' : icon('playlistAdd') + ' Save') + '</button>' +
    '<button class="pill" id="btn-download">' + icon('download') + ' Download</button>' +
    '<button class="pill" id="btn-share">' + icon('share') + ' Share</button></div>' +
    '<div class="comments-card" id="comments-card"><h4>Comments<span>tap to load</span></h4><div id="comments"></div></div>' +
    '<div class="desc"><div class="views">' + fmtViews(info.views) +
    (info.uploadDate ? ' · ' + esc(info.uploadDate.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3')) : '') +
    (info.segments && info.segments.length ? ' · SponsorBlock: ' + info.segments.length + ' segment(s) will be skipped' : '') +
    '</div>' + esc(info.description || 'No description.') + '</div>' +
    '<div class="upnext">Up next</div><div id="rail"><div class="spinner"></div></div></div>';
  content.scrollTop = 0;
  $('#player-video').poster = info.thumb;
  setupPlayer(info);
  const goChannel = () => openChannel(info.channelId, info.channel);
  $('#chan-avatar').onclick = goChannel; $('#chan-name').onclick = goChannel;
  $('#btn-sub').onclick = e => {
    const now = toggleSub(info.channelId, info.channel);
    e.target.textContent = now ? 'Subscribed ✓' : 'Subscribe';
    e.target.classList.toggle('subbed', now);
    toast(now ? 'Subscribed to ' + info.channel : 'Unsubscribed from ' + info.channel);
  };
  const slim = { id: info.id, title: info.title, channel: info.channel, channelId: info.channelId, thumb: info.thumb, duration: info.duration, views: info.views };
  $('#btn-like').onclick = e => { const now = toggleInList('liked', slim); e.target.classList.toggle('on', now); toast(now ? 'Added to Liked videos' : 'Removed from Liked'); };
  $('#btn-save').onclick = e => { const now = toggleInList('saved', slim); e.target.innerHTML = now ? 'Saved ✓' : icon('playlistAdd') + ' Save'; toast(now ? 'Saved to Watch later' : 'Removed from Watch later'); };
  $('#btn-share').onclick = () => {
    const url = 'https://www.youtube.com/watch?v=' + info.id;
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    toast('Link copied: ' + url);
  };
  $('#btn-download').onclick = () => startDownload(info);
  let commentsLoaded = false;
  $('#comments-card').onclick = async e => {
    if (commentsLoaded) return; commentsLoaded = true;
    $('#comments').innerHTML = '<p style="color:var(--muted)">Loading comments…</p>';
    try {
      const list = await api(window.meetube.comments(info.id));
      $('#comments').innerHTML = list.length ? list.map(c =>
        '<div class="comment">' + (c.avatar ? '<img src="' + esc(c.avatar) + '" alt="">' : '<img alt="">') +
        '<div><div class="who">' + esc(c.author) + '<span>' + esc(c.time) + (c.pinned ? ' · 📌 Pinned' : '') + '</span></div>' +
        '<p>' + esc(c.text) + '</p><div class="likes">' + icon('thumbUp') + ' ' + fmtNum(c.likes) + '</div></div></div>').join('')
        : '<p style="color:var(--muted)">No comments.</p>';
    } catch (err) { $('#comments').innerHTML = '<p style="color:var(--muted)">Could not load comments: ' + esc(err.message) + '</p>'; }
  };
  // up next: same channel first, then related search
  try {
    let rel = [];
    if (info.channelId) rel = await api(window.meetube.channel(info.channelId, 14)).catch(() => []);
    rel = rel.filter(v => v.id !== info.id);
    if (rel.length < 8) {
      const q = info.title.split(/\s+/).slice(0, 6).join(' ');
      const more = await api(window.meetube.search(q, 14)).catch(() => []);
      for (const m of more) if (m.id !== info.id && !rel.some(r => r.id === m.id)) rel.push(m);
    }
    const rail = $('#rail'); if (!rail) return;
    rail.innerHTML = '<div class="grid">' + rel.slice(0, 18).map(cardHtml).join('') + '</div>';
    bindCards(rail, rel.slice(0, 18));
  } catch (e) { const rail = $('#rail'); if (rail) rail.innerHTML = '<p style="color:var(--muted)">No recommendations.</p>'; }
}

/* ---------- downloads ---------- */
let downloads = store.get('downloads', []);
function saveDownloads() { store.set('downloads', downloads.slice(0, 100)); }
async function startDownload(info) {
  const entry = { id: info.id, title: info.title, channel: info.channel, thumb: info.thumb, pct: 0, status: 'downloading', file: '', at: Date.now() };
  downloads = downloads.filter(d => d.id !== info.id); downloads.unshift(entry); saveDownloads();
  toast('Downloading “' + info.title.slice(0, 60) + '” in ' + (settings.quality >= 2160 ? '4K' : settings.quality + 'p') + '…');
  try {
    const r = await api(window.meetube.download(info.id, settings.quality));
    entry.pct = 100; entry.status = 'done'; entry.file = r.file || '';
    toast('Download finished. Saved in Downloads\\MeeTube');
  } catch (e) {
    entry.status = 'failed'; entry.error = e.message;
    toast('Download failed: ' + e.message, 5000);
  }
  saveDownloads();
  if (currentView === 'downloads') loadDownloads();
}
function loadDownloads() {
  setNav('downloads'); setChips(false);
  let html = '<div class="page-title">Downloads</div>' +
    '<p style="margin:-8px 0 18px"><button class="pill" id="open-dl-folder">Open Downloads\\MeeTube folder</button></p>';
  if (!downloads.length) html += '<div class="empty">Nothing downloaded yet.<br>Use the Download button under any video — it saves in your chosen quality, up to 4K.</div>';
  html += downloads.map((d, i) =>
    '<div class="list-row"><img src="' + esc(d.thumb) + '" alt=""><div class="grow"><div class="t">' + esc(d.title) + '</div>' +
    '<div class="a">' + esc(d.channel) + ' · ' + (d.status === 'done' ? 'Done ✓' : d.status === 'failed' ? 'Failed: ' + esc(d.error || '') : 'Downloading ' + Math.round(d.pct) + '%') + '</div>' +
    (d.status === 'downloading' ? '<div class="progress"><div style="width:' + d.pct + '%"></div></div>' : '') + '</div>' +
    (d.status === 'done' && d.file ? '<button class="pill" data-show="' + i + '">Show file</button>' : '') +
    '<button class="pill" data-play="' + i + '">' + icon('play') + ' Play</button></div>').join('');
  content.innerHTML = html;
  $('#open-dl-folder').onclick = () => window.meetube.openDownloads();
  content.querySelectorAll('[data-show]').forEach(b => b.onclick = () => window.meetube.showFile(downloads[Number(b.dataset.show)].file));
  content.querySelectorAll('[data-play]').forEach(b => b.onclick = () => openWatch(downloads[Number(b.dataset.play)]));
}
if (window.meetube && window.meetube.onDownloadProgress) {
  window.meetube.onDownloadProgress(({ id, pct }) => {
    const d = downloads.find(x => x.id === id);
    if (d) { d.pct = pct; if (currentView === 'downloads') loadDownloads(); }
  });
}

/* ---------- shorts ---------- */
let shortsList = [], shortsIndex = 0;
async function loadShorts() {
  setNav('shorts'); setChips(false); loading(); destroyPlayer();
  try {
    shortsList = (await api(window.meetube.search('#shorts trending', 30)))
      .filter(v => !v.duration || v.duration <= 180);
    if (!shortsList.length) { content.innerHTML = '<div class="empty">No Shorts found.</div>'; return; }
    openShort(0);
  } catch (e) { fail(e.message); }
}
async function openShort(i) {
  shortsIndex = i;
  const item = shortsList[i]; if (!item) return;
  loading(); destroyPlayer();
  let info;
  try { info = await api(window.meetube.video(item.id)); }
  catch (e) { fail(e.message); return; }
  pushHistory(info);
  content.innerHTML = '<div class="shorts-stage">' + playerHtml(true) +
    '<div class="shorts-side"><h2>' + esc(info.title) + '</h2>' +
    '<div class="meta">' + esc(info.channel) + ' · ' + fmtViews(info.views) +
    (info.likes != null ? ' · ' + fmtNum(info.likes) + ' likes' : '') + '</div>' +
    '<button class="pill" id="short-prev">↑ Previous</button>' +
    '<button class="pill primary" id="short-next">↓ Next Short</button>' +
    '<button class="pill" id="short-open">Open full watch page</button>' +
    '<button class="pill" id="short-back">↻ Refresh Shorts</button></div></div>';
  setupPlayer(info, { height: 1080, onEnded: () => { if (shortsIndex + 1 < shortsList.length) openShort(shortsIndex + 1); } });
  $('#short-next').onclick = () => { if (shortsIndex + 1 < shortsList.length) openShort(shortsIndex + 1); else toast('No more Shorts loaded.'); };
  $('#short-prev').onclick = () => { if (shortsIndex > 0) openShort(shortsIndex - 1); };
  $('#short-open').onclick = () => openWatch(info);
  $('#short-back').onclick = loadShorts;
}

/* ---------- MeeTune (music) ---------- */
let musicQueue = [], musicIndex = -1;
const musicAudio = () => $('#music-audio');
function stopMusic() {
  const a = musicAudio(); if (a) { a.pause(); a.removeAttribute('src'); }
  $('#music-bar').classList.add('hidden'); musicIndex = -1;
}
async function loadMusic() {
  setNav('music'); setChips(false); loading(); destroyPlayer();
  try {
    const items = await api(window.meetube.search('top music hits official audio', 30));
    showMusicList('MeeTune', items);
  } catch (e) { fail(e.message); }
}
function showMusicList(title, items) {
  musicQueue = items;
  const top = items.slice(0, 3), rest = items.slice(3);
  content.innerHTML = '<div class="page-title">' + esc(title) + '</div>' +
    '<h3 style="font-size:21px;margin:4px 0 16px">Listen again</h3>' +
    '<div class="listen-grid">' + top.map((v, i) =>
      '<div class="listen-card" data-i="' + i + '"><img loading="lazy" src="' + esc(v.thumb) + '" alt="">' +
      '<div class="cap"><div class="t">' + esc(v.title) + '</div><div class="a">' + esc(v.channel) + '</div></div></div>').join('') + '</div>' +
    '<h3 style="font-size:21px;margin:26px 0 12px">Song mixes</h3>' +
    rest.map((v, j) => '<div class="song-row" data-i="' + (j + 3) + '"><img loading="lazy" src="' + esc(v.thumb) + '" alt="">' +
      '<div><div class="t">' + esc(v.title) + '</div><div class="a">' + esc(v.channel) +
      (v.views != null ? ' • ' + fmtViews(v.views) : '') + '</div></div>' +
      '<span class="d">' + esc(v.durationText || fmtTime(v.duration)) + '</span></div>').join('');
  content.querySelectorAll('.listen-card,.song-row').forEach(el => el.onclick = () => playSong(Number(el.dataset.i)));
  content.scrollTop = 0;
}
async function playSong(i) {
  const item = musicQueue[i]; if (!item) return;
  musicIndex = i; destroyPlayer();
  toast('Loading song…');
  try {
    const info = await api(window.meetube.video(item.id));
    const stream = info.audios.find(a => a.ext === 'm4a') || info.audios[0];
    if (!stream) { toast('No audio stream for this song.'); return; }
    const a = musicAudio();
    a.src = stream.url; a.volume = settings.volume;
    $('#music-cover').src = info.thumb;
    $('#music-title').textContent = info.title;
    $('#music-artist').textContent = info.channel;
    $('#music-bar').classList.remove('hidden');
    pushHistory(info);
    a.play().catch(() => {});
  } catch (e) { toast(e.message, 5000); }
}
function wireMusicBar() {
  const a = musicAudio();
  $('#music-prev').innerHTML = icon('prev');
  $('#music-play').innerHTML = icon('play');
  $('#music-next').innerHTML = icon('next');
  $('#music-close').innerHTML = icon('close');
  $('#music-play').onclick = () => { a.paused ? a.play() : a.pause(); };
  $('#music-next').onclick = () => { if (musicIndex + 1 < musicQueue.length) playSong(musicIndex + 1); };
  $('#music-prev').onclick = () => { if (musicIndex > 0) playSong(musicIndex - 1); };
  $('#music-close').onclick = stopMusic;
  a.addEventListener('play', () => { $('#music-play').innerHTML = icon('pause'); });
  a.addEventListener('pause', () => { $('#music-play').innerHTML = icon('play'); });
  a.addEventListener('ended', () => { if (musicIndex + 1 < musicQueue.length) playSong(musicIndex + 1); });
  a.addEventListener('timeupdate', () => {
    if (a.duration) $('#music-seek').value = Math.round(a.currentTime / a.duration * 1000);
    $('#music-time').textContent = fmtTime(a.currentTime) + ' / ' + fmtTime(a.duration);
  });
  $('#music-seek').onchange = e => { if (a.duration) a.currentTime = e.target.value / 1000 * a.duration; };
}

/* ---------- settings + updates ---------- */
let appInfo = { version: '?', arch: 'x64' };
let pendingUpdate = null;
async function loadSettings() {
  setNav('you'); setChips(false); destroyPlayer();
  content.innerHTML = '<div class="page-title">Settings</div>' +
    '<div class="settings-card"><h3>Playback</h3><p>Quality applies to videos and downloads. SponsorBlock skips sponsor and intro segments automatically.</p>' +
    '<div class="set-row"><span>Default quality</span><select id="set-quality">' +
    [360, 480, 720, 1080, 1440, 2160].map(h => '<option value="' + h + '"' + (settings.quality === h ? ' selected' : '') + '>' + (h === 2160 ? '2160p (4K)' : h + 'p') + '</option>').join('') +
    '</select></div>' +
    '<div class="set-row"><span>Cards per row</span><select id="set-cards">' +
    [1, 2, 3, 4, 5, 6].map(n => '<option value="' + n + '"' + (settings.cards === n ? ' selected' : '') + '>' + n + '</option>').join('') +
    '</select></div>' +
    '<div class="set-row"><span>SponsorBlock auto-skip</span><button class="switch' + (settings.sponsor ? ' on' : '') + '" id="set-sponsor"></button></div>' +
    '<div class="set-row"><span>Captions by default</span><button class="switch' + (settings.captions ? ' on' : '') + '" id="set-cc"></button></div></div>' +
    '<div class="settings-card"><h3>Updates</h3><p>MeeTube for Windows <b>' + esc(appInfo.version) + '</b> (' + esc(appInfo.arch) + '). ' +
    'Updates come from your GitHub repo <b>noman20071/meetube</b> and install <b>over</b> this version — ' +
    'no uninstall needed, and your history, subscriptions and settings stay.</p>' +
    '<p id="update-status"></p>' +
    '<button class="btn" id="btn-check-update">Check for updates</button> ' +
    '<button class="btn ghost" id="btn-update-engine">Update playback engine</button></div>' +
    '<div class="settings-card"><h3>About</h3><p>MeeTube for Windows is the desktop version of MeeTube, same as Android: ' +
    'same screens, same bottom tab bar, with three cards in a row on the long Windows screen. No ads, SponsorBlock, real dislike counts, downloads up to 4K, ' +
    'Shorts and MeeTune music. Not affiliated with YouTube or Google.</p></div>';
  $('#set-cards').onchange = e => { settings.cards = Number(e.target.value); saveSettings(); applyCards(); toast(settings.cards + ' cards in a row'); };
  $('#set-quality').onchange = e => { settings.quality = Number(e.target.value); saveSettings(); toast('Default quality: ' + settings.quality + 'p'); };
  $('#set-sponsor').onclick = e => { settings.sponsor = !settings.sponsor; saveSettings(); e.target.classList.toggle('on', settings.sponsor); };
  $('#set-cc').onclick = e => { settings.captions = !settings.captions; saveSettings(); e.target.classList.toggle('on', settings.captions); };
  $('#btn-check-update').onclick = () => checkUpdate(true);
  $('#btn-update-engine').onclick = async e => {
    e.target.disabled = true; e.target.textContent = 'Updating engine…';
    try { await api(window.meetube.updateEngine()); toast('Playback engine updated.'); }
    catch (err) { toast('Engine update failed: ' + err.message, 5000); }
    e.target.disabled = false; e.target.textContent = 'Update playback engine';
  };
  if (pendingUpdate) showUpdateStatus();
}
function showUpdateStatus() {
  const el = $('#update-status'); if (!el || !pendingUpdate) return;
  el.innerHTML = 'Version <b>' + esc(pendingUpdate.version) + '</b> is available. It will install over ' + esc(appInfo.version) + ' — no uninstall, nothing lost.<br><br>' +
    '<button class="btn" id="btn-install-update">Download and update now</button> <span id="update-pct"></span>';
  $('#btn-install-update').onclick = async e => {
    e.target.disabled = true; e.target.textContent = 'Downloading update…';
    try { await api(window.meetube.installUpdate(pendingUpdate.url)); toast('Installing update — MeeTube will reopen.'); }
    catch (err) { toast('Update failed: ' + err.message, 6000); e.target.disabled = false; e.target.textContent = 'Download and update now'; }
  };
}
async function checkUpdate(manual) {
  try {
    const r = await api(window.meetube.checkUpdate());
    if (r.update) {
      pendingUpdate = r;
      const pill = $('#update-pill');
      pill.textContent = '⬆ Update to ' + r.version + ' available';
      pill.classList.remove('hidden');
      pill.onclick = loadSettings;
      showUpdateStatus();
      if (manual) toast('Update ' + r.version + ' is available.');
    } else if (manual) {
      toast('You are on the latest version (' + appInfo.version + ').');
      const el = $('#update-status'); if (el) el.textContent = 'You are on the latest version.';
    }
  } catch (e) { if (manual) toast('Could not check for updates: ' + e.message, 5000); }
}
if (window.meetube && window.meetube.onUpdateProgress) {
  window.meetube.onUpdateProgress(pct => { const el = $('#update-pct'); if (el) el.textContent = pct + '%'; });
}

/* ---------- wiring ---------- */
document.querySelectorAll('#tabbar button').forEach(b => b.onclick = () => {
  destroyPlayer();
  ({ home: loadHome, shorts: loadShorts, search: loadSearch, downloads: loadDownloads, you: loadYou }[b.dataset.view] || loadHome)();
});
let musicMode = false;
$('#brand').onclick = () => {
  destroyPlayer();
  musicMode = !musicMode;
  if (musicMode) loadMusic(); else loadHome();
};
$('#cast-btn').onclick = () => toast('Cast is not available in the Windows version yet.');
$('#top-search-btn').onclick = () => { destroyPlayer(); loadSearch(); };
document.addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
  if (!player) return;
  if (e.code === 'Space' || e.key === 'k') { e.preventDefault(); player.toggle(); }
  else if (e.key === 'ArrowRight') player.seekTo(player.audio.currentTime + 10);
  else if (e.key === 'ArrowLeft') player.seekTo(Math.max(0, player.audio.currentTime - 10));
  else if (e.key === 'f') toggleFullscreen();
  else if (e.key === 'm') { const b = $('#btn-mute'); if (b) b.click(); }
});
(async function init() {
  applyCards(); wireMusicBar();
  try {
    appInfo = await api(window.meetube.appInfo());
  } catch (e) {}
  loadHome();
  setTimeout(() => checkUpdate(false), 4000);
})();
