import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useReactFlow } from '@xyflow/react'
import { ChevronDown, Download, FileJson, Image, Keyboard, LayoutGrid, Library, Redo2, Sparkles, Undo2, Upload } from 'lucide-react'
import { activeMap, fitPadding, useOrbit } from '../lib/store'
import { BRANCH, PILLARS } from '../lib/theme'
import type { Branch, MindMap, OrbitNode } from '../lib/types'
import { exportJSON, exportPNG } from '../lib/exporters'

function Logo() {
  return (
    <div className="relative grid h-9 w-9 place-items-center">
      {['#f5c451', '#34d399', '#ff8a6b'].map((c, i) => (
        <motion.span
          key={c}
          className="absolute h-9 w-[14px] rounded-[50%] border-[1.5px]"
          style={{ borderColor: c }}
          initial={{ rotate: i * 60 }}
          animate={{ rotate: i * 60 + 360 }}
          transition={{ duration: 14 + i * 4, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      <span className="h-2 w-2 rounded-full bg-white shadow-[0_0_10px_white]" />
    </div>
  )
}

const btn =
  'grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-white/70 transition hover:bg-white/[0.08] hover:text-white active:scale-95 disabled:opacity-30'

export default function TopBar() {
  const map = useOrbit(activeMap)
  const focusBranch = useOrbit((s) => s.focusBranch)
  const setFocusBranch = useOrbit((s) => s.setFocusBranch)
  const setManagerOpen = useOrbit((s) => s.setManagerOpen)
  const libraryOpen = useOrbit((s) => s.libraryOpen)
  const setLibraryOpen = useOrbit((s) => s.setLibraryOpen)
  const undo = useOrbit((s) => s.undo)
  const redo = useOrbit((s) => s.redo)
  const canUndo = useOrbit((s) => s.past.length > 0)
  const canRedo = useOrbit((s) => s.future.length > 0)
  const tidy = useOrbit((s) => s.tidy)
  const importMap = useOrbit((s) => s.importMap)
  const showToast = useOrbit((s) => s.showToast)
  const setShortcutsOpen = useOrbit((s) => s.setShortcutsOpen)
  const rf = useReactFlow<OrbitNode>()
  const [menu, setMenu] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const chips: (Branch | 'all')[] = ['all', ...PILLARS]

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-wrap items-start gap-2 p-3 sm:p-4">
      <div className="panel pointer-events-auto flex items-center gap-2 rounded-2xl py-1.5 pl-2 pr-1.5">
        <span className="hidden sm:block"><Logo /></span>
        <button
          onClick={() => setManagerOpen(true)}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/[0.06]"
        >
          <span className="text-lg">{map.emoji}</span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-[10px] uppercase tracking-[0.22em] text-white/40">Orbit</span>
            <span className="max-w-[96px] truncate text-sm font-semibold sm:max-w-[200px]">{map.name}</span>
          </span>
          <ChevronDown size={14} className="text-white/40" />
        </button>
      </div>

      <nav className="panel pointer-events-auto order-3 flex w-full items-center gap-1 overflow-x-auto rounded-2xl p-1 sm:order-none sm:mx-auto sm:w-auto">
        {chips.map((c) => {
          const active = focusBranch === c
          const color = c === 'all' ? '#ffffff' : BRANCH[c].color
          return (
            <button
              key={c}
              onClick={() => setFocusBranch(c)}
              className="relative flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-[13px] font-medium transition sm:flex-none"
              style={{ color: active ? (c === 'all' ? '#0a0a0b' : '#0a0a0b') : 'rgba(255,255,255,0.6)' }}
            >
              {active && (
                <motion.span
                  layoutId="chip"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: color, boxShadow: `0 0 24px ${color}66` }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                {c !== 'all' && !active && <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />}
                {c === 'all' ? 'Whole me' : BRANCH[c].label}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="panel pointer-events-auto ml-auto flex items-center gap-1 rounded-2xl p-1 sm:ml-0">
        <button className={btn} onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <Undo2 size={16} />
        </button>
        <button className={`${btn} hidden sm:grid`} onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
          <Redo2 size={16} />
        </button>
        <button
          className={btn}
          title="Tidy layout"
          onClick={() => {
            tidy()
            setTimeout(() => rf.fitView({ duration: 900, padding: fitPadding() }), 50)
          }}
        >
          <Sparkles size={16} />
        </button>
        <div className="relative">
          <button className={btn} onClick={() => setMenu((v) => !v)} title="Export / import">
            <Download size={16} />
          </button>
          <AnimatePresence>
            {menu && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                className="panel absolute right-0 top-11 w-48 rounded-2xl p-1.5 text-sm shadow-2xl"
                onMouseLeave={() => setMenu(false)}
              >
                {[
                  { icon: Image, label: 'Export PNG', fn: () => exportPNG(rf, map.name).then(() => showToast('PNG saved')) },
                  { icon: FileJson, label: 'Export JSON', fn: () => exportJSON(map) },
                  { icon: Upload, label: 'Import JSON', fn: () => fileRef.current?.click() },
                ].map(({ icon: I, label, fn }) => (
                  <button
                    key={label}
                    onClick={() => {
                      setMenu(false)
                      fn()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-white/80 transition hover:bg-white/[0.07]"
                  >
                    <I size={15} /> {label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (!f) return
              try {
                const m = JSON.parse(await f.text()) as MindMap
                if (!Array.isArray(m.nodes) || !Array.isArray(m.edges)) throw new Error()
                importMap(m)
              } catch {
                showToast('That file is not an Orbit map')
              }
            }}
          />
        </div>
        <button className={`${btn} hidden sm:grid`} title="Shortcuts ( ? )" onClick={() => setShortcutsOpen(true)}>
          <Keyboard size={16} />
        </button>
        <button className={`${btn} hidden sm:grid`} title="Maps" onClick={() => setManagerOpen(true)}>
          <LayoutGrid size={16} />
        </button>
        <button
          className={`${btn} ${libraryOpen ? '!bg-white !text-black' : ''}`}
          title="Card library"
          onClick={() => setLibraryOpen(!libraryOpen)}
        >
          <Library size={16} />
        </button>
      </div>
    </header>
  )
}
