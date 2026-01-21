import { io } from "https://cdn.socket.io/4.7.2/socket.io.esm.min.js"

export const socket = io("http://localhost:3001")

export function sendStrokeStart(stroke) {
  socket.emit("STROKE_START", stroke)
}

export function sendStrokePoint(data) {
  socket.emit("STROKE_POINT", data)
}

export function sendStrokeEnd(data) {
  socket.emit("STROKE_END", data)
}
