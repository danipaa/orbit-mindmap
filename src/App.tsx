import { useEffect } from 'react'
import { ReactFlowProvider, useReactFlow } from '@xyflow/react'
import Canvas from './components/Canvas'
import TopBar from './components/TopBar'
import Library from './components/Library'
import Inspector from './components/Inspector'
import MapManager from './components/MapManager'
import { Backdrop, Dock, ShortcutsSheet, Toast } from './components/Hud'
import { fitPadding, useOrbit } from './lib/store'
import type { OrbitNode } from './lib/types'

function Shortcuts() {
  const rf = useReactFlow<OrbitNode>()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable="true"]')) return
      const s = useOrbit.getState()
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        e.shiftKey ? s.redo() : s.undo()
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        s.redo()
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && s.selectedId) {
        s.deleteNode(s.selectedId)
      } else if (e.key === 'Tab' && s.selectedId) {
        e.preventDefault()
        const id = s.addChild(s.selectedId)
        setTimeout(() => {
          const n = rf.getNode(id)
          if (n) rf.setCenter(n.position.x, n.position.y, { zoom: Math.max(rf.getZoom(), 0.9), duration: 600 })
        }, 60)
      } else if (e.key === '+' || e.key === '=') {
        rf.zoomIn({ duration: 220 })
      } else if (e.key === '-' || e.key === '_') {
        rf.zoomOut({ duration: 220 })
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        const v = rf.getViewport()
        const step = e.shiftKey ? 320 : 120
        const dx = e.key === 'ArrowLeft' ? step : e.key === 'ArrowRight' ? -step : 0
        const dy = e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0
        rf.setViewport({ x: v.x + dx, y: v.y + dy, zoom: v.zoom }, { duration: 200 })
      } else if (e.key === '?') {
        s.setShortcutsOpen(!s.shortcutsOpen)
      } else if (e.key.toLowerCase() === 'l' && !mod) {
        s.setLibraryOpen(!s.libraryOpen)
      } else if (e.key === 'Escape') {
        s.setShortcutsOpen(false)
        s.setManagerOpen(false)
        s.select(null)
        s.setFocusBranch('all')
      } else if (e.key.toLowerCase() === 'f' && !mod) {
        rf.fitView({ duration: 700, padding: fitPadding() })
      } else if (e.key === '1') s.setFocusBranch('health')
      else if (e.key === '2') s.setFocusBranch('wealth')
      else if (e.key === '3') s.setFocusBranch('happiness')
      else if (e.key === '0') s.setFocusBranch('all')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [rf])
  return null
}

export default function App() {
  const activeId = useOrbit((s) => s.activeId)
  const libraryOpen = useOrbit((s) => s.libraryOpen)
  const inspecting = useOrbit((s) => s.selectedId !== null)
  return (
    <ReactFlowProvider key={activeId}>
      <div className="relative h-[100dvh] w-full overflow-hidden">
        <Backdrop />
        <div className="absolute inset-0">
          <Canvas />
        </div>
        <TopBar />
        <Library />
        <Inspector />
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center px-2 transition-[padding] duration-300 sm:bottom-4 sm:px-4 ${libraryOpen ? 'sm:pl-[348px]' : ''} ${inspecting ? 'sm:pr-[372px]' : ''}`}
        >
          <Dock />
        </div>
        <MapManager />
        <ShortcutsSheet />
        <Toast />
        <Shortcuts />
      </div>
    </ReactFlowProvider>
  )
}
