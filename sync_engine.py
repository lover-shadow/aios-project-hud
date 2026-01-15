import time
import json
import re
import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).parent
PROJECT_ROOT = BASE_DIR.parent
TASK_FILE = PROJECT_ROOT / "task.md"
PLAN_FILE = PROJECT_ROOT / "implementation_plan.md"
DATA_FILE = BASE_DIR / "dashboard_data.json"

def parse_task_md(content):
    tasks = []
    lines = content.split('\n')
    for line in lines:
        # Match check box items: - [ ] or - [x] or - [/]
        match = re.match(r'^(\s*)-\s*\[([ x/])\]\s*(.*)', line)
        if match:
            indent_str = match.group(1)
            status_char = match.group(2)
            text = match.group(3)
            
            # Calculate indent level (assumption: 2 spaces = 1 level)
            indent = len(indent_str) // 2
            
            status = 'pending'
            if status_char == 'x': status = 'done'
            elif status_char == '/': status = 'in-progress'
            
            # Remove comments like <!-- id: 0 -->
            text = re.sub(r'<!--.*-->', '', text).strip()
            
            # Remove bold formatting **Text** -> Text
            text = text.replace('**', '')
            
            tasks.append({
                "text": text,
                "status": status,
                "indent": indent
            })
    return tasks

def parse_plan_md(content):
    # Returns raw markdown for frontend rendering
    return content

def extract_architecture(plan_content):
    # Try to find a mermaid block
    match = re.search(r'```mermaid\n(.*?)\n```', plan_content, re.DOTALL)
    if match:
        return match.group(1)
    
    # Fallback default graph if no mermaid block found
    return """graph TD;
    A[Brain] --> B[Task];
    A --> C[Plan];
    B --> D[Dashboard];
    C --> D;
    style D fill:#238636,stroke:#fff,stroke-width:2px"""

def sync():
    print(f"[{time.strftime('%H:%M:%S')}] Syncing artifacts...")
    
    # Default State
    data = {
        "status": {
            "phase": "Resonance (共振态)", 
            "entropy": 0.05,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%S%z")
        }
    }
    
    # Parse Task
    if TASK_FILE.exists():
        with open(TASK_FILE, 'r', encoding='utf-8') as f:
            data["tasks"] = parse_task_md(f.read())
    else:
        print("Warning: task.md not found (未找到 task.md)")
            
    # Parse Plan
    if PLAN_FILE.exists():
        with open(PLAN_FILE, 'r', encoding='utf-8') as f:
            plan_content = f.read()
            data["plan"] = parse_plan_md(plan_content)
            data["architecture"] = extract_architecture(plan_content)
    else:
        print("Warning: implementation_plan.md not found (未找到 implementation_plan.md)")
            
    # Write Atomic
    temp_file = DATA_FILE.with_suffix('.tmp')
    with open(temp_file, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    os.replace(temp_file, DATA_FILE)

if __name__ == "__main__":
    print(f"Monitoring directory: {BASE_DIR}")
    try:
        while True:
            sync()
            time.sleep(3)
    except KeyboardInterrupt:
        print("Stopping sync engine.")
