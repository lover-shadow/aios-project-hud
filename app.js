// AIOS Project HUD - Dashboard Logic v3.4
const state = {
    tasks: [],
    plan: '',
    architecture: '',
    sidebars: { left: true, right: true },
    polling: true
};

const elements = {
    statusPhase: document.getElementById('status-phase'),
    statusEntropy: document.getElementById('status-entropy'),
    statusTime: document.getElementById('status-time'),
    taskList: document.getElementById('task-list'),
    taskProgress: document.getElementById('task-progress'),
    container: document.body,
    planContent: document.getElementById('plan-content'),
    drawflow: document.getElementById('drawflow'),
    leftSidebar: document.getElementById('left-sidebar'),
    rightSidebar: document.getElementById('right-sidebar'),
    resizerLeft: document.getElementById('resizer-left'),
    resizerRight: document.getElementById('resizer-right')
};

// ============================================
// Drawflow Initialization
// ============================================
let editor = null;

function initDrawflow() {
    editor = new Drawflow(elements.drawflow);
    editor.start();
    window.editor = editor;

    // Zoom with scroll (no Ctrl required)
    elements.drawflow.addEventListener('wheel', e => {
        e.preventDefault();
        e.stopPropagation();
        if (e.deltaY > 0) editor.zoom_out();
        else editor.zoom_in();
    }, { passive: false });

    // Right-click context menu on nodes
    elements.drawflow.addEventListener('contextmenu', e => {
        const nodeEl = e.target.closest('.drawflow-node');
        if (nodeEl) {
            e.preventDefault();
            const nodeId = nodeEl.id.replace('node-', '');
            showContextMenu(e.clientX, e.clientY, nodeId);
        }
    });

    // Hide context menu on click elsewhere
    document.addEventListener('click', e => {
        if (!e.target.closest('.drawflow-context-menu')) {
            hideContextMenu();
        }
    });
}

function addNode() {
    const name = prompt("输入节点名称", "新节点");
    if (name) {
        const id = 'node_' + Date.now().toString(); // Must be string for Drawflow
        editor.addNode(id, 1, 1, 150, 150, id, {}, `<div class="node-content">${name}</div>`);
        showToast('节点已添加');
    }
}

function exportGraph() {
    const data = editor.export();
    const str = JSON.stringify(data, null, 2);
    navigator.clipboard.writeText(str).then(() => {
        showToast('架构数据已复制到剪贴板');
    });
}

function clearCanvas() {
    if (confirm('确定清空所有节点吗？')) {
        editor.clear();
        showToast('画布已清空');
    }
}

// Right-click context menu
let contextMenu = null;
let selectedNodeId = null;

function showContextMenu(x, y, nodeId) {
    hideContextMenu();
    selectedNodeId = nodeId;

    contextMenu = document.createElement('div');
    contextMenu.className = 'drawflow-context-menu';
    contextMenu.innerHTML = `
        <div class="menu-item" onclick="renameNode()">✏️ 重命名</div>
        <div class="menu-item" onclick="duplicateNode()">📋 复制节点</div>
        <div class="menu-divider"></div>
        <div class="menu-item" onclick="deleteNode()" style="color:#f85149;">🗑️ 删除</div>
    `;
    contextMenu.style.left = x + 'px';
    contextMenu.style.top = y + 'px';
    document.body.appendChild(contextMenu);
}

function hideContextMenu() {
    if (contextMenu) {
        contextMenu.remove();
        contextMenu = null;
    }
}

function renameNode() {
    hideContextMenu();
    if (!selectedNodeId) return;
    const newName = prompt('输入新名称');
    if (newName) {
        const nodeEl = document.querySelector(`#node-${selectedNodeId} .node-content`);
        if (nodeEl) nodeEl.textContent = newName;
        showToast('节点已重命名');
    }
}

function duplicateNode() {
    hideContextMenu();
    if (!selectedNodeId) return;
    const nodeData = editor.getNodeFromId(selectedNodeId);
    if (nodeData) {
        const newId = 'node_' + Date.now().toString();
        editor.addNode(newId, nodeData.inputs.length, nodeData.outputs.length,
            nodeData.pos_x + 50, nodeData.pos_y + 50, newId, {}, nodeData.html);
        showToast('节点已复制');
    }
}

function deleteNode() {
    hideContextMenu();
    if (!selectedNodeId) return;
    editor.removeNodeId(`node-${selectedNodeId}`);
    showToast('节点已删除');
    selectedNodeId = null;
}

// Make functions global for HTML onclick access
window.addNode = addNode;
window.exportGraph = exportGraph;
window.clearCanvas = clearCanvas;
window.renameNode = renameNode;
window.duplicateNode = duplicateNode;
window.deleteNode = deleteNode;

// ============================================
// Mermaid Parser & Rendering
// ============================================
function mermaidToDrawflow(mermaidCode) {
    if (!mermaidCode) return;

    const lines = mermaidCode.split('\n');
    const nodes = new Map();
    const edges = [];

    lines.forEach(line => {
        const nodeMatch = line.match(/^\s*([a-zA-Z0-9_]+)\s*[\[\(\|](.*?)[\]\)\|\}]/);
        if (nodeMatch) {
            nodes.set(nodeMatch[1], nodeMatch[2]);
        }
        const edgeMatch = line.match(/^\s*([a-zA-Z0-9_]+)\s*--+>\s*([a-zA-Z0-9_]+)/);
        if (edgeMatch) {
            edges.push([edgeMatch[1], edgeMatch[2]]);
            if (!nodes.has(edgeMatch[1])) nodes.set(edgeMatch[1], edgeMatch[1]);
            if (!nodes.has(edgeMatch[2])) nodes.set(edgeMatch[2], edgeMatch[2]);
        }
    });

    editor.clearModuleSelected();
    let x = 50, y = 50;
    const nodeIds = new Map();
    nodes.forEach((label, id) => {
        const drawflowId = editor.addNode(id, 1, 1, x, y, id, {}, `<div class="node-content">${label}</div>`);
        nodeIds.set(id, drawflowId);
        y += 120;
        if (y > 500) { y = 50; x += 250; }
    });
    edges.forEach(([from, to]) => {
        editor.addConnection(nodeIds.get(from), nodeIds.get(to), 'output_1', 'input_1');
    });
}

// ============================================
// Data Syncing
// ============================================
async function fetchData() {
    try {
        const response = await fetch(`dashboard_data.json?t=${Date.now()}`);
        const data = await response.json();

        updateStatus(data.status);
        renderTasks(data.tasks);
        renderPlan(data.plan);

        if (data.architecture !== state.architecture) {
            state.architecture = data.architecture;
            mermaidToDrawflow(data.architecture);
        }
    } catch (err) {
        console.error('Fetch error:', err);
    }
}

function updateStatus(status) {
    elements.statusPhase.textContent = status.phase || 'Unknown';
    elements.statusEntropy.textContent = status.entropy.toFixed(2);
    elements.statusTime.textContent = new Date(status.timestamp).toLocaleTimeString();
}

function renderTasks(tasks) {
    elements.taskList.innerHTML = '';
    let completed = 0;
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item task-status-${task.status}`;
        li.style.marginLeft = `${task.indent * 20}px`;
        li.innerHTML = `<div class="task-text">${task.text}</div><div class="checkbox-icon"></div>`;
        elements.taskList.appendChild(li);
        if (task.status === 'done') completed++;
    });
    const progress = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
    elements.taskProgress.textContent = `${progress}%`;
}

function renderPlan(markdown) {
    if (state.plan === markdown) return;
    state.plan = markdown;

    const renderer = new marked.Renderer();
    // Marked v5+ passes an object: { text: string, lang: string }
    renderer.code = function (codeObj, language) {
        const codeText = (typeof codeObj === 'object' && codeObj.text) ? codeObj.text : codeObj;
        const lang = (typeof codeObj === 'object' && codeObj.lang) ? codeObj.lang : language;
        if (lang && lang.match(/^mermaid/)) {
            return '<div class="mermaid">' + codeText + '</div>';
        }
        return '<pre><code>' + codeText + '</code></pre>';
    };

    elements.planContent.innerHTML = marked.parse(markdown, { renderer: renderer });

    // Re-run Mermaid
    setTimeout(() => {
        try {
            mermaid.init(undefined, document.querySelectorAll('.mermaid'));
        } catch (e) {
            console.error("Mermaid error:", e);
        }
    }, 100);
}

// ============================================
// UI Handlers
// ============================================
function initResizers() {
    const initResizer = (resizer, sidebar, side) => {
        let x = 0;
        let w = 0;
        const mouseDownHandler = (e) => {
            x = e.clientX;
            w = sidebar.offsetWidth;
            document.addEventListener('mousemove', mouseMoveHandler);
            document.addEventListener('mouseup', mouseUpHandler);
            resizer.classList.add('dragging');
            document.body.style.cursor = 'col-resize';
            e.preventDefault();
        };
        const mouseMoveHandler = (e) => {
            const dx = e.clientX - x;
            const newWidth = side === 'left' ? w + dx : w - dx;
            if (newWidth > 150 && newWidth < 800) {
                sidebar.style.width = `${newWidth}px`;
            }
        };
        const mouseUpHandler = () => {
            document.removeEventListener('mousemove', mouseMoveHandler);
            document.removeEventListener('mouseup', mouseUpHandler);
            resizer.classList.remove('dragging');
            document.body.style.cursor = 'default';
            localStorage.setItem(`sidebar_width_${side}`, sidebar.style.width);
        };
        resizer.addEventListener('mousedown', mouseDownHandler);
        const saved = localStorage.getItem(`sidebar_width_${side}`);
        if (saved) sidebar.style.width = saved;
    };
    initResizer(elements.resizerLeft, elements.leftSidebar, 'left');
    initResizer(elements.resizerRight, elements.rightSidebar, 'right');
}

function adjustSidebarScale(side, delta) {
    const sidebar = side === 'left' ? elements.leftSidebar : elements.rightSidebar;
    // Load from storage if delta is 0 (initialization)
    if (delta === 0) {
        const saved = localStorage.getItem(`sidebar_scale_${side}`);
        if (saved) {
            sidebar.style.fontSize = `${saved}px`;
            sidebar.querySelectorAll('.markdown-body').forEach(el => {
                el.style.fontSize = `${saved}px`;
            });
        }
        return;
    }
    const currentScale = parseFloat(window.getComputedStyle(sidebar).fontSize) || 14;
    const newScale = Math.max(10, Math.min(24, currentScale + delta));
    sidebar.style.fontSize = `${newScale}px`;
    sidebar.querySelectorAll('.markdown-body').forEach(el => {
        el.style.fontSize = `${newScale}px`;
    });
    localStorage.setItem(`sidebar_scale_${side}`, newScale);
}
// Make global
window.adjustSidebarScale = adjustSidebarScale;
window.toggleSidebar = toggleSidebar;

function toggleSidebar(side) {
    state.sidebars[side] = !state.sidebars[side];
    const sidebar = side === 'left' ? elements.leftSidebar : elements.rightSidebar;
    const resizer = side === 'left' ? elements.resizerLeft : elements.resizerRight;
    if (state.sidebars[side]) {
        sidebar.classList.remove('collapsed');
        resizer.classList.remove('hidden');
    } else {
        sidebar.classList.add('collapsed');
        resizer.classList.add('hidden');
    }
}

function handleChat(e) {
    if (e.key === 'Enter') {
        const input = e.target;
        const cmd = input.value.trim();
        if (cmd) {
            fetch('/api/command', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: cmd })
            });
            input.value = '';
            showToast('指令已下达');
        }
    }
}

function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    mermaid.initialize({
        startOnLoad: false,
        theme: 'dark',
        securityLevel: 'loose',
        flowchart: { useMaxWidth: true, htmlLabels: true }
    });
    initDrawflow();
    initResizers();

    ['left', 'right'].forEach(side => {
        const saved = localStorage.getItem(`sidebar_scale_${side}`);
        if (saved) adjustSidebarScale(side, 0);
    });

    fetchData();
    setInterval(fetchData, 3000);
});
