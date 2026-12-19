'use strict';
/* MeeTube Windows engine: wraps the bundled yt-dlp binary.
   Search / home / channel use flat extraction (fast).
   Playback uses separate video + audio progressive streams, synced
   by the renderer, so quality goes up to 4K with no ads. */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const https = require('https');

let ytDlpPath = 'yt-dlp';
let ffmpegPath = 'ffmpeg';
function configure(opts) {
  if (opts && opts.ytDlp && fs.existsSync(opts.ytDlp)) ytDlpPath = opts.ytDlp;
  if (opts && opts.ffmpeg && fs.existsSync(opts.ffmpeg)) ffmpegPath = opts.ffmpeg;
}
function paths() { return { ytDlpPath, ffmpegPath }; }

function run(args, timeoutMs) {
  return new Promise((resolve, reject) => {
    const p = spawn(ytDlpPath, args, { windowsHide: true });
    let out = '', err = '';
    const timer = setTimeout(() => { try { p.kill(); } catch (e) {} reject(new Error('Timed out talking to YouTube. Check your connection and try again.')); }, timeoutMs || 60000);
    p.stdout.on('data', d => { out += d; });
    p.stderr.on('data', d => { err += d; });
    p.on('error', e => { clearTimeout(timer); reject(new Error('Playback engine could not start: ' + e.message)); });
    p.on('close', code => {
      clearTimeout(timer);
      if (code === 0 || out.trim()) resolve(out);
      else reject(new Error(cleanErr(err) || 'YouTube request failed.'));
    });
  });
}
function cleanErr(err) {
  const lines = String(err || '').split('\n').filter(l => /ERROR/i.test(l));
  return lines.length ? lines[lines.length - 1].replace(/^ERROR:\s*/i, '').slice(0, 300) : '';
}

function thumb(id, thumbs) {
  if (thumbs && thumbs.length) {
    const sorted = thumbs.filter(t => t.url).sort((a, b) => (b.width || 0) - (a.width || 0));
    if (sorted.length) return sorted[0].url;
  }
  return id ? 'https://i.ytimg.com/vi/' + id + '/hq720.jpg' : '';
}
function normEntry(e) {
  if (!e || !e.id) return null;
  return {
    id: e.id,
    title: e.title || '(untitled)',
    channel: e.channel || e.uploader || '',
    channelId: e.channel_id || '',
    channelUrl: e.channel_url || e.uploader_url || '',
    duration: e.duration || null,
    durationText: e.duration_string || '',
    views: e.view_count != null ? e.view_count : null,
    live: e.live_status === 'is_live' || !!e.is_live,
    thumb: thumb(e.id, e.thumbnails),
    published: e.upload_date || null
  };
}
async function flatList(target, limit) {
  const out = await run(['--no-warnings', '--flat-playlist', '--dump-json', '--playlist-end', String(limit || 30), target], 90000);
  const items = [];
  for (const line of out.split('\n')) {
    if (!line.trim()) continue;
    try { const n = normEntry(JSON.parse(line)); if (n) items.push(n); } catch (e) {}
  }
  return items;
}
function search(query, limit) { return flatList('ytsearch' + (limit || 30) + ':' + query, limit || 30); }
function channelVideos(channelIdOrUrl, limit) {
  const url = /^UC[\w-]{20,}$/.test(channelIdOrUrl)
    ? 'https://www.youtube.com/channel/' + channelIdOrUrl + '/videos'
    : String(channelIdOrUrl).replace(/\/?$/, '') + '/videos';
  return flatList(url, limit || 30);
}

async function videoInfo(id) {
  const out = await run(['--no-warnings', '-J', 'https://www.youtube.com/watch?v=' + id], 90000);
  const d = JSON.parse(out);
  const formats = (d.formats || []).filter(f => f.url && f.protocol === 'https');
  const videos = formats
    .filter(f => f.vcodec && f.vcodec !== 'none' && (!f.acodec || f.acodec === 'none') && f.height)
    .map(f => ({ formatId: f.format_id, height: f.height, fps: f.fps || null, ext: f.ext, vcodec: String(f.vcodec).split('.')[0], url: f.url, tbr: f.tbr || 0 }))
    .sort((a, b) => b.height - a.height || b.tbr - a.tbr);
  // one entry per height, prefer avc1 for compatibility up to 1080p
  const byHeight = [];
  for (const v of videos) {
    const i = byHeight.findIndex(x => x.height === v.height);
    if (i === -1) byHeight.push(v);
    else if (v.height <= 1080 && v.vcodec === 'avc1' && byHeight[i].vcodec !== 'avc1') byHeight[i] = v;
  }
  const audios = formats
    .filter(f => f.acodec && f.acodec !== 'none' && (!f.vcodec || f.vcodec === 'none'))
    .map(f => ({ formatId: f.format_id, ext: f.ext, acodec: String(f.acodec).split('.')[0], url: f.url, abr: f.abr || 0 }))
    .sort((a, b) => b.abr - a.abr);
  const combined = formats.filter(f => f.vcodec && f.vcodec !== 'none' && f.acodec && f.acodec !== 'none' && f.height)
    .map(f => ({ formatId: f.format_id, height: f.height, ext: f.ext, url: f.url }))
    .sort((a, b) => b.height - a.height);
  let captions = null;
  const subs = d.subtitles || {};
  const auto = d.automatic_captions || {};
  const pick = (obj) => {
    for (const lang of ['en', 'en-US', 'en-GB']) {
      const list = obj[lang];
      if (list) { const v = list.find(s => s.ext === 'vtt'); if (v) return v.url; }
    }
    return null;
  };
  captions = pick(subs) || pick(auto);
  return {
    id: d.id, title: d.title, channel: d.channel || d.uploader || '',
    channelId: d.channel_id || '', channelUrl: d.channel_url || '',
    duration: d.duration || null, views: d.view_count != null ? d.view_count : null,
    likes: d.like_count != null ? d.like_count : null,
    description: (d.description || '').slice(0, 4000),
    uploadDate: d.upload_date || null, live: !!d.is_live,
    thumb: thumb(d.id, d.thumbnails),
    videos: byHeight, audios, combined, captions
  };
}

function fetchJson(url) {
  return new Promise((resolve) => {
    const req = https.get(url, { headers: { 'User-Agent': 'MeeTube-Windows' } }, res => {
      let data = '';
      res.on('data', d => { data += d; });
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { resolve(null); } });
    });
    req.on('error', () => resolve(null));
    req.setTimeout(8000, () => { req.destroy(); resolve(null); });
  });
}
async function sponsorSegments(id) {
  const d = await fetchJson('https://sponsor.ajay.app/api/skipSegments?videoID=' + encodeURIComponent(id) + '&categories=%5B%22sponsor%22%2C%22selfpromo%22%2C%22interaction%22%2C%22intro%22%2C%22outro%22%5D');
  if (!Array.isArray(d)) return [];
  return d.filter(s => s.segment).map(s => ({ start: s.segment[0], end: s.segment[1], category: s.category }));
}
async function dislikeCount(id) {
  const d = await fetchJson('https://returnyoutubedislikeapi.com/votes?videoId=' + encodeURIComponent(id));
  return d && typeof d.dislikes === 'number' ? d.dislikes : null;
}
async function comments(id) {
  const out = await run(['--no-warnings', '--skip-download', '--write-comments',
    '--extractor-args', 'youtube:max_comments=40,all,40,0', '-J',
    'https://www.youtube.com/watch?v=' + id], 120000);
  const d = JSON.parse(out);
  return (d.comments || []).slice(0, 40).map(c => ({
    author: c.author || '', text: (c.text || '').slice(0, 1000),
    likes: c.like_count || 0, time: c.time_text || '', pinned: !!c.is_pinned,
    avatar: c.author_thumbnail || ''
  }));
}

function download(id, height, destDir, onProgress) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(destDir, { recursive: true });
    const fmt = height
      ? 'bestvideo[height<=' + height + ']+bestaudio/best[height<=' + height + ']/best'
      : 'bestvideo+bestaudio/best';
    const args = ['--no-warnings', '--newline', '--progress', '-f', fmt,
      '--merge-output-format', 'mp4',
      '-o', path.join(destDir, '%(title).120s [%(id)s].%(ext)s')];
    if (ffmpegPath && ffmpegPath !== 'ffmpeg') args.push('--ffmpeg-location', ffmpegPath);
    args.push('https://www.youtube.com/watch?v=' + id);
    const p = spawn(ytDlpPath, args, { windowsHide: true });
    let lastFile = '', err = '';
    const handle = (buf) => {
      for (const line of String(buf).split(/\r?\n/)) {
        const m = line.match(/\[download\]\s+([\d.]+)%/);
        if (m && onProgress) onProgress(parseFloat(m[1]));
        const dest = line.match(/\[download\] Destination:\s+(.+)/) || line.match(/\[Merger\] Merging formats into "(.+)"/);
        if (dest) lastFile = dest[1].trim();
        if (/ERROR/i.test(line)) err = line;
      }
    };
    p.stdout.on('data', handle);
    p.stderr.on('data', d => { err += d; handle(d); });
    p.on('error', reject);
    p.on('close', code => {
      if (code === 0) resolve({ file: lastFile });
      else reject(new Error(cleanErr(err) || 'Download failed.'));
    });
  });
}

module.exports = { configure, paths, search, channelVideos, flatList, videoInfo, sponsorSegments, dislikeCount, comments, download };
