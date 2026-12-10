import { toPng } from 'html-to-image'
import { getViewportForBounds, type ReactFlowInstance } from '@xyflow/react'
import type { MindMap, OrbitEdge, OrbitNode } from './types'

const today = () => new Date().toISOString().slice(0, 10)
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'orbit'

function download(href: string, name: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = name
  a.click()
}

export function exportJSON(map: MindMap) {
  const clean = { ...map, nodes: map.nodes.map(({ selected, dragging, ...n }) => n) }
  const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  download(url, `${today()}-${slug(map.name)}.json`)
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function exportPNG(rf: ReactFlowInstance<OrbitNode, OrbitEdge>, name: string) {
  const el = document.querySelector('.react-flow__viewport') as HTMLElement | null
  if (!el) return
  const nodes = rf.getNodes().filter((n) => !n.hidden)
  const b = rf.getNodesBounds(nodes)
  const width = 2800
  const height = Math.round((width * (b.height + 200)) / (b.width + 200)) || 1800
  const vp = getViewportForBounds(b, width, height, 0.05, 3, 0.06)
  const url = await toPng(el, {
    backgroundColor: '#08080a',
    width,
    height,
    pixelRatio: 1,
    style: { width: `${width}px`, height: `${height}px`, transform: `translate(${vp.x}px, ${vp.y}px) scale(${vp.zoom})` },
  })
  download(url, `${today()}-${slug(name)}.png`)
}
