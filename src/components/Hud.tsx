import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useReactFlow, useStore as useFlowStore } from '@xyflow/react'
import { Maximize2, Minus, Plus, Star, X } from 'lucide-react'
import { activeMap, fitPadding, useOrbit } from '../lib/store'
import { branchProgress } from '../lib/graph'
import { BRANCH, PILLARS } from '../lib/theme'
import type { OrbitNode } from '../lib/types'

const divider = <span className="mx-1 h-7 w-px shrink-0 bg-white/[0.08]" />

/** One bar at the bottom: balance · today's focus · zoom. */
export function Dock() {
  const map = useOrbit(activeMap)
  const focusBranch = useOrbit((s) => s.focusBranch)
  const setFocusBranch = useOrbit((s) => s.setFocusBranch)
  const select = useOrbit((s) => s.select)
  const rf = useReactFlow<OrbitNode>()
  const zoom = useFlowStore((s) => s.transform[2])

  const stats = useMemo(
    () =>
      PILLARS.map((b) => {
        const p = map.nodes.find((n) => n.data.kind === 'pillar' && n.data.branch === b)
        return { b, v: p ? branchProgress(map, p.id) : 0, exists: !!p }
      }).filter((s) => s.exists),
    [map],
  )
  const focus = useMemo(() => map.nodes.filter((n) => n.data.focus && n.data.status !== 'done'), [map.nodes])

  return (
    <div className="panel pointer-events-auto flex h-[52px] max-w-full items-center rounded-2xl px-1.5">
      {stats.length > 0 && (
        <div className="hidden items-center gap-1 pl-1 md:flex">
          {stats.map(({ b, v }) => {
            const r = 13
            const c = 2 * Math.PI * r
            const on = focusBranch === b
            return (
              <button
                key={b}
                onClick={() => setFocusBranch(on ? 'all' : b)}
                className="group relative grid h-10 w-10 place-items-center rounded-xl transition-colors hover:bg-white/[0.06]"
                style={on ? { background: BRANCH[b].soft } : undefined}
                title={`${BRANCH[b].label} — ${v}% on track (click to focus)`}
              >
                <svg width={34} height={34} className="absolute -rotate-90">
                  <circle cx={17} cy={17} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={3} fill="none" />
                  <circle
                    cx={17}
                    cy={17}
                    r={r}
                    stroke={BRANCH[b].color}
                    strokeWidth={3}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={c - (c * v) / 100}
                    style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1)' }}
                  />
                </svg>
                <span className="text-[10px] font-semibold tabular-nums" style={{ color: BRANCH[b].color }}>
                  {v}
                </span>
              </button>
            )
          })}
          {divider}
        </div>
      )}

      {focus.length > 0 && (
        <>
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none]">
            <Star size={14} className="mx-1 shrink-0 fill-[#f5c451] text-[#f5c451]" />
            {focus.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  select(n.id)
                  rf.setCenter(n.position.x, n.position.y, { zoom: 1.15, duration: 700 })
                }}
                className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[12.5px] text-white/75 transition-colors hover:bg-white/[0.07] hover:text-white"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: BRANCH[n.data.branch].color }} />
                <span className="text-sm leading-none">{n.data.emoji}</span>
                <span className="max-w-[130px] truncate">{n.data.title}</span>
              </button>
            ))}
          </div>
          {divider}
        </>
      )}

      <div className="flex shrink-0 items-center gap-0.5">
        <button onClick={() => rf.zoomOut({ duration: 250 })} className="dock-btn" title="Zoom out ( - )">
          <Minus size={15} />
        </button>
        <button
          onClick={() => rf.zoomTo(1, { duration: 300 })}
          className="h-9 w-12 rounded-lg text-center text-[12px] font-medium tabular-nums text-white/70 hover:bg-white/[0.07] hover:text-white"
          title="Reset to 100%"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button onClick={() => rf.zoomIn({ duration: 250 })} className="dock-btn" title="Zoom in ( + )">
          <Plus size={15} />
        </button>
        <button onClick={() => rf.fitView({ duration: 600, padding: fitPadding() })} className="dock-btn" title="Fit everything ( F )">
          <Maximize2 size={14} />
        </button>
      </div>
    </div>
  )
}

const KEYS: [string, string][] = [
  ['Scroll / pinch', 'Zoom in & out'],
  ['+  /  −', 'Zoom in / out'],
  ['F', 'Fit the whole map'],
  ['Double-click card', 'Zoom into that card'],
  ['Drag empty space', 'Move around'],
  ['← ↑ → ↓', 'Pan the map'],
  ['1  2  3', 'Focus Health / Wealth / Happiness'],
  ['0', 'Show whole me'],
  ['Tab', 'Add a child to the selected card'],
  ['Delete', 'Delete the selected card'],
  ['Ctrl + Z', 'Undo'],
  ['Ctrl + Shift + Z', 'Redo'],
  ['L', 'Show / hide the library'],
  ['Esc', 'Deselect & show everything'],
  ['?', 'This sheet'],
]

export function ShortcutsSheet() {
  const open = useOrbit((s) => s.shortcutsOpen)
  const setOpen = useOrbit((s) => s.setShortcutsOpen)
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: 20, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="panel w-full max-w-[440px] rounded-[26px] p-5"
          >
            <div className="mb-3 flex items-center">
              <div className="font-display text-lg font-semibold">Shortcuts</div>
              <button onClick={() => setOpen(false)} className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10">
                <X size={16} />
              </button>
            </div>
            <div className="divide-y divide-white/[0.05]">
              {KEYS.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between py-2 text-[13px]">
                  <span className="text-white/60">{v}</span>
                  <kbd className="rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 font-sans text-[11.5px] text-white/85">{k}</kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toast() {
  const toast = useOrbit((s) => s.toast)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!toast) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 2000)
    return () => clearTimeout(t)
  }, [toast])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-24 z-[60] flex justify-center">
      <AnimatePresence>
        {show && toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black shadow-2xl"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Static colour light + grain. Only a GPU transform animates. */
export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="aurora absolute -inset-[20%]" />
      <div className="grain absolute inset-0 opacity-[0.045]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.6))]" />
    </div>
  )
}
