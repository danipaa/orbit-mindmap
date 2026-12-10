import type { Preset } from './types'

// Ready-made cards about Daniyal's life. Drag them onto the map.
export const PRESETS: Preset[] = [
  // Health — Physical
  { title: 'Gym (late night)', emoji: '🏋️', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: '30-min morning workout', emoji: '🌅', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: 'Reach 70 kg', emoji: '⚖️', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: 'Run 5K', emoji: '🏃', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: 'Clean eating', emoji: '🥗', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: '3L water a day', emoji: '💧', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: '7h sleep', emoji: '😴', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: 'Wake up 5:30', emoji: '⏰', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: '10k steps', emoji: '🚶', branch: 'health', group: 'Physical', parent: 'Physical' },
  { title: 'Stretch & mobility', emoji: '🤸', branch: 'health', group: 'Physical', parent: 'Physical' },
  // Health — Mental
  { title: '10-min breathing', emoji: '🧘', branch: 'health', group: 'Mental', parent: 'Mental' },
  { title: 'Read 15 min', emoji: '📖', branch: 'health', group: 'Mental', parent: 'Mental' },
  { title: 'Statement ×2 a day', emoji: '🗣️', branch: 'health', group: 'Mental', parent: 'Mental' },
  { title: 'Morning diary', emoji: '📓', branch: 'health', group: 'Mental', parent: 'Mental' },
  { title: 'No phone first hour', emoji: '📵', branch: 'health', group: 'Mental', parent: 'Mental' },
  { title: 'Gratitude list', emoji: '🙏', branch: 'health', group: 'Mental', parent: 'Mental' },
  { title: 'Digital detox day', emoji: '🌳', branch: 'health', group: 'Mental', parent: 'Mental' },

  // Wealth — Income sources
  { title: 'Daxator Studios', emoji: '🎬', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: '3D Job (part/full time)', emoji: '💼', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: 'Subscription Tool / SaaS', emoji: '🔁', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: 'DCG by Daxator', emoji: '🎓', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: 'Content Engine', emoji: '📺', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: 'DAX Labs (AI + Blender assets)', emoji: '🧪', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: 'UNAX Games', emoji: '🎮', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  { title: 'Digital products', emoji: '🛍️', branch: 'wealth', group: 'Income sources', parent: 'Wealth' },
  // Wealth — Projects & moves
  { title: 'Anamorphic LED billboards', emoji: '🌀', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: 'FOOH / CGI ads', emoji: '🛸', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: '3D product animation', emoji: '📦', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: 'Upwork bids (2–5/day)', emoji: '🟩', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: 'Agency partnerships', emoji: '🤝', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: 'Monthly retainer clients', emoji: '🔒', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: 'Hire the team', emoji: '👥', branch: 'wealth', group: 'Studio work', parent: 'Daxator Studios' },
  { title: 'KYRO', emoji: '🧩', branch: 'wealth', group: 'Products', parent: 'Subscription Tool / SaaS' },
  { title: 'Anamor 3D', emoji: '🧭', branch: 'wealth', group: 'Products', parent: 'Subscription Tool / SaaS' },
  { title: 'AI + 3D courses', emoji: '📚', branch: 'wealth', group: 'Products', parent: 'DCG by Daxator' },
  { title: 'YouTube · daxator_', emoji: '▶️', branch: 'wealth', group: 'Products', parent: 'Content Engine' },
  { title: 'Instagram reels', emoji: '📸', branch: 'wealth', group: 'Products', parent: 'Content Engine' },
  // Wealth — Freedom
  { title: 'Automate a source', emoji: '🤖', branch: 'wealth', group: 'Freedom', parent: 'Vision: Financially Free' },
  { title: 'Gold', emoji: '🪙', branch: 'wealth', group: 'Freedom', parent: 'Vision: Financially Free' },
  { title: 'Savings', emoji: '🏦', branch: 'wealth', group: 'Freedom', parent: 'Vision: Financially Free' },
  { title: 'Investments', emoji: '📈', branch: 'wealth', group: 'Freedom', parent: 'Vision: Financially Free' },
  { title: 'Yearly world quest', emoji: '🌍', branch: 'wealth', group: 'Freedom', parent: 'Vision: Financially Free' },
  { title: 'Dubai home', emoji: '🏙️', branch: 'wealth', group: 'Freedom', parent: 'Vision: Financially Free' },

  // Happiness — Hobbies
  { title: 'Swimming', emoji: '🏊', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Archery', emoji: '🏹', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Running', emoji: '🏃', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Drawing', emoji: '✏️', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Planting', emoji: '🌱', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Photography', emoji: '📷', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Gaming', emoji: '🎮', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Travel', emoji: '✈️', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  { title: 'Blender for fun', emoji: '🧊', branch: 'happiness', group: 'Hobbies', parent: 'Hobbies' },
  // Happiness — Relationships
  { title: 'Amena', emoji: '💍', branch: 'happiness', group: 'Relationships', parent: 'Relationships' },
  { title: 'Family time', emoji: '🏡', branch: 'happiness', group: 'Relationships', parent: 'Relationships' },
  { title: 'Listen to understand', emoji: '👂', branch: 'happiness', group: 'Relationships', parent: 'Relationships' },
  { title: 'Call parents', emoji: '📞', branch: 'happiness', group: 'Relationships', parent: 'Relationships' },
  { title: 'Friends meetup', emoji: '🤝', branch: 'happiness', group: 'Relationships', parent: 'Relationships' },
  // Happiness — Innovation & growth
  { title: 'Try a new idea', emoji: '🧪', branch: 'happiness', group: 'Innovation', parent: 'Innovations' },
  { title: 'Learn a new skill', emoji: '📚', branch: 'happiness', group: 'Innovation', parent: 'Innovations' },
  { title: 'Invent something', emoji: '🔬', branch: 'happiness', group: 'Innovation', parent: 'Innovations' },
  { title: 'Build a weird app', emoji: '🛠️', branch: 'happiness', group: 'Innovation', parent: 'Innovations' },
  { title: '1% better daily', emoji: '🌙', branch: 'happiness', group: 'Better every day', parent: 'Better Every Day' },
  { title: 'Night reflection', emoji: '🌌', branch: 'happiness', group: 'Better every day', parent: 'Better Every Day' },
  { title: 'Weekly review', emoji: '🗓️', branch: 'happiness', group: 'Better every day', parent: 'Better Every Day' },
]
