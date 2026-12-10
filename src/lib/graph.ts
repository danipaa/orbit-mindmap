import type { MindMap, OrbitEdge, OrbitNode } from './types'

export function childrenMap(edges: OrbitEdge[]) {
  const m = new Map<string, string[]>()
  for (const e of edges) {
    const arr = m.get(e.source)
    if (arr) arr.push(e.target)
    else m.set(e.source, [e.target])
  }
  return m
}

export function descendantIds(edges: OrbitEdge[], id: string): string[] {
  const cm = childrenMap(edges)
  const out: string[] = []
  const seen = new Set<string>([id])
  const stack = [...(cm.get(id) ?? [])]
  while (stack.length) {
    const n = stack.pop()!
    if (seen.has(n)) continue
    seen.add(n)
    out.push(n)
    stack.push(...(cm.get(n) ?? []))
  }
  return out
}

export function parentOf(edges: OrbitEdge[], id: string) {
  return edges.find((e) => e.target === id)?.source
}

export function hiddenSet(nodes: OrbitNode[], edges: OrbitEdge[]) {
  const hidden = new Set<string>()
  for (const n of nodes) {
    if (n.data.collapsed) for (const d of descendantIds(edges, n.id)) hidden.add(d)
  }
  return hidden
}

export function nodeScore(n: OrbitNode) {
  return n.data.status === 'done' ? 100 : n.data.progress
}

/** Average progress of everything under a node (done counts as 100%). */
export function branchProgress(map: MindMap, id: string) {
  const ids = descendantIds(map.edges, id)
  if (!ids.length) return 0
  const byId = new Map(map.nodes.map((n) => [n.id, n]))
  let sum = 0
  let count = 0
  for (const i of ids) {
    const n = byId.get(i)
    if (!n) continue
    sum += nodeScore(n)
    count++
  }
  return count ? Math.round(sum / count) : 0
}
