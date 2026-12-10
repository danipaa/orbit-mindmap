# Orbit — Daniyal's Life Map

A living mind map with you at the centre and three pillars around you: **Health**, **Wealth** and **Happiness**. Open it every morning to see what matters and what to focus on today.

## Deploy on Vercel (2 minutes)

1. Go to **vercel.com → Add New → Project**.
2. Import **danipaa/orbit-mindmap**.
3. Vercel detects **Vite** on its own. Leave every setting as it is and click **Deploy**.

After that, every push to `main` redeploys automatically.

## How to use it

| Do this | How |
| --- | --- |
| Add a ready-made card | Drag it from the **Card library** onto the map. Drop it **on a card** to attach it there, or tap **+** (works on phone) |
| Edit a card | Click it: title, emoji, status, progress, notes, colour, ⭐ focus |
| Add a child card | Select a card, press **Tab** or click **Add child** |
| Connect two cards | Drag from the small white dot under a card to another card |
| Focus on one pillar | Top chips, or press **1** Health · **2** Wealth · **3** Happiness · **0** everything |
| Today's focus | Star (⭐) a card. It appears in the bottom strip; click it to fly there |
| Collapse a branch | Select it, then **Collapse** |
| Tidy the layout | ✨ button |
| Undo / redo | Ctrl+Z / Ctrl+Shift+Z |
| Delete | Select, then **Delete** key or button (children move up a level) |
| Fit to screen | **F** |
| New / rename / duplicate / archive maps | Click the map name (top-left) |
| Backup / move to another device | ⬇ menu → Export JSON, then Import JSON on the other device |
| Save as image | ⬇ menu → Export PNG |

Everything saves automatically in your browser. Phone and PC don't sync by themselves, so use Export/Import JSON to move a map.

## Colours

- **Health — emerald:** growth, renewal, calm energy
- **Wealth — warm gold:** prosperity, focus, value
- **Happiness — soft coral:** warmth, connection, joy
- **You — white light on near-black:** clarity

## Customise

- Ready-made library cards: `src/lib/presets.ts`
- The pre-filled "My Life Map": `src/lib/templates.ts`
- Colours and mantras: `src/lib/theme.ts`

## Stack

React 18 · Vite · TypeScript · React Flow (`@xyflow/react`) · Framer Motion · Zustand · Tailwind CSS v4 · Sora + Inter fonts.

```bash
npm install
npm run dev
```
