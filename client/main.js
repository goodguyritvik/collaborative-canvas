import { CanvasEngine } from "./canvas.js"
import {
  socket,
  sendStrokeStart,
  sendStrokePoint,
  sendStrokeEnd
} from "./websocket.js"

/* ---------- UUID helper (browser-safe) ---------- */
function uuid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/* ---------- Setup ---------- */
const canvas = document.getElementById("canvas")
const engine = new CanvasEngine(canvas)

const colorPicker = document.getElementById("colorPicker")
const brushSize = document.getElementById("brushSize")

const USER_ID = uuid()

let drawing = false
let currentTool = "brush"

/* ---------- TEMP TOOL TOGGLE ---------- */
window.addEventListener("keydown", e => {
  if (e.key === "e") currentTool = "eraser"
  if (e.key === "b") currentTool = "brush"
})

/* =====================================================
   LOCAL DRAW + SEND (CLIENT IS INPUT ONLY)
   ===================================================== */

canvas.addEventListener("mousedown", e => {
  drawing = true

  const stroke = {
    id: uuid(),
    userId: USER_ID,
    tool: currentTool,
    color: colorPicker.value,
    width: Number(brushSize.value),
    point: { x: e.clientX, y: e.clientY }
  }

  engine.startStroke(stroke.point, stroke)
  sendStrokeStart(stroke)
})

canvas.addEventListener("mousemove", e => {
  if (!drawing || !engine.currentStroke) return

  const point = { x: e.clientX, y: e.clientY }
  engine.addPoint(point)

  sendStrokePoint({
    strokeId: engine.currentStroke.id,
    point
  })
})

canvas.addEventListener("mouseup", () => {
  if (!drawing || !engine.currentStroke) return

  drawing = false

  sendStrokeEnd({
    strokeId: engine.currentStroke.id
  })

  engine.endStroke()
})

/* =====================================================
   RECEIVE REMOTE STROKES (REAL-TIME STREAM)
   ===================================================== */

const remoteStrokes = new Map()

socket.on("STROKE_START", data => {
  if (data.userId === USER_ID) return

  remoteStrokes.set(data.id, {
    ...data,
    points: [data.point]
  })

  engine.startStroke(data.point, data)
})

socket.on("STROKE_POINT", data => {
  const stroke = remoteStrokes.get(data.strokeId)
  if (!stroke) return

  stroke.points.push(data.point)
  engine.addPoint(data.point)
})

socket.on("STROKE_END", data => {
  const stroke = remoteStrokes.get(data.strokeId)
  if (!stroke) return

  engine.endStroke()
  remoteStrokes.delete(data.strokeId)
})

/* =====================================================
   PHASE 6: AUTHORITATIVE CANVAS SYNC
   ===================================================== */

socket.on("SYNC_CANVAS", strokes => {
  // Reset canvas completely
  engine.strokes = []
  engine.undoStack = []
  engine.currentStroke = null
  engine.redraw()

  // Replay authoritative strokes
  strokes.forEach(stroke => {
    engine.startStroke(stroke.points[0], stroke)
    for (let i = 1; i < stroke.points.length; i++) {
      engine.addPoint(stroke.points[i])
    }
    engine.endStroke()
  })
})

/* =====================================================
   GLOBAL UNDO / REDO (SERVER-DECIDED)
   ===================================================== */

document.getElementById("undoBtn").addEventListener("click", () => {
  socket.emit("UNDO")
})

document.getElementById("redoBtn").addEventListener("click", () => {
  socket.emit("REDO")
})
