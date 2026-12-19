'use strict';
const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const { spawn } = require('child_process');
const engine = require('./engine');

/* Update identity — NEVER change these. They are what make a newer
   MeeTube-Windows-x64-Setup.exe install OVER the previous version
   (same appId + NSIS guid in package.json, same product name,
   same per-user install folder) instead of side-by-side, and user
   data in %APPDATA%\MeeTube survives every update. */
const UPDATE_REPO = 'noman20071/meetube';
const UPDATE_ASSET = 'MeeTube-Windows-x64-Setup.exe';
const UPDATE_TAG_PREFIX = 'windows-v';

app.setName('MeeTube');
let win = null;

function binDir() {
  return app.isPackaged ? path.join(process.resourcesPath, 'bin') : path.join(__dirname, '..', 'bin');
}
function userBinDir() { return path.join(app.getPath('userData'), 'bin'); }
function pickBinary(name) {
  const userCopy = path.join(userBinDir(), name);
  if (fs.existsSync(userCopy)) return userCopy;
  const bundled = path.join(binDir(), name);
  if (fs.existsSync(bundled)) return bundled;
  return name.replace(/\.exe$/, '');
}
function configureEngine() {
  engine.configure({ ytDlp: pickBinary('yt-dlp.exe'), ffmpeg: pickBinary('ffmpeg.exe') });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1600, height: 920, minWidth: 1024, minHeight: 640,
    backgroundColor: '#0f0f12', autoHideMenuBar: true,
    title: 'MeeTube',
    icon: path.join(__dirname, '..', 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  configureEngine();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

const wrap = fn => async (_e, ...args) => {
  try { return { ok: true, data: await fn(...args) }; }
  catch (err) { return { ok: false, error: String(err && err.message || err) }; }
};

ipcMain.handle('search', wrap((q, limit) => engine.search(q, limit)));
ipcMain.handle('channel', wrap((id, limit) => engine.channelVideos(id, limit)));
ipcMain.handle('video', wrap(async (id) => {
  const [info, segments, dislikes] = await Promise.all([
    engine.videoInfo(id), engine.sponsorSegments(id), engine.dislikeCount(id)
  ]);
  info.segments = segments; info.dislikes = dislikes;
  return info;
}));
ipcMain.handle('comments', wrap(id => engine.comments(id)));
ipcMain.handle('app-info', wrap(() => ({
  version: app.getVersion(), platform: process.platform, arch: process.arch,
  downloadsDir: path.join(app.getPath('downloads'), 'MeeTube')
})));
ipcMain.handle('download', wrap(async (id, height) => {
  const dir = path.join(app.getPath('downloads'), 'MeeTube');
  return engine.download(id, height, dir, pct => {
    if (win) win.webContents.send('download-progress', { id, pct });
  });
}));
ipcMain.handle('open-downloads', wrap(() => shell.openPath(path.join(app.getPath('downloads'), 'MeeTube'))));
ipcMain.handle('show-file', wrap(file => { if (file) shell.showItemInFolder(file); return true; }));
ipcMain.handle('open-external', wrap(url => shell.openExternal(url)));

/* ---- in-place updates from the original repo's releases ---- */
function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'MeeTube-Windows', Accept: 'application/vnd.github+json' } }, res => {
      let data = '';
      res.on('data', d => { data += d; });
      res.on('end', () => { try { resolve(JSON.parse(data)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}
function cmpVer(a, b) {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) { if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); }
  return 0;
}
ipcMain.handle('check-update', wrap(async () => {
  const releases = await fetchJson('https://api.github.com/repos/' + UPDATE_REPO + '/releases?per_page=30');
  if (!Array.isArray(releases)) return { update: false };
  for (const r of releases) {
    if (!r.tag_name || !r.tag_name.startsWith(UPDATE_TAG_PREFIX)) continue;
    const asset = (r.assets || []).find(a => a.name === UPDATE_ASSET);
    if (!asset) continue;
    const version = r.tag_name.slice(UPDATE_TAG_PREFIX.length);
    if (cmpVer(version, app.getVersion()) > 0) {
      return { update: true, version, url: asset.browser_download_url, notes: (r.body || '').slice(0, 600) };
    }
    return { update: false, version: app.getVersion() };
  }
  return { update: false, version: app.getVersion() };
}));
ipcMain.handle('install-update', wrap(async (url) => {
  const dest = path.join(app.getPath('temp'), UPDATE_ASSET);
  await new Promise((resolve, reject) => {
    const get = (u, hops) => {
      https.get(u, { headers: { 'User-Agent': 'MeeTube-Windows' } }, res => {
        if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && hops < 6) {
          res.resume(); get(res.headers.location, hops + 1); return;
        }
        if (res.statusCode !== 200) { reject(new Error('Update download failed (' + res.statusCode + ').')); return; }
        const total = Number(res.headers['content-length'] || 0);
        let done = 0;
        const file = fs.createWriteStream(dest);
        res.on('data', d => {
          done += d.length;
          if (win && total) win.webContents.send('update-progress', Math.round(done / total * 100));
        });
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
        file.on('error', reject);
      }).on('error', reject);
    };
    get(url, 0);
  });
  // Same appId/guid/install folder: this installer upgrades in place.
  // /S = silent, then relaunch is handled by the installer's run-after-finish.
  const child = spawn(dest, ['/S'], { detached: true, stdio: 'ignore' });
  child.unref();
  setTimeout(() => app.quit(), 600);
  return { started: true };
}));

/* ---- playback-engine self update (yt-dlp), stored in user data ---- */
ipcMain.handle('update-engine', wrap(async () => {
  fs.mkdirSync(userBinDir(), { recursive: true });
  const dest = path.join(userBinDir(), 'yt-dlp.exe');
  const tmp = dest + '.download';
  await new Promise((resolve, reject) => {
    const get = (u, hops) => {
      https.get(u, { headers: { 'User-Agent': 'MeeTube-Windows' } }, res => {
        if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && hops < 6) {
          res.resume(); get(res.headers.location, hops + 1); return;
        }
        if (res.statusCode !== 200) { reject(new Error('Engine download failed (' + res.statusCode + ').')); return; }
        const file = fs.createWriteStream(tmp);
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
        file.on('error', reject);
      }).on('error', reject);
    };
    get('https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe', 0);
  });
  fs.renameSync(tmp, dest);
  configureEngine();
  return { updated: true };
}));
