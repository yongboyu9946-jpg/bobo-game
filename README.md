# BOBO V11.0 · Beyond the Stars | 星辰彼岸

[游玩 GitHub Pages](https://yongboyu9946-jpg.github.io/bobo-game/) · [V10 旧版](https://yongboyu9946-jpg.github.io/bobo-game/classic-v10.html)

第七夜，玄关那盏灯还是亮着。桌上有两只杯子。一封未寄出的信，等着被读到最后一行。

- 电脑：WASD 或方向键移动，按住鼠标拖动以观察，E 或点击调查，J 打开档案。
- 手机：左侧摇杆移动，拖动视角，对准机关后点击右侧「调查」。
- 字幕可自动播放，也可手动切换。音频需在点击进入游戏后启用。
- 调查进度保存在本地浏览器。章节菜单可从已抵达的章首重玩。多周目保留结局图鉴，不跨设备同步。
- 两个版本的存档彼此独立。旧版入口保留 V10 的原代码、资产与原存档逻辑。

V11 数据在 `assets/v11/story.json`，按章编排。八个场景按需载入，并复用 V9/V10 的原始肖像和获准转载的素材。新增内容、作者/许可见 [资源清单](ASSET-LICENSES.md)。

本地运行：`python -m http.server 8765`，访问 `http://localhost:8765/`。需要支持 WebGL 的浏览器，不能直接从 `file://` 打开。

回归测试：安装 Python Playwright 与 Chromium 后运行 `python tests/smoke-v11.py http://127.0.0.1:8765/`。可用 `CHROME` 指定 Chromium 可执行文件。测试中的自动通关时间不等于正常游玩时间。

## V12.0 · 记忆的褶皱
[V12 独立入口](https://yongboyu9946-jpg.github.io/bobo-game/v12/) · [美术和关卡](v12/ART-DIRECTION.md) · [V12 素材与授权清单](v12/asset-manifest.json)。V12 使用独立的本地存档，V11 入口、文件及存档保持原样。
