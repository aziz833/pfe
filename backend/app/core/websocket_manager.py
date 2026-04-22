from fastapi import WebSocket
from typing import Dict, List
import json

class WebSocketManager:
    """Centralized manager for real-time WebSocket broadcasts."""

    def __init__(self):
        # key: project_id -> list of connected WebSockets
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, project_id: str):
        await websocket.accept()
        if project_id not in self.active_connections:
            self.active_connections[project_id] = []
        self.active_connections[project_id].append(websocket)

    def disconnect(self, websocket: WebSocket, project_id: str):
        if project_id in self.active_connections:
            if websocket in self.active_connections[project_id]:
                self.active_connections[project_id].remove(websocket)

    async def broadcast(self, project_id: str, event_type: str, data: dict):
        """Broadcast a message to all connected clients in a project channel."""
        if project_id not in self.active_connections:
            return
        payload = json.dumps({"type": event_type, **data})
        dead = []
        for ws in self.active_connections[project_id]:
            try:
                await ws.send_text(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws, project_id)

    async def broadcast_all(self, event_type: str, data: dict):
        """Broadcast to every connected project channel."""
        for project_id in list(self.active_connections.keys()):
            await self.broadcast(project_id, event_type, data)


# Singleton instance used across the app
ws_manager = WebSocketManager()
