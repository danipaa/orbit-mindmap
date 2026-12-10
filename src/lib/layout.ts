import type { OrbitEdge, OrbitNode } from './types'
import { childrenMap } from './graph'

const RADII = [0, 270, 570, 870]
const radiusFor = (depth: number) => RADII[depth] ?? RADII[RADII.length - 1] + (depth - 3) * 300

/**
 * Radial tree layout: you in the centre, pillars around you, everything else
 * fanning outward. Angular space is shared by how many leaves each branch holds,
 * and outer leaves alternate between two rings so neighbours never collide.
 * Node origin is the centre (ReactFlow nodeOrigin = [0.5, 0.5]).
 */
export function radialLayout(nodes: OrbitNode[], edges: OrbitEdge[]): OrbitNode[] {
  const root = nodes.find((n) => n.data.kind === 'root') ?? nodes[0]
  if (!root) return nodes
  const cm = childrenMap(edges)
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const kids = (id: string) =>
    (cm.get(id) ?? []).filter((c) => byId.has(c))

  // Build a tree (first parent wins), skipping cycles.
  const tree = new Map<string, string[]>()
  const seen = new Set<string>([root.id])
  const queue = [root.id]
  while (queue.length) {
    const id = queue.shift()!
    const list: string[] = []
    for (const c of kids(id)) {
      if (seen.has(c)) continue
      seen.add(c)
      list.push(c)
      queue.push(c)
    }
    tree.set(id, list)
  }

  const weight = new Map<string, number>()
  const calc = (id: string, depth: number): number => {
    const n = byId.get(id)!
    const ch = n.data.collapsed ? [] : tree.get(id) ?? []
    let w = ch.reduce((s, c) => s + calc(c, depth + 1), 0)
    w = Math.max(w, depth === 2 ? 2 : 1)
    weight.set(id, w)
    return w
  }
  calc(root.id, 0)

  const pos = new Map<string, { x: number; y: number }>()
  pos.set(root.id, { x: 0, y: 0 })
  let leafIndex = 0

  const place = (id: string, depth: number, a0: number, a1: number) => {
    const n = byId.get(id)!
    const ch = n.data.collapsed ? [] : tree.get(id) ?? []
    if (depth > 0) {
      const mid = (a0 + a1) / 2
      let r = radiusFor(depth)
      if (depth >= 3) r += leafIndex++ % 2 ? 115 : 0
      pos.set(id, { x: Math.cos(mid) * r, y: Math.sin(mid) * r })
    }
    const total = ch.reduce((s, c) => s + (weight.get(c) ?? 1), 0)
    let cur = a0
    for (const c of ch) {
      const span = ((a1 - a0) * (weight.get(c) ?? 1)) / (total || 1)
      place(c, depth + 1, cur, cur + span)
      cur += span
    }
  }

  // Centre the first pillar at the top.
  const firstLevel = tree.get(root.id) ?? []
  const totalW = firstLevel.reduce((s, c) => s + (weight.get(c) ?? 1), 0) || 1
  const firstSpan = firstLevel.length ? ((weight.get(firstLevel[0]) ?? 1) / totalW) * Math.PI * 2 : 0
  const start = -Math.PI / 2 - firstSpan / 2
  place(root.id, 0, start, start + Math.PI * 2)

  return nodes.map((n) => {
    const p = pos.get(n.id)
    return p ? { ...n, position: p } : n
  })
}

/** Where a new child of `parent` should go, pointing away from the centre. */
export function childPosition(nodes: OrbitNode[], edges: OrbitEdge[], parentId: string) {
  const parent = nodes.find((n) => n.id === parentId)
  const root = nodes.find((n) => n.data.kind === 'root')
  if (!parent) return { x: 0, y: 0 }
  const count = edges.filter((e) => e.source === parentId).length
  let dx = parent.position.x - (root?.position.x ?? 0)
  let dy = parent.position.y - (root?.position.y ?? 0)
  let len = Math.hypot(dx, dy)
  if (len < 1) {
    const a = -Math.PI / 2 + count * 2.1
    dx = Math.cos(a)
    dy = Math.sin(a)
    len = 1
  }
  dx /= len
  dy /= len
  const offsets = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2]
  const off = offsets[count % offsets.length]
  const cos = Math.cos(off)
  const sin = Math.sin(off)
  const rx = dx * cos - dy * sin
  const ry = dx * sin + dy * cos
  const dist = parent.data.kind === 'root' ? 300 : 250
  return { x: parent.position.x + rx * dist, y: parent.position.y + ry * dist }
}
