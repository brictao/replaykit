# ReplayKit

[Open ReplayKit](https://brictao.github.io/replaykit/)

Create Steam Replay cards, a yearbook or a screenshot collage in English, 简体中文, 繁體中文 or 日本語. App and game names keep their original spelling. Sample games and statistics are fictional.

## GitHub Pages

Paste a public Steam profile URL, Replay URL or SteamID64. The browser sends the profile name or numeric ID to ReplayKit’s Cloudflare Worker for public profile and yearly Steam lookups. No Steam credentials are needed. Private reports cannot be read. The Worker does not persist reports. The app fetches covers from Steam and renders posters in the browser.

As a fallback, save the English version of a public Steam Replay for each year as HTML only (Ctrl+S or ⌘S), then select up to five HTML files together. Use the same Steam account, one file per year, 2022 to 2026. The parser expects the original embedded Replay data. Saved files stay in your browser. Game covers are requested directly from Steam's CDN by app ID. The screenshot editor processes images locally and also works with private reports.

## Local

For direct Steam link imports, download the source and run `node server.mjs` with Node.js 22 or newer in the project folder. On macOS you can also use `Start ReplayKit.command`. Open `http://127.0.0.1:41739/` and paste a public Steam profile, shared Replay URL or SteamID64. No Steam credentials needed. The server listens on loopback only. GitHub Pages does not run this server.

本地链接导入：下载源码，安装 Node.js 22 或更新版，在项目目录运行 `node server.mjs`，打开 `http://127.0.0.1:41739/`。仅查询公开年报。截图和年报原文件请勿提交到仓库。

「≈」 marks estimated playtime. Reports may be missing if visibility or the Steam page structure changes. Only the selected years count. ReplayKit is independent of Valve and Steam.
