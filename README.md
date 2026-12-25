# Foli

**[进入 Foli ↗](https://folivora0707.github.io/)**

个人创作空间 · v0.1.0 初见

点击街边建筑或左上角的手柄探索城镇。手机竖屏可以左右滑动。城门通往启程之丘。

## 本地开发

在仓库根目录运行 `python3 -m http.server 3000 --bind 127.0.0.1`。站点使用原生 ES 模块，无需构建。用 Node 22 或更新版本运行 `node tests/site.mjs`。另开终端可检查已启动的站点。

```sh
node tests/site.mjs http://127.0.0.1:3000/
python3 tests/browser.py http://127.0.0.1:3000/
```

第二条是浏览器交互测试，需要 Python Playwright 和 Chromium。端口已占用时，将启动命令和测试地址改为相同的空闲端口。

[开发指南](AGENTS.md) · [主题接口](docs/theme-development.md) · [版本记录](CHANGELOG.md)
