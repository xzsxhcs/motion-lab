# 一本正经地乱跳 · Deadpan Boogie

[下载原片](https://github.com/xzsxhcs/motion-lab/releases/download/film-001/deadpan.mp4)　·　[回到作品目录](../README.md)

音乐和画面共用同一条时间轴。乐速为每分钟 144 拍，60 fps 下每拍正好 25 帧，48 kHz 下每拍正好 20,000 个采样点。第 27 拍的劈叉落在第 675 帧，第 69 拍的收势落在第 1,725 帧，计数都从 0 开始。最后 18 帧为黑场。

| 文件 | 用途 |
| --- | --- |
| [dance.js](dance.js) | 角色绘制、关节曲线、分段动作和冲击帧 |
| [video.js](video.js) | 向 FFmpeg 输出 RGBA 帧序列 |
| [studio.py](studio.py) | 乐器采样、打击乐合成和卡通音效 |
| [tune.py](tune.py) | 乐谱、节奏、声像和混音 |
| [board.js](board.js) | 按拍数抽取姿势，生成分镜预览 |

## 在 Linux 或 WSL 里重渲染

在本目录执行以下命令。需要 Bash、Node.js 和 npm、Python 3、支持 libx264 与 AAC 的 FFmpeg、FluidSynth 3 动态库和 TimGM6mb 音色库。原片使用 Node.js 24 和 Python 3.12。音色库需要单独安装。

```bash
# Debian / Ubuntu
sudo apt install ffmpeg libfluidsynth3 timgm6mb-soundfont python3-venv
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
npm install
bash render.sh
```

渲染结果写入 `build/deadpan.mp4`，保留原片。若本机音色库位于其他路径，运行前设置 `export SOUNDFONT=/path/to/TimGM6mb.sf2`。更换音色库会改变配乐音色。

只预览几个动作时，安装 Node.js 依赖后即可运行下面的命令。它生成一张四列的预览图，依次展示第 2、16、27、36、44、55、60 和 69 拍。

```bash
mkdir -p build
node board.js 400 4 0 0 1 build/poses 0 2 16 27 36 44 55 60 69
```
