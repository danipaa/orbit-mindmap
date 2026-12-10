import { memo, useMemo } from 'react'
import { getBezierPath, Position, useInternalNode, type EdgeProps, type InternalNode } from '@xyflow/react'
import { motion } from 'framer-motion'
import type { OrbitData, OrbitNode } from '../lib/types'
import { BRANCH } from '../lib/theme'
import { useOrbit } from '../lib/store'

type IN = InternalNode<OrbitNode>

function center(n: IN) {
  const w = n.measured?.width ?? 0
  const h = n.measured?.height ?? 0
  return { x: n.internals.positionAbsolute.x + w / 2, y: n.internals.positionAbsolute.y + h / 2, w, h }
}

function intersection(node: IN, other: IN) {
  const a = center(node)
  const b = center(other)
  if ((node.data as OrbitData).kind === 'root') {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const r = a.w / 2
    return { x: a.x + (dx / len) * r, y: a.y + (dy / len) * r }
  }
  const w = a.w / 2
  const h = a.h / 2
  const xx1 = (b.x - a.x) / (2 * w) - (b.y - a.y) / (2 * h)
  const yy1 = (b.x - a.x) / (2 * w) + (b.y - a.y) / (2 * h)
  const k = 1 / (Math.abs(xx1) + Math.abs(yy1) || 1)
  const xx3 = k * xx1
  const yy3 = k * yy1
  return { x: w * (xx3 + yy3) + a.x, y: h * (-xx3 + yy3) + a.y }
}

function side(node: IN, p: { x: number; y: number }) {
  const c = center(node)
  const dx = (p.x - c.x) / (c.w || 1)
  const dy = (p.y - c.y) / (c.h || 1)
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? Position.Right : Position.Left
  return dy > 0 ? Position.Bottom : Position.Top
}

function FloatingEdge({ id, source, target }: EdgeProps) {
  const s = useInternalNode<OrbitNode>(source)
  const t = useInternalNode<OrbitNode>(target)
  const focusBranch = useOrbit((st) => st.focusBranch)
  // Flowing light only on the lines touching the selected card (keeps the canvas fast).
  const active = useOrbit((st) => st.selectedId === source || st.selectedId === target)
  const dur = useMemo(() => 1.8 + Math.random() * 1.2, [])
  if (!s || !t || !s.measured?.width || !t.measured?.width) return null

  const sp = intersection(s, t)
  const tp = intersection(t, s)
  const [path] = getBezierPath({
    sourceX: sp.x,
    sourceY: sp.y,
    sourcePosition: side(s, sp),
    targetX: tp.x,
    targetY: tp.y,
    targetPosition: side(t, tp),
    curvature: 0.3,
  })

  const data = t.data as OrbitData
  const color = BRANCH[data.branch].color
  const dim = focusBranch !== 'all' && data.branch !== focusBranch
  const muted = data.status === 'later' || data.status === 'paused'

  return (
    <g style={{ opacity: dim ? 0.06 : 1, transition: 'opacity .5s ease' }}>
      {active && <path d={path} fill="none" stroke={color} strokeOpacity={0.18} strokeWidth={8} />}
      {muted ? (
        <path id={id} d={path} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={1.4} strokeDasharray="4 6" />
      ) : (
        <motion.path
          id={id}
          d={path}
          fill="none"
          stroke={color}
          strokeOpacity={active ? 0.95 : 0.5}
          strokeWidth={active ? 2.2 : 1.5}
          initial={{ pathLength: 0 } as never}
          animate={{ pathLength: 1 } as never}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      )}
      {active && !dim && (
        <>
          <circle r={3} fill={color}>
            <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={path} />
          </circle>
          <circle r={2} fill="#fff" opacity={0.8}>
            <animateMotion dur={`${dur}s`} begin={`${dur / 2}s`} repeatCount="indefinite" path={path} />
          </circle>
        </>
      )}
    </g>
  )
}

export default memo(FloatingEdge)
