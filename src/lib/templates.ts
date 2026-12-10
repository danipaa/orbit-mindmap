import type { Branch, MindMap, OrbitData, OrbitEdge, OrbitNode, Status } from './types'
import { uid } from './types'
import { radialLayout } from './layout'

type Spec = {
  title: string
  emoji: string
  status?: Status
  progress?: number
  focus?: boolean
  notes?: string
  vision?: boolean
  subtitle?: string
  children?: Spec[]
}

const LIFE: { branch: Branch; spec: Spec }[] = [
  {
    branch: 'wealth',
    spec: {
      title: 'Wealth',
      emoji: '💰',
      notes: 'Goal: 3–6 income sources, each one automated, so the companies keep earning for the next 30 years.',
      children: [
        {
          title: 'Vision: Financially Free',
          emoji: '✨',
          vision: true,
          status: 'active',
          notes:
            'Financially free. 3–6 income sources, each automated so the companies keep earning while my team works. Every year I travel the world with my family, go on quests and explore, while living a healthy life with great wealth, gold, savings and steady income. 30-year horizon — the AI jump is here and things will only get crazier.',
          children: [
            { title: '3–6 income sources', emoji: '🧩', status: 'active', progress: 15 },
            { title: 'Automate every source', emoji: '🤖', status: 'idea' },
            { title: 'Gold · Savings · Investments', emoji: '🪙', status: 'idea' },
            { title: 'Yearly world quest with family', emoji: '🌍', status: 'idea' },
          ],
        },
        {
          title: 'Daxator Studios',
          emoji: '🎬',
          status: 'active',
          progress: 35,
          focus: true,
          notes: 'Focus now: 3D only — anamorphic, FOOH/CGI and 3D product animation. Outreach to new clients, LED screen companies and agencies.',
          children: [
            { title: 'Anamorphic LED billboards', emoji: '🌀', status: 'active', progress: 40 },
            { title: 'FOOH / CGI ads', emoji: '🛸', status: 'active', progress: 30 },
            { title: '3D product animation', emoji: '📦', status: 'active', progress: 30 },
            { title: 'Agencies + LED companies outreach', emoji: '🤝', status: 'active', progress: 20, focus: true },
          ],
        },
        {
          title: '3D Job (part/full time)',
          emoji: '💼',
          status: 'active',
          progress: 20,
          notes: 'Steady base income while the studio grows.',
          children: [{ title: 'UAE + remote applications', emoji: '🎯', status: 'active', progress: 20 }],
        },
        {
          title: 'Subscription Tool / SaaS',
          emoji: '🔁',
          status: 'idea',
          notes: 'Recurring revenue that runs without me.',
          children: [{ title: 'KYRO', emoji: '🧩', status: 'idea', progress: 10 }],
        },
        {
          title: 'DCG by Daxator',
          emoji: '🎓',
          status: 'later',
          notes: 'Shelved for now so the studio gets full focus. Comes back after the studio hits its revenue target.',
          children: [{ title: 'AI + 3D courses', emoji: '📚', status: 'later' }],
        },
        {
          title: 'Content Engine',
          emoji: '📺',
          status: 'active',
          progress: 15,
          children: [
            { title: 'YouTube · daxator_', emoji: '▶️', status: 'active', progress: 15 },
            { title: 'Instagram reels', emoji: '📸', status: 'active', progress: 15 },
          ],
        },
      ],
    },
  },
  {
    branch: 'happiness',
    spec: {
      title: 'Happiness',
      emoji: '🌤️',
      children: [
        {
          title: 'Hobbies',
          emoji: '🎨',
          children: [
            { title: 'Swimming', emoji: '🏊', status: 'idea' },
            { title: 'Archery', emoji: '🏹', status: 'idea' },
            { title: 'Running', emoji: '🏃', status: 'idea' },
            { title: 'Drawing', emoji: '✏️', status: 'idea' },
            { title: 'Planting', emoji: '🌱', status: 'idea' },
          ],
        },
        {
          title: 'Relationships',
          emoji: '❤️',
          notes: 'Understanding and listening.',
          children: [
            { title: 'Listen to understand', emoji: '👂', status: 'active' },
            { title: 'Amena', emoji: '💍', status: 'active' },
            { title: 'Family time', emoji: '🏡', status: 'active' },
          ],
        },
        {
          title: 'Innovations',
          emoji: '💡',
          notes: 'Try new ideas, learn and invent.',
          children: [
            { title: 'Try new ideas', emoji: '🧪', status: 'active' },
            { title: 'Learn daily (AI · 3D · story)', emoji: '📚', status: 'active' },
            { title: 'Invent something', emoji: '🔬', status: 'idea' },
          ],
        },
        {
          title: 'Better Every Day',
          emoji: '📈',
          children: [{ title: '1% better daily', emoji: '🌙', status: 'active', focus: true }],
        },
      ],
    },
  },
  {
    branch: 'health',
    spec: {
      title: 'Health',
      emoji: '🌿',
      children: [
        {
          title: 'Physical',
          emoji: '💪',
          children: [
            { title: 'Gym (late night)', emoji: '🏋️', status: 'active', progress: 30 },
            { title: '30-min morning workout', emoji: '🌅', status: 'active' },
            { title: 'Reach 70 kg', emoji: '⚖️', status: 'active', progress: 20, focus: true },
            { title: 'Wake up 5:30', emoji: '⏰', status: 'active' },
          ],
        },
        {
          title: 'Mental',
          emoji: '🧠',
          children: [
            { title: '10-min breathing', emoji: '🧘', status: 'active' },
            { title: 'Read 15 min', emoji: '📖', status: 'active' },
            { title: 'Statement ×2 a day', emoji: '🗣️', status: 'active' },
            { title: 'Morning diary', emoji: '📓', status: 'active' },
          ],
        },
      ],
    },
  },
]

const data = (p: Partial<OrbitData> & Pick<OrbitData, 'title' | 'emoji' | 'kind' | 'branch'>): OrbitData => ({
  notes: '',
  status: 'idea',
  progress: 0,
  focus: false,
  collapsed: false,
  ...p,
})

export const makeNode = (d: OrbitData, x = 0, y = 0): OrbitNode => ({
  id: uid(),
  type: 'orbit',
  position: { x, y },
  data: d,
  deletable: d.kind !== 'root',
})

export const makeEdge = (source: string, target: string): OrbitEdge => ({
  id: `e-${source}-${target}`,
  source,
  target,
  type: 'floating',
})

function rootNode(name = 'Daniyal') {
  return makeNode(data({ title: name, emoji: '🧭', subtitle: '1% better every day', kind: 'root', branch: 'core', status: 'active' }))
}

export type TemplateId = 'life' | 'pillars' | 'blank'

export function buildTemplate(t: TemplateId, name?: string): MindMap {
  const nodes: OrbitNode[] = []
  const edges: OrbitEdge[] = []
  const root = rootNode()
  nodes.push(root)

  const add = (spec: Spec, parentId: string, depth: number, branch: Branch) => {
    const kind = depth === 1 ? 'pillar' : depth === 2 ? 'branch' : 'leaf'
    const n = makeNode(
      data({
        title: spec.title,
        emoji: spec.emoji,
        kind,
        branch,
        status: spec.status ?? (depth <= 2 ? 'active' : 'idea'),
        progress: spec.progress ?? 0,
        focus: spec.focus ?? false,
        notes: spec.notes ?? '',
        vision: spec.vision,
      }),
    )
    nodes.push(n)
    edges.push(makeEdge(parentId, n.id))
    if (t === 'life') spec.children?.forEach((c) => add(c, n.id, depth + 1, branch))
  }

  if (t !== 'blank') LIFE.forEach(({ branch, spec }) => add(spec, root.id, 1, branch))

  const now = Date.now()
  return {
    id: uid(),
    name: name ?? (t === 'life' ? 'My Life Map' : t === 'pillars' ? 'Fresh Start' : 'Blank Map'),
    emoji: t === 'life' ? '🧭' : t === 'pillars' ? '🌱' : '✦',
    createdAt: now,
    updatedAt: now,
    archived: false,
    nodes: radialLayout(nodes, edges),
    edges,
  }
}
