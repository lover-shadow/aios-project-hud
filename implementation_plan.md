# AIOS Project HUD - 实施计划

## 目标描述
创建一个 **实时全息仪表盘 (Real-time Holographic Dashboard)** (HTML/JS)，用于可视化 AI 当前的内部状态，具体包括：
- **架构 (Architecture)**: 动态 Mermaid 图表。
- **计划 (Plan)**: `implementation_plan.md` 的内容。
- **任务 (Task)**: 来自 `task.md` 的进度。
- **心流 (Flow)**: 当前相位/模式 (水/晶体/蒸汽)。

这解决了“文本过载”的问题，为 Master 提供了一个可视化的、结构化的、自动更新的界面来监控 AI 的思维过程。

## 用户审查要求
> [!IMPORTANT]
> 该系统需要一个后台 Python 脚本 (`sync_engine.py`) 来解析 Markdown 制品并转储为 `dashboard_data.json` 以供 HTML 读取。

## 拟议变更

### [仪表盘核心 Dashboard Core]
#### [NEW] [dashboard.html](file:///C:/Users/Lenovo/.gemini/antigravity/brain/8c02479a-c19c-41cf-bfe2-e87020340401/dashboard.html)
- 单页应用 (SPA)。
- **区域**:
  - **头部**: 状态栏 (相位, 熵值, 时间戳)。
  - **左面板**: 任务列表 (解析自 `task.md`)。
  - **中面板**: 架构/心流 (Mermaid渲染)。
  - **右面板**: 实施计划详情。
- **技术栈**: 原生 JS + CSS Grid + AntV G6 (图引擎) + `marked.js`。

#### [MODIFY] [dashboard.html](file:///C:/Users/Lenovo/.gemini/antigravity/brain/8c02479a-c19c-41cf-bfe2-e87020340401/dashboard.html)
- 引入 `g6.min.js`。
- 增加 `<div id="chat-input">`。
- 增加 SideBar Toggle 按钮。

#### [MODIFY] [style.css](file:///C:/Users/Lenovo/.gemini/antigravity/brain/8c02479a-c19c-41cf-bfe2-e87020340401/style.css)
- 字体排版优化 (更紧凑)。
- Sidebar 动画 (Collapse/Expand)。
- Canvas 容器样式 (全屏适配)。

#### [MODIFY] [app.js](file:///C:/Users/Lenovo/.gemini/antigravity/brain/8c02479a-c19c-41cf-bfe2-e87020340401/app.js)
- **Graph Adapter**: 将 Mermaid 文本解析为 G6 需要的 Nodes/Edges JSON。
- **G6 Renderer**: 初始化 G6 Graph，配置 Layout (Dagre/Force)。
- **Chat Logic**: 处理输入框事件。

### [数据同步层 Data Sync Layer]
#### [NEW] [sync_engine.py](file:///C:/Users/Lenovo/.gemini/antigravity/brain/8c02479a-c19c-41cf-bfe2-e87020340401/sync_engine.py)
- **监听器**: 监控 `task.md` 和 `implementation_plan.md` 的文件变更。
- **解析器**: 提取结构化数据 (列表, mermaid 块, 属性)。
- **写入器**: 原子写入 `dashboard_data.json`。

## 验证计划

### 自动化测试
- 暂无。主要依靠视觉验证。

### 手动验证
1. 在浏览器中打开 `dashboard.html`。
2. 本地编辑 `task.md`。
3. 观察 `dashboard.html` 在 2 秒内自动更新。
