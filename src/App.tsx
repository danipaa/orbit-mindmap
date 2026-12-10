import { useEffect } from 'react'
import { ReactFlowProvider, useReactFlow } from '@xyflow/react'
import Canvas from './components/Canvas'
import TopBar from './components/TopBar'
import Library from './components/Library'
import Inspector from './components/Inspector'
import MapManager from './components/MapManager'
import { Backdrop, Balance, FocusStrip, Mantra, Toast } from './components/Hud'
import { useOrbit } from './lib/store'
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
      } else if (e.key === 'Escape') {
        s.select(null)
        s.setFocusBranch('all')
      } else if (e.key.toLowerCase() === 'f' && !mod) {
        rf.fitView({ duration: 800, padding: 0.12 })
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
        <div className={`pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center gap-2 px-3 transition-[padding] duration-500 sm:bottom-4 ${libraryOpen ? 'lg:pl-[340px]' : ''}`}>
          <Mantra />
          <div className="flex max-w-full items-center gap-2">
            <Balance />
            <FocusStrip />
          </div>
        </div>
        <MapManager />
        <Toast />
        <Shortcuts />
      </div>
    </ReactFlowProvider>
  )
}
