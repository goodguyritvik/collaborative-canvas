const express = require("express")
const http = require("http")
const { Server } = require("socket.io")
const drawingState = require("./drawing-state")

const app = express()
const server = http.createServer(app)

const io = new Server(server, {
  cors: { origin: "*" }
})

io.on("connection", socket => {
  console.log("User connected:", socket.id)

  // Send authoritative canvas on connect / refresh
  socket.emit("SYNC_CANVAS", drawingState.getVisible())

  /* -------- Drawing -------- */

  socket.on("STROKE_START", stroke => {
    drawingState.startStroke(stroke)
    socket.broadcast.emit("STROKE_START", stroke)
  })

  socket.on("STROKE_POINT", data => {
    drawingState.addPoint(data.strokeId, data.point)
    socket.broadcast.emit("STROKE_POINT", data)
  })

  socket.on("STROKE_END", data => {
    socket.broadcast.emit("STROKE_END", data)
  })

  /* -------- Global Undo / Redo -------- */

  socket.on("UNDO", () => {
    drawingState.undo()
    io.emit("SYNC_CANVAS", drawingState.getVisible())
  })

  socket.on("REDO", () => {
    drawingState.redo()
    io.emit("SYNC_CANVAS", drawingState.getVisible())
  })

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id)
  })
})

server.listen(3001, () => {
  console.log("WebSocket server running on port 3001")
})
