import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type NodeMouseHandler,
} from '@xyflow/react'
import OrbitNodeView from './OrbitNode'
import FloatingEdge from './FloatingEdge'
import { activeMap, useOrbit } from '../lib/store'
import { hiddenSet } from '../lib/graph'
import { BRANCH } from '../lib/theme'
import type { OrbitNode, Preset } from '../lib/types'

const nodeTypes = { orbit: OrbitNodeView }
const edgeTypes = { floating: FloatingEdge }

export default function Canvas() {
  const map = useOrbit(activeMap)
  const onNodesChange = useOrbit((s) => s.onNodesChange)
  const onEdgesChange = useOrbit((s) => s.onEdgesChange)
  const onConnect = useOrbit((s) => s.onConnect)
  const select = useOrbit((s) => s.select)
  const snapshot = useOrbit((s) => s.snapshot)
  const addFromPreset = useOrbit((s) => s.addFromPreset)
  const setDropTarget = useOrbit((s) => s.setDropTarget)
  const focusBranch = useOrbit((s) => s.focusBranch)
  const rf = useReactFlow<OrbitNode>()

  const initialFit = useMemo(
    () =>
      window.innerWidth < 640
        ? { padding: 0.05, maxZoom: 1, nodes: map.nodes.filter((n) => n.data.kind === 'root' || n.data.kind === 'pillar').map((n) => ({ id: n.id })) }
        : { padding: 0.1, maxZoom: 1 },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const { nodes, edges } = useMemo(() => {
    const hidden = hiddenSet(map.nodes, map.edges)
    return {
      nodes: hidden.size ? map.nodes.map((n) => (hidden.has(n.id) ? { ...n, hidden: true } : n)) : map.nodes,
      edges: hidden.size ? map.edges.map((e) => (hidden.has(e.target) ? { ...e, hidden: true } : e)) : map.edges,
    }
  }, [map.nodes, map.edges])

  // Zoom to a branch when focus mode changes.
  const firstFocus = useRef(true)
  useEffect(() => {
    if (firstFocus.current) {
      firstFocus.current = false
      return
    }
    const ids = focusBranch === 'all' ? undefined : map.nodes.filter((n) => n.data.branch === focusBranch || n.data.kind === 'root').map((n) => ({ id: n.id }))
    rf.fitView({ nodes: ids, duration: 900, padding: 0.15 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusBranch])

  const nearest = useCallback(
    (x: number, y: number) => {
      const p = rf.screenToFlowPosition({ x, y })
      let best: OrbitNode | null = null
      let bd = Infinity
      for (const n of rf.getNodes()) {
        if (n.hidden) continue
        const d = Math.hypot(n.position.x - p.x, n.position.y - p.y)
        if (d < bd) {
          bd = d
          best = n
        }
      }
      return { p, id: best && bd < 170 ? best.id : null }
    },
    [rf],
  )

  const onDragOver = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
      setDropTarget(nearest(e.clientX, e.clientY).id)
    },
    [nearest, setDropTarget],
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDropTarget(null)
      const raw = e.dataTransfer.getData('application/orbit')
      if (!raw) return
      const preset = JSON.parse(raw) as Preset
      const { p, id } = nearest(e.clientX, e.clientY)
      addFromPreset(preset, id ? { parentId: id } : { position: p })
    },
    [nearest, addFromPreset, setDropTarget],
  )

  const onNodeClick: NodeMouseHandler<OrbitNode> = useCallback((_, n) => select(n.id), [select])

  return (
    <ReactFlow<OrbitNode>
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onNodeClick={onNodeClick}
      onPaneClick={() => select(null)}
      onNodeDragStart={() => snapshot()}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onDragLeave={() => setDropTarget(null)}
      nodeOrigin={[0.5, 0.5]}
      connectionMode={ConnectionMode.Loose}
      deleteKeyCode={null}
      fitView
      fitViewOptions={initialFit}
      minZoom={0.12}
      maxZoom={2.2}
      defaultEdgeOptions={{ type: 'floating' }}
      connectionLineStyle={{ stroke: '#ffffff88', strokeWidth: 1.5, strokeDasharray: '5 5' }}
      proOptions={{ hideAttribution: true }}
    >
      <Background variant={BackgroundVariant.Dots} gap={30} size={1.2} color="rgba(255,255,255,0.07)" />
      <Controls showInteractive={false} position="bottom-right" />
      <MiniMap
        position="bottom-right"
        className="!hidden lg:!block"
        pannable
        zoomable
        nodeColor={(n) => BRANCH[(n as OrbitNode).data.branch].color}
        nodeBorderRadius={8}
        maskColor="rgba(8,8,10,0.75)"
        style={{ marginRight: 56 }}
      />
    </ReactFlow>
  )
}
