import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CornerDownLeft, Search, X } from 'lucide-react'
import { useReactFlow } from '@xyflow/react'
import { useOrbit } from '../lib/store'
import { BRANCH, PILLARS } from '../lib/theme'
import { PRESETS } from '../lib/presets'
import type { Branch, OrbitNode, Preset } from '../lib/types'

const PILLAR_EMOJI: Record<string, string> = { all: '✦', health: '🌿', wealth: '💰', happiness: '🌤️' }

export default function Library() {
  const open = useOrbit((s) => s.libraryOpen)
  const setOpen = useOrbit((s) => s.setLibraryOpen)
  const addFromPreset = useOrbit((s) => s.addFromPreset)
  const rf = useReactFlow<OrbitNode>()
  const [tab, setTab] = useState<Branch | 'all'>('all')
  const [q, setQ] = useState('')
  const [custom, setCustom] = useState('')
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: PRESETS.length }
    for (const p of PRESETS) c[p.branch] = (c[p.branch] ?? 0) + 1
    return c
  }, [])

  const groups = useMemo(() => {
    const list = PRESETS.filter((p) => (tab === 'all' || p.branch === tab) && p.title.toLowerCase().includes(q.toLowerCase()))
    const g = new Map<string, Preset[]>()
    for (const p of list) {
      const key = `${p.branch}|${p.group}`
      g.set(key, [...(g.get(key) ?? []), p])
    }
    return [...g.entries()]
  }, [tab, q])

  const customBranch: Branch = tab === 'all' ? 'custom' : tab

  const quickAdd = (p: Pick<Preset, 'title' | 'emoji' | 'branch' | 'parent'>) => {
    const id = addFromPreset(p)
    requestAnimationFrame(() => {
      const n = rf.getNode(id)
      if (n) rf.setCenter(n.position.x, n.position.y, { zoom: Math.max(rf.getZoom(), 0.9), duration: 600 })
    })
    if (window.innerWidth < 1024) setOpen(false)
  }

  const addCustom = () => {
    if (!custom.trim()) return
    quickAdd({ title: custom.trim(), emoji: '✨', branch: customBranch })
    setCustom('')
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={isMobile ? { y: 500 } : { x: -340, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          exit={isMobile ? { y: 500 } : { x: -340, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          className="panel absolute inset-x-2 bottom-2 z-40 flex h-[70vh] flex-col overflow-hidden rounded-[26px] sm:inset-x-auto sm:bottom-4 sm:left-4 sm:top-[84px] sm:h-auto sm:w-[316px]"
        >
          {/* header */}
          <div className="px-4 pt-4">
            <div className="flex items-center gap-2">
              <div className="font-display text-[15px] font-semibold tracking-tight">Library</div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10.5px] text-white/45">{counts.all} cards</span>
              <button onClick={() => setOpen(false)} className="ml-auto grid h-7 w-7 place-items-center rounded-lg text-white/40 hover:bg-white/10 hover:text-white">
                <X size={15} />
              </button>
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-white/40">Click to add, or drag onto any card to attach it there.</p>

            {/* pillar tabs */}
            <div className="mt-3 grid grid-cols-4 gap-1 rounded-2xl bg-black/40 p-1">
              {(['all', ...PILLARS] as const).map((t) => {
                const active = tab === t
                const color = t === 'all' ? '#ffffff' : BRANCH[t].color
                return (
                  <button key={t} onClick={() => setTab(t)} className="relative flex flex-col items-center gap-0.5 rounded-xl py-1.5">
                    {active && (
                      <motion.span
                        layoutId="lib-tab"
                        className="absolute inset-0 rounded-xl"
                        style={{ background: t === 'all' ? 'rgba(255,255,255,0.1)' : BRANCH[t].soft, boxShadow: `inset 0 0 0 1px ${color}40` }}
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative text-sm leading-none">{PILLAR_EMOJI[t]}</span>
                    <span className="relative text-[10.5px] font-medium" style={{ color: active ? color : 'rgba(255,255,255,0.45)' }}>
                      {t === 'all' ? 'All' : BRANCH[t].label}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* search */}
            <label className="mt-2 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-black/30 px-3 py-2 focus-within:border-white/20">
              <Search size={14} className="text-white/35" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="w-full bg-transparent text-[13px] outline-none placeholder:text-white/30"
              />
            </label>
          </div>

          {/* tiles */}
          <div className="mt-3 flex-1 overflow-y-auto px-4 pb-3">
            {groups.map(([key, items]) => {
              const [branch, group] = key.split('|') as [Branch, string]
              const b = BRANCH[branch]
              return (
                <section key={key} className="mb-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-[2px] w-3 rounded-full" style={{ background: b.color }} />
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em]" style={{ color: b.color }}>
                      {group}
                    </span>
                    <span className="text-[10px] text-white/25">{items.length}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {items.map((p) => (
                      <div
                        key={p.title + p.group}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('application/orbit', JSON.stringify(p))
                          e.dataTransfer.effectAllowed = 'copy'
                        }}
                        onClick={() => quickAdd(p)}
                        className="tile group relative flex min-h-[58px] cursor-pointer select-none flex-col justify-between rounded-xl px-2.5 py-2"
                        style={{ ['--c' as string]: b.color, ['--s' as string]: b.soft }}
                        title={`Add under ${p.parent ?? b.label}`}
                      >
                        <span className="text-[17px] leading-none">{p.emoji}</span>
                        <span className="mt-1.5 line-clamp-2 pr-3 text-[11.5px] font-medium leading-tight text-white/80 group-hover:text-white">{p.title}</span>
                        <span className="tile-plus absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full text-[11px] font-bold leading-none text-black">+</span>
                      </div>
                    ))}
                  </div>
                </section>
              )
            })}
            {groups.length === 0 && <div className="py-10 text-center text-sm text-white/35">No cards match — add it as your own below.</div>}
          </div>

          {/* own card */}
          <div className="border-t border-white/[0.06] p-3">
            <div className="flex items-center gap-2 rounded-xl bg-black/40 py-1.5 pl-3 pr-1.5 focus-within:ring-1 focus-within:ring-white/20">
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: BRANCH[customBranch].color }} />
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustom()}
                placeholder={`Your own ${tab === 'all' ? '' : BRANCH[tab].label.toLowerCase() + ' '}card…`}
                className="w-full bg-transparent text-[13px] outline-none placeholder:text-white/30"
              />
              <button
                onClick={addCustom}
                disabled={!custom.trim()}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-black transition disabled:opacity-20"
              >
                <CornerDownLeft size={14} />
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
