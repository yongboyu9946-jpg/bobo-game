# BOBO · 星辰彼岸 — V9.0

[在 GitHub Pages 游玩](https://yongboyu9946-jpg.github.io/bobo-game/)

BOBO 消失的第七夜，从宅邸里的线索找寻答案。

- 电脑：WASD 移动，拖动观察，E 或点击调查，J 打开档案。
- 手机：左侧摇杆移动，拖动屏幕转动视角，右侧按钮调查。
- 点击「进入宅邸」后播放音乐与普通话配音，可随时静音。剧情保留中文字幕。

场景模型、贴图和音频从本仓库加载。参见 [资源来源与授权](ASSET-LICENSES.md)。

本地预览：在仓库目录运行 `python -m http.server 8787`，访问 `http://localhost:8787/`。不支持直接用 `file://` 打开。

自动浏览器测试（需 Playwright + Chromium）：`python tests/smoke.py http://localhost:8787/`。
