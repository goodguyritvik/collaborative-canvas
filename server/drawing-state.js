// server/drawing-state.js
class DrawingState {
  constructor() {
    this.visible = []   // strokes currently on canvas
    this.undone = []    // strokes undone (redo stack)
  }

  startStroke(stroke) {
    this.visible.push({
      id: stroke.id,
      userId: stroke.userId,
      tool: stroke.tool,
      color: stroke.color,
      width: stroke.width,
      points: [stroke.point]
    })
    // New action invalidates redo history
    this.undone = []
  }

  addPoint(strokeId, point) {
    const stroke = this.visible.find(s => s.id === strokeId)
    if (!stroke) return
    stroke.points.push(point)
  }

  undo() {
    if (this.visible.length === 0) return
    const stroke = this.visible.pop()
    this.undone.push(stroke)
  }

  redo() {
    if (this.undone.length === 0) return
    const stroke = this.undone.pop()
    this.visible.push(stroke)
  }

  getVisible() {
    return this.visible
  }
}

module.exports = new DrawingState()
