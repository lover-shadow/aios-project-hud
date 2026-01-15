# AIOS HUD 架构文档

## 系统架构图

```
┌──────────────────────────────────────────────────────────┐
│                    AIOS Project HUD                       │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │ Left Panel  │  │   Canvas    │  │ Right Panel │      │
│  │ (任务协议)   │  │ (Drawflow)  │  │ (实施计划)   │      │
│  │             │  │             │  │             │      │
│  │ task.md     │  │  ┌───┐      │  │ plan.md    │      │
│  │ → JSON      │  │  │ A │──────│──│ → Mermaid  │      │
│  │ → 渲染       │  │  └───┘      │  │ → 渲染      │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │              Footer (指令输入)                       │ │
│  │              → POST /api/command                   │ │
│  │              → command_buffer.txt                  │ │
│  └────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│                   Python Backend                         │
├──────────────────────────────────────────────────────────┤
│  run_hud.py                                              │
│  ├── HTTP Server (port 8001)                            │
│  │   ├── GET /* → 静态文件                               │
│  │   └── POST /api/command → command_buffer.txt         │
│  │                                                       │
│  └── Sync Engine (3s interval)                          │
│      └── sync_engine.py                                 │
│          ├── 读取 ../task.md                            │
│          ├── 读取 ../implementation_plan.md             │
│          └── 写入 dashboard_data.json                   │
└──────────────────────────────────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│                  Project Root                            │
├──────────────────────────────────────────────────────────┤
│  AIOS-HUB/                                               │
│  ├── gemini.md         # AI 灵魂协议 (SPGI)              │
│  ├── agents.md         # 工程外骨骼 (Coder Agent)        │
│  ├── task.md           # 任务清单 (实时同步)              │
│  ├── implementation_plan.md  # 实施计划                  │
│  └── ui-dev/           # HUD 源码                        │
└──────────────────────────────────────────────────────────┘
```

## 数据流

```
1. 同步流 (Sync Flow)
   task.md → sync_engine.py → dashboard_data.json → app.js → DOM

2. 指令流 (Command Flow)
   用户输入 → handleChat() → POST /api/command → command_buffer.txt → IDE Agent

3. 架构流 (Architecture Flow)
   Mermaid Code → mermaidToDrawflow() → Drawflow Canvas → 用户编辑 → exportGraph()
```

## 核心模块

### app.js (13KB)

| 函数 | 职责 |
|------|------|
| `initDrawflow()` | 初始化画布、缩放、右键菜单 |
| `addNode()` | 添加节点 (弹窗输入) |
| `exportGraph()` | 导出 JSON 到剪贴板 |
| `showContextMenu()` | 显示右键菜单 |
| `renameNode()` | 重命名节点 |
| `deleteNode()` | 删除节点 |
| `mermaidToDrawflow()` | Mermaid → Drawflow 转换 |
| `renderTasks()` | 渲染任务列表 |
| `renderPlan()` | 渲染 Markdown + Mermaid |
| `initResizers()` | 侧边栏拖拽调整 |
| `adjustSidebarScale()` | 字号调节 + 持久化 |

### style.css (10KB)

| 区块 | 描述 |
|------|------|
| Variables | 主题色、玻璃拟态变量 |
| Header | 顶部状态栏 |
| Workspace | 三栏布局 |
| Drawflow | 节点、锚点、连线、右键菜单 |
| Tasks | 任务列表样式 |
| Markdown | 内容渲染 |
| Buttons | 按钮交互 |

### sync_engine.py (3KB)

| 函数 | 职责 |
|------|------|
| `parse_task_md()` | 解析 task.md 为结构化数据 |
| `extract_mermaid()` | 提取 Mermaid 代码块 |
| `sync()` | 主同步循环 |

## 扩展点

### 1. IDE 集成
读取 `command_buffer.txt` 实现 HUD → IDE 通信

### 2. 双向同步
将 Drawflow 编辑结果写回 `implementation_plan.md`

### 3. 多用户协作
替换文件同步为 WebSocket

---

*架构版本: v3.5 | 更新: 2026-01-16*
