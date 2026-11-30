# 桌面 / 手机封装的交接说明

现在**没有**做原生封装，用的是 PWA 安装。这份文档说明「如果以后要做，路怎么走」，以及代码里为此保留了什么。

## 已经为封装准备好的三件事

这三条是当初的刻意选择，不是巧合：

1. **`vite.config.ts` 里 `base: './'`** —— 产物用相对路径，被塞进 `file://` 或 `tauri://` 这类自定义协议里也能正确加载资源。
2. **HashRouter 而不是 BrowserRouter** —— 路由是 `#/tree` 这种形式，不需要服务端 rewrite，任何静态容器都能跑。
3. **数据全在浏览器本地**（IndexedDB / localStorage 兜底）—— 没有后端依赖，封装层不需要处理网络与鉴权。

`dist/` 就是一个纯静态目录（约 2.6 MB，含 SW），任何 WebView 容器把入口指向 `dist/index.html` 即可。

## 路线 A：Tauri 2（体积小，需要 Rust）

- 前置：安装 Rust 工具链（`rustup`）、Visual Studio Build Tools（C++ 桌面开发）。
- 步骤：`npm create tauri-app@latest` 建壳 → 把 `frontendDist` 指向 `../dist`、`devUrl` 指向 `http://localhost:5173` → `npm run tauri build`。
- 预期收益：Windows 安装包大约 3–6 MB（复用系统 WebView2），可离线、可开机自启、可读写本地文件。
- 需要额外处理：PWA 的 Service Worker 在 Tauri 里意义不大，可以关掉（`vite-plugin-pwa` 的 `disable` 或用环境变量区分）。

> 本机没有 Rust，这条路线**没有验证过**，只写了配置要点。

## 路线 B：Electron（不用 Rust，体积大）

- 前置：无，`npm i -D electron electron-builder`。
- 步骤：主进程 `win.loadFile('dist/index.html')`，或起一个本地 http 服务再 `loadURL`（用 http 时 SW 才能生效）。
- 代价：安装包 80–150 MB，内存占用更高。

## 路线 C：手机原生壳

- Android：Capacitor（`npx cap add android`），把 `webDir` 指向 `dist`。
- iOS：同样用 Capacitor，但需要 macOS + Xcode 才能编译。
- 也可以什么都做：手机浏览器「添加到主屏幕」，体验已经很接近原生（全屏、离线、图标）。

## 做之前先想清楚值不值

这个工具的全部能力（读写本地数据、离线、全屏）PWA 已经能提供。原生封装真正多出来的，只有：开机自启、系统级提醒（复习到期的通知）、以及访问工作目录里导出文件更方便。

其中「复习提醒」是唯一有真实价值的增量——但那需要常驻进程或系统通知权限，Electron / Tauri 都要额外写代码。如果只是想要提醒，用手机日历或系统的「添加到主屏幕 + 每天固定时间打开」成本更低。
