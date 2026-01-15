# AIOS Project HUD

> **A visual dashboard for AI-assisted development. Your AI sees what you see.**

## 🎯 解决的问题 | The Problem We Solve

在 AI IDE 中用**纯文字**描述项目架构，你是否遇到过：

- 💬 *"把这个模块连到那个模块"* — AI 理解的和你想的不一样
- 📝 *"参考这个结构"* — 描述半天不如一张图
- 🔄 *"任务进度怎么样了"* — 来回翻 task.md 很累

**AIOS Project HUD** 让你和 AI 共享同一个可视化界面：
- 你看到的架构图 = AI 看到的架构图
- 你的任务清单 = 实时同步到看板
- 你的指令 = 直接回传给 IDE

---

## 🖼️ Screenshot

![Screenshot](docs/screenshot.png)

## 🎬 Demo

![Demo](docs/demo.gif)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📊 **Real-time Task Sync** | Auto-reads `task.md`, shows progress visually |
| 📐 **Visual Architecture** | Drag-and-drop nodes, connect with lines |
| 🎨 **Mermaid Rendering** | Diagrams in markdown → rendered charts |
| 💬 **Command Passthrough** | Send commands from HUD to IDE |
| 🌙 **Premium Theme** | Glassmorphism + n8n-style design |

## 🚀 Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/aios-project-hud.git
cd aios-project-hud
python run_hud.py
```

Browser opens `http://127.0.0.1:8001` automatically.

---

## 🎯 核心特性

| 功能 | 描述 |
|------|------|
| 📊 **实时任务同步** | 自动读取 `task.md`，可视化展示进度 |
| 📐 **可视化架构** | 拖拽节点、连线，告别纯文字描述 |
| 🎨 **Mermaid 渲染** | Markdown 中的图表自动渲染 |
| 💬 **指令回传** | 在 HUD 中输入指令，IDE 可读取 |
| 🌙 **Premium 主题** | 玻璃拟态 + n8n 风格设计 |

## 🎮 操作指南

### 画布
| 操作 | 方式 |
|------|------|
| 缩放 | 滚轮 |
| 添加节点 | 点击 `➕ 节点` |
| 编辑节点 | 右键 → 重命名/复制/删除 |
| 连线 | 拖动橙色锚点 → 绿色锚点 |

### 侧边栏
| 操作 | 方式 |
|------|------|
| 调整宽度 | 拖拽边缘 |
| 调整字号 | 点击 `+` / `-` |

## 📁 文件结构

```
aios-project-hud/
├── index.html          # 主入口
├── app.js              # 核心逻辑
├── style.css           # 主题样式
├── run_hud.py          # 启动服务器
├── sync_engine.py      # 数据同步
├── agents.md           # AI 协作协议 (可选)
└── docs/               # 文档
```

## 🤖 与 AI IDE 协作

将 `agents.md` 放入项目根目录，AI 将：
1. 启动时自动打开 HUD (`python run_hud.py`)
2. 读取 `task.md` 同步任务进度
3. 监听 `command_buffer.txt` 获取你的指令

详见 [agents.md](agents.md)

## 🔧 技术栈

- [Drawflow](https://github.com/jerosoler/Drawflow) - 节点画布
- [Marked.js](https://marked.js.org/) - Markdown 渲染
- [Mermaid.js](https://mermaid.js.org/) - 图表渲染
- Python HTTP Server - 后端

## 📜 更新日志

### v0.1 (2026-01-16)
- 🎉 首次发布
- ✅ 可视化架构编辑
- ✅ 实时任务同步
- ✅ 指令回传机制
- ✅ Mermaid 图表渲染

## 📄 License

[MIT](LICENSE)

---

**Created by 流光·逸影 (Yiying)**

*Built with AI, for AI-assisted development.*
