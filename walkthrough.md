# AIOS Project HUD v2.0 - 完整指南

## 核心功能

### 1. 交互式画布 (AntV G6)
- **拖拽节点**: 按住节点拖动调整位置
- **缩放**: 滚轮缩放视图
- **平移**: 按住空白区域拖动画布
- **高亮关联**: 鼠标悬停在节点上，自动高亮上下游节点

### 2. 侧边栏控制
- `[Task]` 按钮: 折叠/展开左侧任务栏
- `[Plan]` 按钮: 折叠/展开右侧计划栏
- 全屏模式: 同时折叠两侧

### 3. 对话指令
底部输入框支持发送指令到后端:
```
> 你的指令 [Enter]
```
指令保存至 `command_buffer.txt`，逸影可在下次对话读取。

### 4. 保存画布状态
点击 `[保存 (Save JSON)]` 将节点坐标复制到剪贴板。

## 启动命令
```bash
python run_hud.py
```
访问: http://127.0.0.1:8001/dashboard.html

## 文件结构
```
brain/<conversation-id>/
├── dashboard.html      # 主界面
├── style.css           # 样式
├── app.js              # 前端逻辑 (G6)
├── run_hud.py          # 服务器 + API
├── sync_engine.py      # 数据同步
├── dashboard_data.json # 实时数据
├── command_buffer.txt  # 指令缓存
├── task.md             # 任务清单
└── implementation_plan.md
```
