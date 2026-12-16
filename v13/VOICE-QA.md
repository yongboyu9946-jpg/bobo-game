# V13 中文配音说明

- BOBO 固定使用 Kokoro v1.1-zh 男声 `zm_009`（speaker 58）；玩家固定使用男声 `zm_016`（speaker 65）。两者均是模型官方列出的普通话男声预设，并非 V12 配音的变调版本，也未克隆项目参与者的声音。
- 音频由本地 Sherpa-ONNX 推理，以剧情段落设置语速，以原台词标点组织停顿。四个章节各有一个 MP3 音频包，逐句时间戳、角色情绪标签和口型幅度采样见 [voice-manifest.json](voice-manifest.json)。口型数据是音频包络，不是音素对齐，也不是表演验收。
- [试听 BOBO](assets/voice/bobo-audition.mp3) · [试听玩家](assets/voice/player-audition.mp3)。
- [Kokoro 模型授权及来源](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh)：Apache-2.0；训练发布方注明普通话训练数据由 LongMaoData 许可提供。[Sherpa-ONNX 中文男声映射](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_1.html)。游戏只分发生成的语音，不分发模型权重或推理程序。
- 客观验收为 MP3 完整解码、逐句时间范围与信号强度检查。无听觉输入的执行环境不等于人工试听；情绪自然度、普通话断句与角色表演仍待人工试听。
- 未发现可用于计费的语音 API 凭据，也没有发起付费请求。[OpenAI 官方 TTS 文档](https://developers.openai.com/api/docs/guides/text-to-speech)列明旧 `/v1/audio/speech` 模型于 2027-01-06 停用，迁移采用 `gpt-realtime-2.1-mini` Realtime 工作流，而非更换旧接口的 model 参数。若采用 OpenAI 正式方案，须先通过安全方式接入具备模型权限的项目凭据，由用户批准测试费用上限；不在聊天或仓库提交密钥。生成后保存为本地静态音频，不要求玩家调用语音 API。
