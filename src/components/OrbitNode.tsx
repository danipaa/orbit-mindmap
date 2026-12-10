import { memo, useMemo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import type { OrbitNode } from '../lib/types'
import { BRANCH, STATUS } from '../lib/theme'
import { activeMap, useOrbit } from '../lib/store'
import { branchProgress, descendantIds } from '../lib/graph'

const DELAY = { root: 0, pillar: 0.2, branch: 0.45, leaf: 0.7 }

function Ring({ value, color, size = 46 }: { value: number; color: string; size?: number }) {
  const r = size / 2 - 3
  const c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} className="absolute inset-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={3} />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c - (c * value) / 100 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  )
}

function OrbitNodeView({ id, data, selected }: NodeProps<OrbitNode>) {
  const focusBranch = useOrbit((s) => s.focusBranch)
  const isDrop = useOrbit((s) => s.dropTargetId === id)
  const hiddenCount = useOrbit((s) => (data.collapsed ? descendantIds(activeMap(s).edges, id).length : 0))
  const progress = useOrbit((s) => (data.kind === 'pillar' ? branchProgress(activeMap(s), id) : 0))
  const b = BRANCH[data.branch]
  const dim = focusBranch !== 'all' && data.kind !== 'root' && data.branch !== focusBranch
  const delay = useMemo(() => DELAY[data.kind] + Math.random() * 0.2, [data.kind])

  const ring = selected
    ? `0 0 0 2px ${b.color}, 0 0 36px ${b.glow}`
    : isDrop
      ? `0 0 0 2px ${b.color}, 0 0 48px ${b.glow}`
      : data.focus
        ? `0 0 0 1px rgba(245,196,81,0.55), 0 0 26px rgba(245,196,81,0.25)`
        : '0 10px 30px rgba(0,0,0,0.45)'

  const handle = <Handle type="source" position={Position.Bottom} className="orbit-handle" />

  const collapsedBadge = hiddenCount > 0 && (
    <span
      className="absolute -right-2 -top-2 rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-black"
      style={{ background: b.color }}
    >
      +{hiddenCount}
    </span>
  )

  if (data.kind === 'root') {
    return (
      <motion.div
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 14 }}
        className="relative grid h-[184px] w-[184px] place-items-center"
      >
        <motion.div
          className="pointer-events-none absolute -inset-10 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.16), transparent 62%)' }}
          animate={{ scale: [1, 1.14, 1], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: 'conic-gradient(from 0deg, #34d399, #f5c451, #ff8a6b, #34d399)', boxShadow: selected ? '0 0 50px rgba(255,255,255,0.35)' : undefined }}
          animate={{ rotate: 360 }}
          transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_30%_25%,#1c1c21,#0a0a0c_70%)]" />
        <div className="relative px-5 text-center">
          <div className="text-3xl leading-none">{data.emoji}</div>
          <div className="font-display mt-1.5 text-[22px] font-semibold tracking-tight text-white">{data.title}</div>
          {data.subtitle && <div className="mt-0.5 text-[11px] leading-tight text-white/50">{data.subtitle}</div>}
        </div>
        {handle}
      </motion.div>
    )
  }

  if (data.kind === 'pillar') {
    return (
      <motion.div
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: dim ? 0.12 : 1 }}
        whileHover={{ scale: 1.04 }}
        transition={{ type: 'spring', stiffness: 160, damping: 15, delay: dim ? 0 : delay }}
        className="relative flex w-[212px] items-center gap-3 rounded-[22px] border px-3.5 py-3"
        style={{
          borderColor: `${b.color}55`,
          background: `linear-gradient(135deg, ${b.soft}, rgba(14,14,17,0.96) 60%)`,
          boxShadow: ring,
        }}
      >
        <div className="relative grid h-[46px] w-[46px] shrink-0 place-items-center">
          <Ring value={progress} color={b.color} />
          <span className="text-xl">{data.emoji}</span>
        </div>
        <div className="min-w-0">
          <div className="font-display text-[19px] font-semibold leading-tight" style={{ color: b.color }}>
            {data.title}
          </div>
          <div className="text-[11px] text-white/45">{progress}% on track</div>
        </div>
        {collapsedBadge}
        {handle}
      </motion.div>
    )
  }

  const isBranch = data.kind === 'branch'
  const st = STATUS[data.status]
  return (
    <motion.div
      initial={{ scale: 0.3, opacity: 0 }}
      animate={{ scale: 1, opacity: dim ? 0.12 : data.status === 'later' || data.status === 'paused' ? 0.72 : 1 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 170, damping: 16, delay: dim ? 0 : delay }}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.08] ${isBranch ? 'w-[196px] px-3.5 py-3' : 'w-[168px] px-3 py-2.5'}`}
      style={{
        background: data.vision
          ? 'linear-gradient(135deg, rgba(245,196,81,0.16), rgba(14,14,17,0.97) 65%)'
          : isBranch
            ? `linear-gradient(135deg, ${b.soft}, rgba(16,16,19,0.96) 55%)`
            : 'rgba(16,16,19,0.94)',
        boxShadow: ring,
        borderColor: data.vision ? 'rgba(245,196,81,0.5)' : undefined,
      }}
    >
      <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full" style={{ background: b.color, opacity: isBranch ? 1 : 0.7 }} />
      {data.vision && <div className="shimmer pointer-events-none absolute inset-0" />}
      <div className="flex items-start gap-2">
        <span className={isBranch ? 'text-xl leading-none' : 'text-base leading-none'}>{data.emoji}</span>
        <div className="min-w-0 flex-1">
          <div
            className={`line-clamp-2 font-medium leading-snug text-white/90 ${isBranch ? 'font-display text-[14.5px] font-semibold' : 'text-[12.5px]'}`}
          >
            {data.title}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: st.color, boxShadow: `0 0 6px ${st.color}` }} />
            {st.label}
            {data.progress > 0 && data.status !== 'done' && <span className="ml-auto normal-case tracking-normal">{data.progress}%</span>}
          </div>
        </div>
        {data.focus && <Star size={13} className="mt-0.5 shrink-0 fill-[#f5c451] text-[#f5c451]" />}
      </div>
      {(data.progress > 0 || data.status === 'done') && (
        <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: b.color }}
            initial={{ width: 0 }}
            animate={{ width: `${data.status === 'done' ? 100 : data.progress}%` }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      )}
      {collapsedBadge}
      {handle}
    </motion.div>
  )
}

export default memo(OrbitNodeView)
