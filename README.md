Real-Time Collaborative Drawing Canvas

A multi-user real-time drawing application where multiple users can draw simultaneously on a shared canvas with live synchronization, global undo/redo, and server-authoritative state management.

🚀 Features
Core Functionality

🖌️ Brush & eraser tools

🎨 Color picker & adjustable stroke width

⚡ Real-time drawing synchronization (WebSockets)

👥 Multiple users drawing simultaneously

🔄 Global undo / redo (server-authoritative)

♻️ Refresh-safe canvas (state recovery)

🕒 Late joiners see existing drawings

Advanced Capabilities

Deterministic canvas replay from stroke operation log

Server-controlled conflict resolution

Clean separation of rendering, networking, and state

Scales naturally with room-based isolation (design-ready)

🧠 Architecture Overview

Canvas Rendering: Raw HTML5 Canvas API (no drawing libraries)

Networking: Node.js + Socket.io (WebSockets)

State Management: Server-authoritative stroke log

Undo/Redo: Global, deterministic, operation-based

Synchronization Model: Stroke operations, not pixels

📄 Detailed design is documented in ARCHITECTURE.md.

📁 Project Structure
collaborative-canvas/
├── client/
│   ├── index.html
│   ├── style.css
│   ├── canvas.js        # Canvas rendering engine
│   ├── websocket.js     # WebSocket client
│   └── main.js          # App orchestration
│
├── server/
│   ├── server.js        # WebSocket server
│   └── drawing-state.js# Authoritative stroke log
│
├── package.json
├── README.md
└── ARCHITECTURE.md

🛠️ Setup Instructions
1️⃣ Install dependencies

From project root:

npm install

2️⃣ Start WebSocket server
node server/server.js


You should see:

WebSocket server running on port 3001

3️⃣ Start client

Use a static server (recommended):

serve client


⚠️ Avoid auto-reload servers during testing (can disconnect sockets).

🧪 How to Test with Multiple Users
Same Machine

Open the client URL

Duplicate the tab (Right-click → Duplicate)

Draw in one tab → see updates in the other

Different Devices (Same Network)

Replace localhost in websocket.js with your local IP
Example:

io("http://192.168.1.5:3001")


Open client on both devices

Draw and observe real-time sync

🔄 Undo / Redo Behavior

Undo/Redo is global

Any user can undo or redo

Server decides which stroke is affected

All connected clients update simultaneously

Refreshing or late joining preserves correct state

⚔️ Conflict Resolution

Concurrent strokes are allowed

Server determines final stroke order

Overlapping drawings resolve naturally by order

Active strokes cannot be undone mid-draw

⚡ Performance Considerations

Stroke points streamed incrementally

Minimal canvas redraws

No pixel syncing

Scales via room-based isolation (design-ready)

🐞 Known Limitations

No authentication (by design)

No persistent storage (memory-only server)

Single room by default

Mobile touch support not implemented (bonus-ready)

⏱️ Time Spent

~3–5 days, including:

Architecture design

Canvas engine

Real-time sync

Server-authoritative undo/redo

Debugging & refinement