import type { Edge, Node } from '@xyflow/react'

export type Branch = 'core' | 'health' | 'wealth' | 'happiness' | 'custom'
export type Kind = 'root' | 'pillar' | 'branch' | 'leaf'
export type Status = 'idea' | 'active' | 'paused' | 'done' | 'later'

export type OrbitData = {
  title: string
  emoji: string
  subtitle?: string
  notes: string
  status: Status
  progress: number
  focus: boolean
  collapsed: boolean
  kind: Kind
  branch: Branch
  vision?: boolean
}

export type OrbitNode = Node<OrbitData, 'orbit'>
export type OrbitEdge = Edge

export type MindMap = {
  id: string
  name: string
  emoji: string
  createdAt: number
  updatedAt: number
  archived: boolean
  nodes: OrbitNode[]
  edges: OrbitEdge[]
}

export type Preset = {
  title: string
  emoji: string
  branch: Branch
  group: string
  parent?: string
}

export const uid = () =>
  (crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36))
    .replace(/-/g, '')
    .slice(0, 12)
