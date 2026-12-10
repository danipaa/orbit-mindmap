import type { Branch, Status } from './types'

// Colour psychology:
// Health — emerald: growth, renewal, calm energy.
// Wealth — warm gold: prosperity, focus, value.
// Happiness — soft coral: warmth, connection, joy.
// Core (you) — white light on near-black: clarity.
export const BRANCH: Record<Branch, { label: string; color: string; soft: string; glow: string }> = {
  core: { label: 'You', color: '#f4f4f5', soft: 'rgba(244,244,245,0.08)', glow: 'rgba(255,255,255,0.35)' },
  health: { label: 'Health', color: '#34d399', soft: 'rgba(52,211,153,0.10)', glow: 'rgba(52,211,153,0.45)' },
  wealth: { label: 'Wealth', color: '#f5c451', soft: 'rgba(245,196,81,0.10)', glow: 'rgba(245,196,81,0.45)' },
  happiness: { label: 'Happiness', color: '#ff8a6b', soft: 'rgba(255,138,107,0.10)', glow: 'rgba(255,138,107,0.45)' },
  custom: { label: 'Custom', color: '#8ab4ff', soft: 'rgba(138,180,255,0.10)', glow: 'rgba(138,180,255,0.45)' },
}

export const PILLARS: Branch[] = ['health', 'wealth', 'happiness']

export const STATUS: Record<Status, { label: string; color: string }> = {
  idea: { label: 'Idea', color: '#a1a1aa' },
  active: { label: 'Active', color: '#34d399' },
  paused: { label: 'Paused', color: '#fbbf24' },
  done: { label: 'Done', color: '#60a5fa' },
  later: { label: 'Later', color: '#a78bfa' },
}

export const EMOJI_PICKS = [
  '🎯', '🚀', '💡', '🔥', '⭐', '💎', '🧠', '💪', '❤️', '🌍', '📈', '🎬',
  '🏋️', '🏊', '🏹', '🏃', '✏️', '📚', '🧘', '💰', '🪙', '🏦', '🤖', '🎓',
  '📺', '📸', '🎮', '🌀', '✈️', '🏡', '🌱', '🌙',
]

export const MANTRAS = [
  '1% better than yesterday.',
  'Build systems, not wishes.',
  'Health first. Wealth follows. Happiness holds it together.',
  'Automate the work. Explore the world.',
  'Small daily reps, huge yearly results.',
  'Listen to understand, not to reply.',
  'Focus is a superpower. Protect it.',
]
