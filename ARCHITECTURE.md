ARCHITECTURE.md
Real-Time Collaborative Drawing Canvas
Overview

This document describes the architecture and real-time synchronization strategy for a multi-user collaborative drawing canvas. The system is designed to support real-time drawing, global undo/redo, conflict resolution, and late joiners while maintaining deterministic and consistent canvas state across all users.

Core Principles

The server is the single source of truth

Clients never decide the final canvas state

Drawing data is synchronized as stroke operations, not pixels

Undo/redo operations are global and server-authoritative

Canvas state is reconstructed by replaying stroke operations

The canvas is treated purely as a rendering surface, not application state

High-Level Architecture

Client

Captures user input

Renders strokes on canvas

Sends drawing operations to server

Replays strokes received from server

Server

Maintains ordered operation log

Assigns authoritative ordering

Handles undo/redo requests

Broadcasts canonical state to all clients

WebSocket Message Types
Drawing Events

STROKE_START

STROKE_POINT

STROKE_END

State Control

UNDO

REDO

Presence & Awareness

USER_JOIN

USER_LEAVE

CURSOR_MOVE

Message Payload Schemas
STROKE_START

Sent when a user begins drawing.

{
  "type": "STROKE_START",
  "stroke": {
    "id": "uuid",
    "userId": "uuid",
    "tool": "brush | eraser",
    "color": "#000000",
    "width": 4,
    "point": { "x": 120, "y": 240 }
  }
}

STROKE_POINT

Sent continuously as the user moves the pointer.

{
  "type": "STROKE_POINT",
  "strokeId": "uuid",
  "point": { "x": 125, "y": 245 }
}

STROKE_END

Sent when the stroke is completed.

{
  "type": "STROKE_END",
  "strokeId": "uuid"
}

UNDO

Requests a global undo operation.

{
  "type": "UNDO",
  "userId": "uuid"
}

REDO

Requests a global redo operation.

{
  "type": "REDO",
  "userId": "uuid"
}

CURSOR_MOVE

Used for real-time user indicators.

{
  "type": "CURSOR_MOVE",
  "userId": "uuid",
  "x": 420,
  "y": 300
}

Data Flow
Drawing Flow

User draws on canvas

Client emits STROKE_START

Client streams STROKE_POINT events

Client emits STROKE_END

Server records operation and assigns order

Server broadcasts events to all clients

Clients render strokes in real time

Undo / Redo Flow

Client sends UNDO or REDO request

Server determines last valid stroke to modify

Server updates operation log

Server broadcasts updated state

Clients clear canvas and replay visible strokes

Stroke Ordering Strategy

Stroke order is determined by server receive time

The server maintains a linear, ordered operation log

Clients render strokes strictly in server-defined order

This guarantees deterministic replay across all clients

Conflict Resolution Strategy

Concurrent strokes are allowed and rendered independently

Overlapping strokes are resolved naturally by render order

Undo applies only to committed strokes

Active (in-progress) strokes cannot be undone

Pixel-level conflict resolution is intentionally avoided

Undo / Redo Design

Undo/redo are treated as operations, not client actions

The server decides which stroke is undone or redone

Clients never remove strokes without server confirmation

Canvas state is always reconstructed from the operation log

Late Joiner Handling

When a new client joins:

Server sends the list of visible strokes

Client clears canvas

Client replays strokes in order

This ensures all clients share identical state

Performance Considerations

Mouse move events are throttled

Stroke points may be batched before transmission

Canvas redraw is minimized to necessary operations

Cursor updates are lightweight and non-blocking

Scaling Considerations

Room-based canvas isolation

Horizontal scaling of WebSocket servers

Snapshot + delta synchronization for large sessions

Optional OffscreenCanvas for rendering optimization

Summary

This architecture enables:

Real-time collaborative drawing

Global undo/redo consistency

Deterministic canvas reconstruction

Scalable and conflict-safe synchronization

Clean separation between rendering and application state

Interview-Ready One-Line Explanation

“The system models drawing as a stream of deterministic stroke operations, allowing real-time collaboration, global undo/redo, and late-join consistency without syncing pixels or using complex CRDTs.”