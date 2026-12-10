import { create } from 'zustand'
import { persist, type PersistStorage } from 'zustand/middleware'
import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react'
import type { Branch, MindMap, OrbitData, OrbitEdge, OrbitNode, Preset } from './types'
import { uid } from './types'
import { buildTemplate, makeEdge, makeNode, type TemplateId } from './templates'
import { childPosition, radialLayout } from './layout'
import { parentOf } from './graph'

type Snapshot = { nodes: OrbitNode[]; edges: OrbitEdge[] }

type State = {
  maps: Record<string, MindMap>
  order: string[]
  activeId: string
  selectedId: string | null
  focusBranch: Branch | 'all'
  dropTargetId: string | null
  libraryOpen: boolean
  managerOpen: boolean
  shortcutsOpen: boolean
  toast: { id: number; text: string } | null
  past: Snapshot[]
  future: Snapshot[]

  // canvas
  onNodesChange: (c: NodeChange<OrbitNode>[]) => void
  onEdgesChange: (c: EdgeChange<OrbitEdge>[]) => void
  onConnect: (c: Connection) => void
  snapshot: () => void
  undo: () => void
  redo: () => void

  // nodes
  select: (id: string | null) => void
  updateNode: (id: string, patch: Partial<OrbitData>) => void
  addFromPreset: (p: Pick<Preset, 'title' | 'emoji' | 'branch' | 'parent'>, opts?: { parentId?: string; position?: { x: number; y: number } }) => string
  addChild: (parentId: string) => string
  deleteNode: (id: string) => void
  duplicateNode: (id: string) => void
  toggleCollapse: (id: string) => void
  tidy: () => void

  // maps
  createMap: (t: TemplateId) => void
  openMap: (id: string) => void
  renameMap: (id: string, name: string, emoji?: string) => void
  duplicateMap: (id: string) => void
  archiveMap: (id: string, archived: boolean) => void
  deleteMap: (id: string) => void
  importMap: (m: MindMap) => void

  // ui
  setFocusBranch: (b: Branch | 'all') => void
  setDropTarget: (id: string | null) => void
  setLibraryOpen: (v: boolean) => void
  setManagerOpen: (v: boolean) => void
  setShortcutsOpen: (v: boolean) => void
  showToast: (text: string) => void
}

// Save to localStorage at most every 400ms (not on every drag frame).
let saveTimer: ReturnType<typeof setTimeout> | undefined
let pending: { name: string; value: unknown } | null = null
const flush = () => {
  if (!pending) return
  try {
    localStorage.setItem(pending.name, JSON.stringify(pending.value))
  } catch {
    /* storage full or blocked */
  }
  pending = null
}
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flush)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush())
}
const storage: PersistStorage<unknown> = {
  getItem: (name) => {
    const raw = localStorage.getItem(name)
    return raw ? JSON.parse(raw) : null
  },
  setItem: (name, value) => {
    pending = { name, value }
    clearTimeout(saveTimer)
    saveTimer = setTimeout(flush, 400)
  },
  removeItem: (name) => localStorage.removeItem(name),
}

export const activeMap = (s: Pick<State, 'maps' | 'activeId'>) => s.maps[s.activeId]

const first = buildTemplate('life')

export const useOrbit = create<State>()(
  persist(
    (set, get) => {
      const patchMap = (fn: (m: MindMap) => Partial<MindMap>) =>
        set((s) => {
          const m = activeMap(s)
          if (!m) return {}
          return { maps: { ...s.maps, [m.id]: { ...m, ...fn(m), updatedAt: Date.now() } } }
        })

      return {
        maps: { [first.id]: first },
        order: [first.id],
        activeId: first.id,
        selectedId: null,
        focusBranch: 'all',
        dropTargetId: null,
        libraryOpen: typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
        managerOpen: false,
        shortcutsOpen: false,
        toast: null,
        past: [],
        future: [],

        onNodesChange: (changes) => patchMap((m) => ({ nodes: applyNodeChanges(changes, m.nodes) })),
        onEdgesChange: (changes) => patchMap((m) => ({ edges: applyEdgeChanges(changes, m.edges) })),
        onConnect: (c) => {
          if (!c.source || !c.target || c.source === c.target) return
          const m = activeMap(get())
          if (m.edges.some((e) => (e.source === c.source && e.target === c.target) || (e.source === c.target && e.target === c.source))) return
          get().snapshot()
          patchMap((m) => ({ edges: [...m.edges, makeEdge(c.source!, c.target!)] }))
        },

        snapshot: () =>
          set((s) => {
            const m = activeMap(s)
            return { past: [...s.past.slice(-59), { nodes: m.nodes, edges: m.edges }], future: [] }
          }),
        undo: () => {
          const s = get()
          const prev = s.past[s.past.length - 1]
          if (!prev) return
          const m = activeMap(s)
          set({ past: s.past.slice(0, -1), future: [...s.future, { nodes: m.nodes, edges: m.edges }] })
          patchMap(() => prev)
        },
        redo: () => {
          const s = get()
          const next = s.future[s.future.length - 1]
          if (!next) return
          const m = activeMap(s)
          set({ future: s.future.slice(0, -1), past: [...s.past, { nodes: m.nodes, edges: m.edges }] })
          patchMap(() => next)
        },

        select: (id) =>
          set((s) => {
            const m = activeMap(s)
            return {
              selectedId: id,
              maps: {
                ...s.maps,
                [m.id]: { ...m, nodes: m.nodes.map((n) => (n.selected === (n.id === id) ? n : { ...n, selected: n.id === id })) },
              },
            }
          }),

        updateNode: (id, patch) => {
          const structural = 'branch' in patch || 'collapsed' in patch
          if (structural) get().snapshot()
          patchMap((m) => ({ nodes: m.nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)) }))
        },

        addFromPreset: (p, opts = {}) => {
          const m = activeMap(get())
          let parentId = opts.parentId
          if (!parentId && p.parent) {
            parentId = m.nodes.find((n) => n.data.title.toLowerCase() === p.parent!.toLowerCase())?.id
          }
          if (!parentId) parentId = m.nodes.find((n) => n.data.kind === 'pillar' && n.data.branch === p.branch)?.id
          if (!parentId) parentId = m.nodes.find((n) => n.data.kind === 'root')?.id
          const parent = m.nodes.find((n) => n.id === parentId)
          const kind = !parent ? 'root' : parent.data.kind === 'root' ? 'pillar' : parent.data.kind === 'pillar' ? 'branch' : 'leaf'
          const branch: Branch = !parent || parent.data.branch === 'core' ? p.branch : parent.data.branch
          const pos = opts.position ?? (parentId ? childPosition(m.nodes, m.edges, parentId) : { x: 0, y: 0 })
          const node = makeNode(
            { title: p.title, emoji: p.emoji, kind, branch, notes: '', status: 'idea', progress: 0, focus: false, collapsed: false },
            pos.x,
            pos.y,
          )
          get().snapshot()
          patchMap((m) => ({
            nodes: [
              ...m.nodes.map((n) =>
                n.id === parentId ? { ...n, selected: false, data: { ...n.data, collapsed: false } } : { ...n, selected: false },
              ),
              { ...node, selected: true },
            ],
            edges: parentId ? [...m.edges, makeEdge(parentId, node.id)] : m.edges,
          }))
          set({ selectedId: node.id })
          return node.id
        },

        addChild: (parentId) => {
          const m = activeMap(get())
          const parent = m.nodes.find((n) => n.id === parentId)
          const branch = parent && parent.data.branch !== 'core' ? parent.data.branch : 'custom'
          return get().addFromPreset({ title: 'New idea', emoji: '✨', branch }, { parentId })
        },

        deleteNode: (id) => {
          const m = activeMap(get())
          const node = m.nodes.find((n) => n.id === id)
          if (!node || node.data.kind === 'root') return
          get().snapshot()
          const parent = parentOf(m.edges, id)
          const orphans = m.edges.filter((e) => e.source === id).map((e) => e.target)
          patchMap((m) => ({
            nodes: m.nodes.filter((n) => n.id !== id),
            edges: [
              ...m.edges.filter((e) => e.source !== id && e.target !== id),
              ...(parent ? orphans.map((o) => makeEdge(parent, o)) : []),
            ],
          }))
          set({ selectedId: null })
        },

        duplicateNode: (id) => {
          const m = activeMap(get())
          const node = m.nodes.find((n) => n.id === id)
          if (!node || node.data.kind === 'root') return
          get().snapshot()
          const parent = parentOf(m.edges, id)
          const copy = makeNode({ ...node.data, title: `${node.data.title} (copy)`, collapsed: false }, node.position.x + 40, node.position.y + 60)
          patchMap((m) => ({
            nodes: [...m.nodes.map((n) => ({ ...n, selected: false })), { ...copy, selected: true }],
            edges: parent ? [...m.edges, makeEdge(parent, copy.id)] : m.edges,
          }))
          set({ selectedId: copy.id })
        },

        toggleCollapse: (id) => {
          const n = activeMap(get()).nodes.find((n) => n.id === id)
          if (n) get().updateNode(id, { collapsed: !n.data.collapsed })
        },

        tidy: () => {
          get().snapshot()
          patchMap((m) => ({ nodes: radialLayout(m.nodes, m.edges) }))
        },

        createMap: (t) => {
          const m = buildTemplate(t)
          set((s) => ({ maps: { ...s.maps, [m.id]: m }, order: [m.id, ...s.order], activeId: m.id, selectedId: null, past: [], future: [], managerOpen: false }))
          get().showToast(`Created “${m.name}”`)
        },
        openMap: (id) => set({ activeId: id, selectedId: null, past: [], future: [], managerOpen: false, focusBranch: 'all' }),
        renameMap: (id, name, emoji) =>
          set((s) => ({ maps: { ...s.maps, [id]: { ...s.maps[id], name, emoji: emoji ?? s.maps[id].emoji, updatedAt: Date.now() } } })),
        duplicateMap: (id) => {
          const src = get().maps[id]
          const copy: MindMap = { ...structuredClone(src), id: uid(), name: `${src.name} (copy)`, archived: false, createdAt: Date.now(), updatedAt: Date.now() }
          set((s) => ({ maps: { ...s.maps, [copy.id]: copy }, order: [copy.id, ...s.order] }))
          get().showToast('Map duplicated')
        },
        archiveMap: (id, archived) => {
          const s = get()
          const maps = { ...s.maps, [id]: { ...s.maps[id], archived } }
          let activeId = s.activeId
          if (archived && id === s.activeId) {
            const next = s.order.find((o) => o !== id && !maps[o].archived)
            if (next) activeId = next
            else {
              const fresh = buildTemplate('pillars')
              maps[fresh.id] = fresh
              set({ order: [fresh.id, ...s.order] })
              activeId = fresh.id
            }
          }
          set({ maps, activeId, selectedId: null })
          get().showToast(archived ? 'Map archived' : 'Map restored')
        },
        deleteMap: (id) => {
          const s = get()
          if (id === s.activeId) return
          const maps = { ...s.maps }
          delete maps[id]
          set({ maps, order: s.order.filter((o) => o !== id) })
          get().showToast('Map deleted')
        },
        importMap: (m) => {
          const copy: MindMap = { ...m, id: uid(), archived: false, updatedAt: Date.now() }
          set((s) => ({ maps: { ...s.maps, [copy.id]: copy }, order: [copy.id, ...s.order], activeId: copy.id, selectedId: null, past: [], future: [] }))
          get().showToast(`Imported “${copy.name}”`)
        },

        setFocusBranch: (b) => set({ focusBranch: b }),
        setDropTarget: (id) => {
          if (get().dropTargetId !== id) set({ dropTargetId: id })
        },
        setLibraryOpen: (v) => set({ libraryOpen: v }),
        setManagerOpen: (v) => set({ managerOpen: v }),
        setShortcutsOpen: (v) => set({ shortcutsOpen: v }),
        showToast: (text) => set({ toast: { id: Date.now(), text } }),
      }
    },
    {
      name: 'orbit-mindmap-v1',
      version: 1,
      storage: storage as never,
      partialize: (s) => ({ maps: s.maps, order: s.order, activeId: s.activeId }),
    },
  ),
)

/** Fit padding that keeps cards out from under the open panels. */
export function fitPadding() {
  const s = useOrbit.getState()
  const wide = typeof window !== 'undefined' && window.innerWidth >= 640
  return {
    top: wide ? '96px' : '150px',
    bottom: '84px',
    left: wide && s.libraryOpen ? '350px' : '24px',
    right: wide && s.selectedId ? '380px' : '24px',
  } as const
}
