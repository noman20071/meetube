'use strict';
const $ = s => document.querySelector(s);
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
    '<div class="you-head"><div class="avatar">👤</div><h2>Sign in</h2></div>' +
    '<div class="you-pills"><button id="you-accounts">Accounts</button><button id="you-settings">Settings</button></div>' +
    '<div class="you-sec">History <span class="chev">›</span></div>' +
    '<div class="tile-grid">' + tile('▦', 'Subscriptions', 'subs') + tile('⬇', 'Downloads', 'downloads') +
    tile('◷', 'Watch later', 'library') + tile('👍', 'Liked videos', 'library') + '</div>' +
    '<div class="you-sec">Library</div>' +
    '<div class="tile-grid">' + tile('▤', 'Playlists', 'library') + tile('▶', 'My videos', 'history') +
    tile('♥', 'MeeTune', 'music') + tile('⚡', 'Shorts', 'shorts') + '</div>' +
    '<div class="you-sec">Explore</div>' +
    '<div class="tile-grid">' + tile('🧒', 'Kids', 'explore:Kids') + tile('🏆', 'Sports', 'explore:Sports') +
    tile('📡', 'Live', 'explore:Live') + tile('🎮', 'Gaming', 'explore:Gaming') +
    tile('📰', 'News', 'explore:News') + tile('♪', 'Music', 'music') + '</div></div>';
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
      '<div class="sub-item" data-all="1"><div class="avatar">▦</div><div class="n">All</div></div>' +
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
    $('#btn-play').textContent = paused ? '▶' : '⏸';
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
  $('#btn-mute').onclick = () => { audio.muted = !audio.muted; video.muted = player.combined ? audio.muted : true; $('#btn-mute').textContent = audio.muted ? '🔇' : '🔊'; };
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
    '<div class="big-play hidden" id="big-play"><span>▶</span></div>' +
    '<div class="menu hidden" id="quality-menu"></div><div class="menu hidden" id="speed-menu"></div>' +
    '<div class="controls"><div class="seekrow"><input type="range" id="seek" min="0" max="1000" value="0"></div>' +
    '<div class="ctlrow"><button id="btn-play" title="Play / pause (Space)">▶</button>' +
    '<button id="btn-mute" title="Mute (M)">🔊</button><input type="range" id="vol" min="0" max="1" step="0.05">' +
    '<span id="time-label">0:00 / 0:00</span><span class="spacer"></span>' +
    '<button id="btn-cc" title="Captions">CC</button>' +
    '<button id="btn-speed" title="Speed">1×</button>' +
    '<button id="btn-quality" title="Quality">⚙</button>' +
    (shorts ? '' : '<button id="btn-pip" title="Picture in picture">⧉</button>') +
    '<button id="btn-fs" title="Fullscreen (F)">⛶</button></div></div></div>';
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
    '<button class="pill' + (liked ? ' on' : '') + '" id="btn-like">👍 ' + fmtNum(info.likes) + '</button>' +
    (info.dislikes != null ? '<span class="pill" title="Return YouTube Dislike">👎 ' + fmtNum(info.dislikes) + '</span>' : '') +
    '<button class="pill" id="btn-save">' + (saved ? 'Saved ✓' : '＋ Save') + '</button>' +
    '<button class="pill" id="btn-download">⬇ Download</button>' +
    '<button class="pill" id="btn-share">↗ Share</button></div>' +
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
  $('#btn-save').onclick = e => { const now = toggleInList('saved', slim); e.target.textContent = now ? 'Saved ✓' : '＋ Save'; toast(now ? 'Saved to Watch later' : 'Removed from Watch later'); };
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
        '<p>' + esc(c.text) + '</p><div class="likes">👍 ' + fmtNum(c.likes) + '</div></div></div>').join('')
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
    '<button class="pill" data-play="' + i + '">▶ Play</button></div>').join('');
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
    (info.likes != null ? ' · 👍 ' + fmtNum(info.likes) : '') + '</div>' +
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
  $('#music-play').onclick = () => { a.paused ? a.play() : a.pause(); };
  $('#music-next').onclick = () => { if (musicIndex + 1 < musicQueue.length) playSong(musicIndex + 1); };
  $('#music-prev').onclick = () => { if (musicIndex > 0) playSong(musicIndex - 1); };
  $('#music-close').onclick = stopMusic;
  a.addEventListener('play', () => { $('#music-play').textContent = '⏸'; });
  a.addEventListener('pause', () => { $('#music-play').textContent = '▶'; });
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
