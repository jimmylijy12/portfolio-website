import Foundation
import CoreGraphics
// usage: swipe x1 y1 x2 y2 durationMs  (screen points)
let a = CommandLine.arguments.dropFirst().map { Double($0)! }
let (x1, y1, x2, y2, ms) = (a[0], a[1], a[2], a[3], a[4])
let src = CGEventSource(stateID: .hidSystemState)
func post(_ t: CGEventType, _ x: Double, _ y: Double) {
  CGEvent(mouseEventSource: src, mouseType: t, mouseCursorPosition: CGPoint(x: x, y: y), mouseButton: .left)?.post(tap: .cghidEventTap)
}
post(.leftMouseDown, x1, y1)
let steps = 24
for i in 1...steps {
  let t = Double(i) / Double(steps)
  let e = 1 - pow(1 - t, 2)
  post(.leftMouseDragged, x1 + (x2 - x1) * e, y1 + (y2 - y1) * e)
  usleep(useconds_t(ms * 1000 / Double(steps)))
}
post(.leftMouseUp, x2, y2)
