// canvas.js
export class CanvasEngine {
  constructor(canvas) {
    this.canvas = canvas
    this.ctx = canvas.getContext("2d")

    this.strokes = []
    this.undoStack = []        // ✅ ADD
    this.currentStroke = null

    this.resize()
    window.addEventListener("resize", () => this.resize())
  }

  resize() {
    this.canvas.width = window.innerWidth
    this.canvas.height = window.innerHeight
    this.redraw()
  }

  startStroke(point, strokeMeta) {
    this.currentStroke = {
      ...strokeMeta,
      points: [point]
    }
  }
  

  addPoint(point) {
    if (!this.currentStroke) return

    this.currentStroke.points.push(point)
    this.drawLatestSegment()
  }

  endStroke() {
    if (!this.currentStroke) return

    this.strokes.push(this.currentStroke)

    this.undoStack = []        // 🔥 clear redo history

    this.currentStroke = null
  }

  undo() {
    if (this.strokes.length === 0) return

    const stroke = this.strokes.pop()
    this.undoStack.push(stroke)
    this.redraw()
  }

  redo() {
    if (this.undoStack.length === 0) return

    const stroke = this.undoStack.pop()
    this.strokes.push(stroke)
    this.redraw()
  }

  drawLatestSegment() {
    const stroke = this.currentStroke
    const pts = stroke.points
    if (pts.length < 2) return

    const p1 = pts[pts.length - 2]
    const p2 = pts[pts.length - 1]

    this.ctx.strokeStyle = stroke.color
    this.ctx.lineWidth = stroke.width
    this.ctx.lineCap = "round"
    this.ctx.lineJoin = "round"

    this.ctx.globalCompositeOperation =
      stroke.tool === "eraser" ? "destination-out" : "source-over"

    this.ctx.beginPath()
    this.ctx.moveTo(p1.x, p1.y)
    this.ctx.lineTo(p2.x, p2.y)
    this.ctx.stroke()
  }

  redraw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    for (const stroke of this.strokes) {
      this.drawStroke(stroke)
    }
  }

  drawStroke(stroke) {
    if (stroke.points.length < 2) return

    this.ctx.strokeStyle = stroke.color
    this.ctx.lineWidth = stroke.width
    this.ctx.lineCap = "round"
    this.ctx.lineJoin = "round"

    this.ctx.globalCompositeOperation =
      stroke.tool === "eraser" ? "destination-out" : "source-over"

    this.ctx.beginPath()
    stroke.points.forEach((p, i) => {
      if (i === 0) this.ctx.moveTo(p.x, p.y)
      else this.ctx.lineTo(p.x, p.y)
    })
    this.ctx.stroke()
  }
}
