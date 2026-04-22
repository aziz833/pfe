#!/usr/bin/env python3
"""Start all services for NETINFO"""
import subprocess
import os
import time
import sys

# Get the backend directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(BASE_DIR, "backend")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

def start_service(name, cmd, cwd, env=None):
    """Start a service in a new console window"""
    print(f"Starting {name}...")
    
    # Create a batch file for this service
    bat_content = f"""@echo off
title {name}
cd /d "{cwd}"
set PYTHONPATH={BACKEND_DIR}
{cmd}
pause
"""
    bat_path = os.path.join(BASE_DIR, f"start_{name.replace(' ', '_')}.bat")
    with open(bat_path, 'w') as f:
        f.write(bat_content)
    
    # Start the batch file in a new window
    subprocess.Popen(['start', 'cmd', '/k', bat_path], shell=True)
    time.sleep(2)

# Start all services
print("=== Starting NETINFO Services ===\n")

# 1. Backend Main
start_service("Backend Main :8000", 
    "py -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload",
    BACKEND_DIR)

time.sleep(3)

# 2. Agent Risque
start_service("Agent Risque :8003",
    "py -m uvicorn agent_risque.main:app --host 0.0.0.0 --port 8003 --reload",
    BACKEND_DIR)

time.sleep(2)

# 3. Agent Innovation
start_service("Agent Innovation :8005",
    "py -m uvicorn agents.agent_innovation.main:app --host 0.0.0.0 --port 8005 --reload",
    BACKEND_DIR)

time.sleep(2)

# 4. Agent Code Review
start_service("Agent Code Review :8006",
    "py -m uvicorn agents.agent_code_review.main:app --host 0.0.0.0 --port 8006 --reload",
    BACKEND_DIR)

time.sleep(2)

# 5. Agent Planning
start_service("Agent Planning :8007",
    "py -m uvicorn agents.agent_planning.main:app --host 0.0.0.0 --port 8007 --reload",
    BACKEND_DIR)

time.sleep(2)

# 6. Frontend
start_service("Frontend :3001",
    "npm run dev",
    FRONTEND_DIR)

print("\n=== All services started! ===")
print("Access the dashboard at: http://127.0.0.1:3001")
