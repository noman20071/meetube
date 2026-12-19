# MeeTube for Windows (x64)

Wide-screen desktop version of MeeTube. It lives in this `windows/`
folder on the **main** branch, next to the Android app — there is no
separate branch to keep in sync.

## UI, made for a long screen

- Left sidebar (Home, Shorts, Subscriptions, MeeTune, History,
  Library, Downloads, Settings) instead of the phone bottom tab bar
- Search centred in the top bar, category chips under it
- Home / search / channel video grid that fills the full width
  (3–5 columns depending on window size)
- Watch page: player on the left, "Up next" rail on the right,
  theater mode, picture-in-picture, fullscreen
- Shorts in a 9:16 stage with Next/Previous, MeeTune music with a
  bottom player bar that keeps playing while you browse

## Features

No ads (separate video + audio streams, synced, up to 4K),
SponsorBlock auto-skip, Return YouTube Dislike counts, captions,
quality/speed/volume controls, comments on demand, local
subscriptions / history / liked / watch-later, downloads up to 4K
into `Downloads\MeeTube`, keyboard shortcuts (Space/K, ←/→, F, M).

Playback/search use the bundled `yt-dlp.exe` (+ `ffmpeg.exe` for
download merging). Settings → "Update playback engine" refreshes
yt-dlp in the user data folder without reinstalling the app.

## Updates — always in place, never uninstall

Releases are published automatically by
`.github/workflows/windows.yml`:

- push under `windows/` → new Windows release
- Android `versionName` on main changes → new Windows release
  (notes record "Based on MeeTube Android X.Y.Z")
- daily schedule re-checks the same thing
- manual workflow run always releases

Each release is tagged `windows-vX.Y.Z` with one asset,
`MeeTube-Windows-x64-Setup.exe`. The installed app checks these
releases on startup and in Settings, downloads the installer and
runs it silently. It installs **over** the previous version because
these identity values never change:

- `appId`: `com.meetube.windows`
- NSIS `guid`: `8f4c2a91-6d3e-4b7a-9c15-2e5a7d90b641`
- product name `MeeTube`, per-user install, fixed install folder
- `deleteAppDataOnUninstall: false`; user data in
  `%APPDATA%\MeeTube` survives every update

Do not change any of those, or updates would install side-by-side.

Note: Android code changes do not turn into Windows features by
themselves — the Windows UI is its own implementation in
`windows/src/`. The automation keeps the Windows release current
with main (version, fresh playback engine); new Android features
are ported into `windows/src/` as Windows work.

## Build locally

```powershell
cd windows
# put yt-dlp.exe and ffmpeg.exe in windows\bin\
npm ci
npm run dist   # -> dist\MeeTube-Windows-x64-Setup.exe
```
