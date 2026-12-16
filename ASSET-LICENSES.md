# BOBO V9.0 · Asset credits
The game’s original story, gameplay, and repository license are unchanged. The following third-party assets retain their upstream terms. CC0 means attribution is not required; source links are provided for traceability.

## Models and textures

All Poly Haven items below are [CC0 1.0](https://polyhaven.com/license). Model files were repacked as glTF binary and textures were downsampled for this game.

| In-game file | Upstream asset |
| --- | --- |
| `bookshelf.glb` | [Wooden Bookshelf Worn](https://polyhaven.com/a/wooden_bookshelf_worn) |
| `books.glb` | [Book Encyclopedia Set 01](https://polyhaven.com/a/book_encyclopedia_set_01) |
| `desk.glb` | [Painted Wooden Table](https://polyhaven.com/a/painted_wooden_table) |
| `chair.glb` | [Chinese Armchair](https://polyhaven.com/a/chinese_armchair) |
| `desk-lamp.glb` | [Desk Lamp Arm 01](https://polyhaven.com/a/desk_lamp_arm_01) |
| `sofa.glb` | [Sofa 02](https://polyhaven.com/a/sofa_02) |
| `coffee-table.glb` | [Gothic Coffee Table](https://polyhaven.com/a/gothic_coffee_table) |
| `chandelier.glb` | [Lantern Chandelier 01](https://polyhaven.com/a/lantern_chandelier_01) |
| `portrait-frame.glb` | [Fancy Picture Frame 01](https://polyhaven.com/a/fancy_picture_frame_01) |
| `exit-door.glb` | [Large Castle Door](https://polyhaven.com/a/large_castle_door) |
| `floor-*.jpg` | [Old Wood Floor](https://polyhaven.com/a/old_wood_floor) |
| `wall-*.jpg` | [Blue Plaster Weathered](https://polyhaven.com/a/blue_plaster_weathered) |
| `rug-*.jpg` | [Quatrefoil Jacquard Fabric](https://polyhaven.com/a/quatrefoil_jacquard_fabric) |
| `armillary.glb` | [Embossify Armillary Sphere](https://www.embossify.com/models/armillary-sphere), CC0; brass finish applied in the game |
| `music-box.glb` | [Mint Music Box](https://mint.gg/free-3d-models/music-box), CC0 |
| `safe.glb`, `letter.glb` | Original BOBO V9.0 modeling |
| `bobo-portrait-original.png`, `bobo-portrait.jpg` | Previously generated original BOBO portrait (byte-identical PNG) and its mobile JPEG derivative |

## Audio
- `score.mp3` and `music-box.mp3`: original game audio, composed for this release.
- Six Mandarin narration files: synthesis from the original game script using [MeloTTS Chinese](https://huggingface.co/myshell-ai/MeloTTS-Chinese) (MIT, [license](assets/audio/MeloTTS-LICENSE.txt)). Voices are synthetic; no person's voice was cloned for this project.

## Code
Three.js r128 and GLTFLoader r128: [MIT license](assets/vendor/THREE-LICENSE.txt).

## V11.0
- 新章节、台词、谜题和 3D 场景在本项目内原创。沿用上表列明的 CC0 模型、纹理、原始 BOBO 肖像及 Three.js。没有使用参考游戏或电影的素材。
- 新增三首原创循环配乐：`score-memory.mp3`、`score-orbit.mp3`、`score-return.mp3`。
- 中文对话为合成语音。渲染使用 [MeloTTS 中文](https://huggingface.co/myshell-ai/MeloTTS-Chinese)（MIT）和 [eSpeak NG](https://github.com/espeak-ng/espeak-ng)（GPL-3.0）；这里只包含生成音频，不分发语音软件或模型。
