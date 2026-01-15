import http.server
import socketserver
import threading
import webbrowser
import os
import time
import json
from pathlib import Path
from sync_engine import sync

# Config
PORT = 8001
BIND_ADDRESS = "127.0.0.1"
BASE_DIR = Path(__file__).parent

# Change working directory to script location
os.chdir(BASE_DIR)

class HUDRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path == '/api/command':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            
            try:
                data = json.loads(post_data.decode('utf-8'))
                command = data.get('command', '')
                timestamp = data.get('timestamp', time.strftime("%Y-%m-%dT%H:%M:%S"))
                
                # Append to command buffer file
                buffer_file = BASE_DIR / "command_buffer.txt"
                with open(buffer_file, 'a', encoding='utf-8') as f:
                    f.write(f"[{timestamp}] {command}\n")
                
                print(f"[CMD] Received: {command}")
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"status": "ok"}).encode())
                
            except Exception as e:
                print(f"[ERR] Command handling failed: {e}")
                self.send_response(500)
                self.end_headers()
        else:
            self.send_response(404)
            self.end_headers()

def start_server():
    with socketserver.TCPServer((BIND_ADDRESS, PORT), HUDRequestHandler) as httpd:
        print(f"Project HUD Server running at http://{BIND_ADDRESS}:{PORT}")
        httpd.serve_forever()

def start_sync_loop():
    print("Starting Sync Engine...")
    while True:
        try:
            sync()
        except Exception as e:
            print(f"Sync Error: {e}")
        time.sleep(3)

if __name__ == "__main__":
    print("Initializing AIOS Project HUD v2.0...")
    
    # 1. Start Sync Engine in a background thread
    t_sync = threading.Thread(target=start_sync_loop, daemon=True)
    t_sync.start()
    
    # 2. Start HTTP Server in a background thread
    t_server = threading.Thread(target=start_server, daemon=True)
    t_server.start()
    
    # 3. Open Browser
    dashboard_url = f"http://{BIND_ADDRESS}:{PORT}/index.html"
    print(f"Opening {dashboard_url} ...")
    time.sleep(1)
    webbrowser.open(dashboard_url)
    
    # Keep main thread alive
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print("Shutting down...")
