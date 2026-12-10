import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useReactFlow } from '@xyflow/react'
import { Star } from 'lucide-react'
import { activeMap, useOrbit } from '../lib/store'
import { branchProgress } from '../lib/graph'
import { BRANCH, MANTRAS, PILLARS } from '../lib/theme'
import type { OrbitNode } from '../lib/types'

/** Three rings — how balanced Health, Wealth and Happiness are right now. */
export function Balance() {
  const map = useOrbit(activeMap)
  const setFocusBranch = useOrbit((s) => s.setFocusBranch)
  const focusBranch = useOrbit((s) => s.focusBranch)
  const stats = useMemo(
    () =>
      PILLARS.map((b) => {
        const p = map.nodes.find((n) => n.data.kind === 'pillar' && n.data.branch === b)
        return { b, v: p ? branchProgress(map, p.id) : 0, exists: !!p }
      }),
    [map],
  )
  if (!stats.some((s) => s.exists)) return null
  return (
    <div className="glass pointer-events-auto hidden items-center gap-3 rounded-2xl px-3 py-2 md:flex">
      <span className="font-display text-[10px] uppercase tracking-[0.2em] text-white/40">Balance</span>
      {stats.map(({ b, v }) => {
        const r = 15
        const c = 2 * Math.PI * r
        return (
          <button
            key={b}
            onClick={() => setFocusBranch(focusBranch === b ? 'all' : b)}
            className="relative grid h-10 w-10 place-items-center transition hover:scale-110"
            title={`${BRANCH[b].label}: ${v}%`}
          >
            <svg width={40} height={40} className="absolute -rotate-90">
              <circle cx={20} cy={20} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={3} fill="none" />
              <motion.circle
                cx={20}
                cy={20}
                r={r}
                stroke={BRANCH[b].color}
                strokeWidth={3}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={c}
                initial={{ strokeDashoffset: c }}
                animate={{ strokeDashoffset: c - (c * v) / 100 }}
                transition={{ duration: 1.2 }}
              />
            </svg>
            <span className="text-[10px] font-semibold" style={{ color: BRANCH[b].color }}>
              {v}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Starred cards — what deserves attention today. Click to fly there. */
export function FocusStrip() {
  const nodes = useOrbit((s) => activeMap(s).nodes)
  const select = useOrbit((s) => s.select)
  const rf = useReactFlow<OrbitNode>()
  const focus = useMemo(() => nodes.filter((n) => n.data.focus && n.data.status !== 'done'), [nodes])
  if (!focus.length) return null
  return (
    <div className="glass pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5">
      <span className="flex shrink-0 items-center gap-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f5c451]">
        <Star size={13} className="fill-[#f5c451]" /> Today
      </span>
      {focus.map((n, i) => (
        <motion.button
          key={n.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 + i * 0.06 }}
          whileHover={{ y: -2 }}
          onClick={() => {
            select(n.id)
            rf.setCenter(n.position.x, n.position.y, { zoom: 1.15, duration: 900 })
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.06] bg-white/[0.04] px-2.5 py-1.5 text-[12.5px] text-white/85 hover:bg-white/[0.09]"
          style={{ boxShadow: `inset 0 -2px 0 ${BRANCH[n.data.branch].color}` }}
        >
          <span>{n.data.emoji}</span>
          <span className="max-w-[160px] truncate">{n.data.title}</span>
        </motion.button>
      ))}
    </div>
  )
}

export function Mantra() {
  const [i, setI] = useState(() => Math.floor(Math.random() * MANTRAS.length))
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % MANTRAS.length), 9000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="pointer-events-none hidden h-5 overflow-hidden text-center lg:block">
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ y: 14, opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -14, opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: 0.6 }}
          className="font-display text-[12.5px] italic tracking-wide text-white/40"
        >
          “{MANTRAS[i]}”
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function Toast() {
  const toast = useOrbit((s) => s.toast)
  const [show, setShow] = useState(false)
  useEffect(() => {
    if (!toast) return
    setShow(true)
    const t = setTimeout(() => setShow(false), 2200)
    return () => clearTimeout(t)
  }, [toast])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center sm:top-6">
      <AnimatePresence>
        {show && toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -20, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0, scale: 0.9 }}
            className="rounded-full bg-white px-4 py-2 text-sm font-medium text-black shadow-2xl"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Slow drifting light + film grain behind everything. */
export function Backdrop() {
  const blobs = [
    { c: 'rgba(52,211,153,0.10)', x: ['-10%', '5%', '-10%'], y: ['55%', '40%', '55%'], d: 26 },
    { c: 'rgba(245,196,81,0.09)', x: ['40%', '55%', '40%'], y: ['-15%', '0%', '-15%'], d: 30 },
    { c: 'rgba(255,138,107,0.09)', x: ['70%', '58%', '70%'], y: ['60%', '45%', '60%'], d: 34 },
  ]
  return (
    <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute h-[60vmax] w-[60vmax] rounded-full blur-[90px]"
          style={{ background: `radial-gradient(circle, ${b.c}, transparent 65%)` }}
          animate={{ left: b.x, top: b.y }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-overlay" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.65))]" />
    </div>
  )
}
