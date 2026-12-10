import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ChevronsDownUp, ChevronsUpDown, Copy, Plus, Star, Trash2, X } from 'lucide-react'
import { useReactFlow } from '@xyflow/react'
import { activeMap, useOrbit } from '../lib/store'
import { BRANCH, EMOJI_PICKS, PILLARS, STATUS } from '../lib/theme'
import type { Branch, OrbitNode, Status } from '../lib/types'

const label = 'mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/40'

export default function Inspector() {
  const node = useOrbit((s) => activeMap(s).nodes.find((n) => n.id === s.selectedId))
  const childCount = useOrbit((s) => (s.selectedId ? activeMap(s).edges.filter((e) => e.source === s.selectedId).length : 0))
  const update = useOrbit((s) => s.updateNode)
  const select = useOrbit((s) => s.select)
  const addChild = useOrbit((s) => s.addChild)
  const del = useOrbit((s) => s.deleteNode)
  const dup = useOrbit((s) => s.duplicateNode)
  const toggleCollapse = useOrbit((s) => s.toggleCollapse)
  const rf = useReactFlow<OrbitNode>()
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)

  const d = node?.data
  const b = d ? BRANCH[d.branch] : BRANCH.core

  const setStatus = (s: Status) => {
    if (!node) return
    update(node.id, { status: s, progress: s === 'done' ? 100 : node.data.progress })
    if (s === 'done' && node.data.status !== 'done') {
      confetti({ particleCount: 110, spread: 75, startVelocity: 38, origin: { x: 0.8, y: 0.6 }, colors: [b.color, '#ffffff', '#f5c451'] })
    }
  }

  return (
    <AnimatePresence>
      {node && d && (
        <motion.aside
          key="inspector"
          initial={{ y: 40, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 40, opacity: 0, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="glass absolute inset-x-3 bottom-3 z-40 max-h-[70vh] overflow-y-auto rounded-3xl p-4 sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-[76px] sm:max-h-[calc(100vh-96px)] sm:w-[340px]"
          style={{ background: 'rgba(13,13,16,0.92)', boxShadow: `0 30px 80px rgba(0,0,0,0.6), inset 0 1px 0 ${b.color}33` }}
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="rounded-full px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.14em]" style={{ background: b.soft, color: b.color }}>
              {d.kind === 'root' ? 'You' : `${b.label} · ${d.kind}`}
            </span>
            <button onClick={() => select(null)} className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-white/50 hover:bg-white/10 hover:text-white">
              <X size={16} />
            </button>
          </div>

          {/* title + emoji */}
          <div className="flex items-start gap-2">
            <button
              onClick={() => setEmojiOpen((v) => !v)}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/[0.08] bg-black/30 text-2xl transition hover:scale-105"
            >
              {d.emoji}
            </button>
            <div className="flex-1">
              <input
                value={d.title}
                onChange={(e) => update(node.id, { title: e.target.value })}
                className="font-display w-full rounded-xl bg-transparent px-1 py-1 text-lg font-semibold outline-none focus:bg-black/30"
              />
              {d.kind === 'root' && (
                <input
                  value={d.subtitle ?? ''}
                  placeholder="Your mantra…"
                  onChange={(e) => update(node.id, { subtitle: e.target.value })}
                  className="w-full rounded-lg bg-transparent px-1 py-0.5 text-sm text-white/60 outline-none focus:bg-black/30"
                />
              )}
            </div>
          </div>
          <AnimatePresence>
            {emojiOpen && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-2 grid grid-cols-8 gap-1 rounded-2xl bg-black/30 p-2">
                  {EMOJI_PICKS.map((e) => (
                    <button
                      key={e}
                      onClick={() => {
                        update(node.id, { emoji: e })
                        setEmojiOpen(false)
                      }}
                      className="grid h-8 place-items-center rounded-lg text-lg transition hover:scale-125 hover:bg-white/10"
                    >
                      {e}
                    </button>
                  ))}
                  <input
                    placeholder="or type"
                    maxLength={4}
                    onChange={(e) => e.target.value && update(node.id, { emoji: e.target.value })}
                    className="col-span-8 mt-1 rounded-lg bg-white/[0.05] px-2 py-1 text-center text-sm outline-none"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {d.kind !== 'root' && (
            <>
              {/* status */}
              <div className="mt-4">
                <span className={label}>Status</span>
                <div className="grid grid-cols-5 gap-1 rounded-xl bg-black/30 p-1">
                  {(Object.keys(STATUS) as Status[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(s)}
                      className="relative rounded-lg py-1.5 text-[11px] font-medium transition"
                      style={{ color: d.status === s ? '#0a0a0b' : 'rgba(255,255,255,0.55)' }}
                    >
                      {d.status === s && (
                        <motion.span layoutId="status-pill" className="absolute inset-0 rounded-lg" style={{ background: STATUS[s].color }} />
                      )}
                      <span className="relative">{STATUS[s].label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <span className={label}>Progress</span>
                  <span className="font-display text-sm font-semibold" style={{ color: b.color }}>
                    {d.progress}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={d.progress}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    update(node.id, { progress: v, status: v === 100 ? 'done' : d.status === 'done' ? 'active' : d.status })
                    if (v === 100 && d.status !== 'done')
                      confetti({ particleCount: 90, spread: 70, origin: { x: 0.8, y: 0.6 }, colors: [b.color, '#ffffff'] })
                  }}
                  className="orbit-range w-full"
                  style={{ ['--c' as string]: b.color, ['--p' as string]: `${d.progress}%` }}
                />
              </div>

              {/* focus */}
              <button
                onClick={() => update(node.id, { focus: !d.focus })}
                className="mt-4 flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition"
                style={{
                  borderColor: d.focus ? 'rgba(245,196,81,0.5)' : 'rgba(255,255,255,0.07)',
                  background: d.focus ? 'rgba(245,196,81,0.1)' : 'rgba(0,0,0,0.25)',
                }}
              >
                <motion.span animate={{ rotate: d.focus ? 72 : 0, scale: d.focus ? 1.15 : 1 }}>
                  <Star size={18} className={d.focus ? 'fill-[#f5c451] text-[#f5c451]' : 'text-white/40'} />
                </motion.span>
                <span className="flex-1">
                  <span className="block text-sm font-medium">{d.focus ? 'In today’s focus' : 'Add to today’s focus'}</span>
                  <span className="block text-[11px] text-white/40">Starred cards show in the focus strip</span>
                </span>
              </button>

              {/* branch */}
              <div className="mt-4">
                <span className={label}>Colour / pillar</span>
                <div className="grid grid-cols-4 gap-1">
                  {([...PILLARS, 'custom'] as Branch[]).map((br) => (
                    <button
                      key={br}
                      onClick={() => update(node.id, { branch: br })}
                      className="rounded-lg py-1.5 text-[11px] font-semibold transition"
                      style={{
                        background: d.branch === br ? BRANCH[br].color : BRANCH[br].soft,
                        color: d.branch === br ? '#0a0a0b' : BRANCH[br].color,
                      }}
                    >
                      {BRANCH[br].label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* notes */}
          <div className="mt-4">
            <span className={label}>Notes · why it matters · next step</span>
            <textarea
              value={d.notes}
              onChange={(e) => update(node.id, { notes: e.target.value })}
              rows={4}
              placeholder="Write the next tiny step…"
              className="w-full resize-y rounded-2xl border border-white/[0.06] bg-black/30 px-3 py-2.5 text-[13px] leading-relaxed text-white/85 outline-none placeholder:text-white/25 focus:border-white/20"
            />
          </div>

          {/* actions */}
          <div className="mt-3 grid grid-cols-2 gap-1.5 text-[12.5px]">
            <button
              onClick={() => {
                const id = addChild(node.id)
                setTimeout(() => {
                  const n = rf.getNode(id)
                  if (n) rf.setCenter(n.position.x, n.position.y, { zoom: Math.max(rf.getZoom(), 0.9), duration: 700 })
                }, 60)
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-white py-2.5 font-semibold text-black transition hover:bg-white/90 active:scale-[0.98]"
            >
              <Plus size={15} /> Add child <kbd className="ml-1 rounded bg-black/10 px-1 text-[10px]">Tab</kbd>
            </button>
            {childCount > 0 ? (
              <button
                onClick={() => toggleCollapse(node.id)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] py-2.5 text-white/80 transition hover:bg-white/[0.1]"
              >
                {d.collapsed ? <ChevronsUpDown size={15} /> : <ChevronsDownUp size={15} />}
                {d.collapsed ? 'Expand' : 'Collapse'}
              </button>
            ) : (
              <span />
            )}
            {d.kind !== 'root' && (
              <>
                <button
                  onClick={() => dup(node.id)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-white/[0.06] py-2.5 text-white/80 transition hover:bg-white/[0.1]"
                >
                  <Copy size={14} /> Duplicate
                </button>
                <button
                  onClick={() => {
                    if (confirmDel) {
                      del(node.id)
                      setConfirmDel(false)
                    } else {
                      setConfirmDel(true)
                      setTimeout(() => setConfirmDel(false), 2500)
                    }
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 transition ${confirmDel ? 'bg-red-500 text-white' : 'bg-white/[0.06] text-red-300/80 hover:bg-red-500/15'}`}
                >
                  <Trash2 size={14} /> {confirmDel ? 'Tap to confirm' : 'Delete'}
                </button>
              </>
            )}
          </div>
          {d.kind !== 'root' && childCount > 0 && (
            <p className="mt-2 text-center text-[10.5px] text-white/30">Deleting keeps its children — they move up a level. Ctrl+Z undoes.</p>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
