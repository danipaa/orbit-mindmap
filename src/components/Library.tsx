import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { GripVertical, Plus, Search, X } from 'lucide-react'
import { useReactFlow } from '@xyflow/react'
import { useOrbit } from '../lib/store'
import { BRANCH, PILLARS } from '../lib/theme'
import { PRESETS } from '../lib/presets'
import type { Branch, OrbitNode, Preset } from '../lib/types'

export default function Library() {
  const open = useOrbit((s) => s.libraryOpen)
  const setOpen = useOrbit((s) => s.setLibraryOpen)
  const addFromPreset = useOrbit((s) => s.addFromPreset)
  const rf = useReactFlow<OrbitNode>()
  const [tab, setTab] = useState<Branch | 'all'>('all')
  const [q, setQ] = useState('')
  const [custom, setCustom] = useState('')
  const [customBranch, setCustomBranch] = useState<Branch>('wealth')

  const groups = useMemo(() => {
    const list = PRESETS.filter((p) => (tab === 'all' || p.branch === tab) && p.title.toLowerCase().includes(q.toLowerCase()))
    const g = new Map<string, Preset[]>()
    for (const p of list) {
      const key = `${p.branch}|${p.group}`
      g.set(key, [...(g.get(key) ?? []), p])
    }
    return [...g.entries()]
  }, [tab, q])

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640

  const quickAdd = (p: Preset) => {
    const id = addFromPreset(p)
    setTimeout(() => {
      const n = rf.getNode(id)
      if (n) rf.setCenter(n.position.x, n.position.y, { zoom: 1, duration: 800 })
    }, 60)
    if (window.innerWidth < 1024) setOpen(false)
  }

  const customPreset: Preset = { title: custom.trim() || 'New card', emoji: '✨', branch: customBranch, group: 'Custom' }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={isMobile ? { y: 500, opacity: 0 } : { x: -360, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          exit={isMobile ? { y: 500, opacity: 0 } : { x: -360, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          style={{ background: 'rgba(13,13,16,0.92)' }}
          className="glass absolute inset-x-3 bottom-3 z-40 flex h-[68vh] flex-col overflow-hidden rounded-3xl sm:inset-x-auto sm:left-4 sm:top-[76px] sm:h-auto sm:w-[320px]"
        >
          <div className="flex items-center justify-between px-4 pb-2 pt-4">
            <div>
              <div className="font-display text-base font-semibold">Card library</div>
              <div className="text-[11.5px] leading-snug text-white/45">Drag onto the map. Drop on a card to attach it there.</div>
            </div>
            <button onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white">
              <X size={16} />
            </button>
          </div>

          <div className="px-4">
            <label className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-black/30 px-3 py-2">
              <Search size={14} className="text-white/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search cards…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
              />
            </label>
            <div className="mt-2 flex gap-1">
              {(['all', ...PILLARS] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 rounded-lg px-2 py-1.5 text-[11.5px] font-medium transition ${tab === t ? 'bg-white/[0.12] text-white' : 'text-white/45 hover:text-white/80'}`}
                  style={tab === t && t !== 'all' ? { color: BRANCH[t].color } : undefined}
                >
                  {t === 'all' ? 'All' : BRANCH[t].label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
            {/* custom card */}
            <div className="rounded-2xl border border-dashed border-white/15 p-3">
              <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/40">Your own card</div>
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="Type anything…"
                className="w-full rounded-lg bg-black/30 px-3 py-2 text-sm outline-none placeholder:text-white/30"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && custom.trim()) {
                    quickAdd(customPreset)
                    setCustom('')
                  }
                }}
              />
              <div className="mt-2 flex items-center gap-1.5">
                {PILLARS.map((b) => (
                  <button
                    key={b}
                    onClick={() => setCustomBranch(b)}
                    className="h-6 flex-1 rounded-md text-[10.5px] font-semibold transition"
                    style={{
                      background: customBranch === b ? BRANCH[b].color : BRANCH[b].soft,
                      color: customBranch === b ? '#0a0a0b' : BRANCH[b].color,
                    }}
                  >
                    {BRANCH[b].label}
                  </button>
                ))}
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/orbit', JSON.stringify(customPreset))
                    e.dataTransfer.effectAllowed = 'copy'
                  }}
                  onClick={() => {
                    quickAdd(customPreset)
                    setCustom('')
                  }}
                  className="grid h-6 w-8 cursor-grab place-items-center rounded-md bg-white text-black active:cursor-grabbing"
                  title="Drag or click to add"
                >
                  <Plus size={14} />
                </div>
              </div>
            </div>

            {groups.map(([key, items]) => {
              const [branch, group] = key.split('|') as [Branch, string]
              const b = BRANCH[branch]
              return (
                <div key={key}>
                  <div className="mb-1.5 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em]" style={{ color: b.color }}>
                    <span className="h-1 w-1 rounded-full" style={{ background: b.color }} />
                    {group}
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {items.map((p) => (
                      <div
                        key={p.title + p.group}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/orbit', JSON.stringify(p))
                          e.dataTransfer.effectAllowed = 'copy'
                        }}
                        className="group flex cursor-grab transition-transform duration-200 hover:translate-x-[3px] hover:bg-white/[0.05] items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2 text-[13px] active:cursor-grabbing"
                        style={{ boxShadow: `inset 2px 0 0 ${b.color}` }}
                      >
                        <GripVertical size={13} className="shrink-0 text-white/20" />
                        <span>{p.emoji}</span>
                        <span className="flex-1 truncate text-white/85">{p.title}</span>
                        <button
                          onClick={() => quickAdd(p)}
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white/40 opacity-100 transition hover:bg-white/10 hover:text-white lg:opacity-0 lg:group-hover:opacity-100"
                          title={`Add under ${p.parent ?? b.label}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
