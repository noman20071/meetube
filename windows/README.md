# MeeTube for Windows (x64)

Wide-screen desktop version of MeeTube. It lives in this `windows/`
folder on the **main** branch, next to the Android app — there is no
separate branch to keep in sync.

## UI — same as Android, three cards in a row

The Windows UI matches the Android app as it is: black background,
logo in a glass circle top-left (tap it for MeeTune, like Android),
cast/search top-right, category chips, floating glass bottom tab bar
(Home, Shorts, Search, Subscriptions, You), You page with
Accounts/Settings, History, Library and Explore tiles, watch page
with actions, comments card and Up next below the player.

The only Windows adaptation: **exactly three cards in a row** on the
long screen (Home, Search, Subscriptions, Channel, Up next).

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
