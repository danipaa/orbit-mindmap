import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Archive, ArchiveRestore, Copy, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useOrbit } from '../lib/store'
import type { TemplateId } from '../lib/templates'

const TEMPLATES: { id: TemplateId; emoji: string; title: string; sub: string }[] = [
  { id: 'life', emoji: '🧭', title: 'My Life Map', sub: 'Pre-filled with your pillars, businesses, hobbies' },
  { id: 'pillars', emoji: '🌱', title: 'Fresh Start', sub: 'You + Health, Wealth, Happiness' },
  { id: 'blank', emoji: '✦', title: 'Blank', sub: 'Just you in the centre' },
]

const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.round(h / 24)}d ago`
}

export default function MapManager() {
  const open = useOrbit((s) => s.managerOpen)
  const setOpen = useOrbit((s) => s.setManagerOpen)
  const maps = useOrbit((s) => s.maps)
  const order = useOrbit((s) => s.order)
  const activeId = useOrbit((s) => s.activeId)
  const { createMap, openMap, renameMap, duplicateMap, archiveMap, deleteMap } = useOrbit.getState()
  const [tab, setTab] = useState<'active' | 'archived'>('active')
  const [editing, setEditing] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)

  const list = order.map((id) => maps[id]).filter((m) => m && (tab === 'archived' ? m.archived : !m.archived))

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-3 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ y: 30, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass flex max-h-[88vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[28px]"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.06] p-5">
              <div>
                <div className="font-display text-xl font-semibold">Your maps</div>
                <div className="text-xs text-white/45">Everything saves automatically on this device.</div>
              </div>
              <button onClick={() => setOpen(false)} className="ml-auto grid h-9 w-9 place-items-center rounded-xl text-white/50 hover:bg-white/10 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="overflow-y-auto p-5">
              <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/40">Start a new map</div>
              <div className="grid gap-2 sm:grid-cols-3">
                {TEMPLATES.map((t) => (
                  <motion.button
                    key={t.id}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => createMap(t.id)}
                    className="group flex items-start gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3 text-left transition hover:border-white/20"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-black/40 text-xl">{t.emoji}</span>
                    <span>
                      <span className="flex items-center gap-1 text-sm font-semibold">
                        {t.title} <Plus size={13} className="text-white/30 group-hover:text-white" />
                      </span>
                      <span className="block text-[11.5px] leading-snug text-white/45">{t.sub}</span>
                    </span>
                  </motion.button>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-1 rounded-xl bg-black/30 p-1 text-sm">
                {(['active', 'archived'] as const).map((t) => (
                  <button key={t} onClick={() => setTab(t)} className="relative flex-1 rounded-lg py-1.5 font-medium capitalize">
                    {tab === t && <motion.span layoutId="mm-tab" className="absolute inset-0 rounded-lg bg-white/[0.1]" />}
                    <span className={`relative ${tab === t ? 'text-white' : 'text-white/45'}`}>{t}</span>
                  </button>
                ))}
              </div>

              <div className="mt-3 space-y-2">
                <AnimatePresence initial={false}>
                  {list.length === 0 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-8 text-center text-sm text-white/35">
                      {tab === 'archived' ? 'Nothing archived yet.' : 'No active maps — start one above.'}
                    </motion.div>
                  )}
                  {list.map((m) => (
                    <motion.div
                      key={m.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className={`flex items-center gap-3 rounded-2xl border p-3 ${m.id === activeId ? 'border-white/25 bg-white/[0.06]' : 'border-white/[0.06] bg-white/[0.02]'}`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-black/40 text-xl">{m.emoji}</span>
                      <div className="min-w-0 flex-1">
                        {editing === m.id ? (
                          <input
                            autoFocus
                            defaultValue={m.name}
                            onBlur={(e) => {
                              renameMap(m.id, e.target.value.trim() || m.name)
                              setEditing(null)
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                            className="w-full rounded-lg bg-black/40 px-2 py-1 text-sm outline-none"
                          />
                        ) : (
                          <button
                            onClick={() => !m.archived && openMap(m.id)}
                            className="block w-full truncate text-left text-sm font-semibold hover:underline"
                          >
                            {m.name}
                            {m.id === activeId && <span className="ml-2 rounded-full bg-white px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-black">open</span>}
                          </button>
                        )}
                        <div className="text-[11px] text-white/40">
                          {m.nodes.length} cards · edited {ago(m.updatedAt)}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5 text-white/50">
                        {!m.archived ? (
                          <>
                            <IconBtn title="Rename" onClick={() => setEditing(m.id)}><Pencil size={14} /></IconBtn>
                            <IconBtn title="Duplicate" onClick={() => duplicateMap(m.id)}><Copy size={14} /></IconBtn>
                            <IconBtn title="Archive" onClick={() => archiveMap(m.id, true)}><Archive size={14} /></IconBtn>
                          </>
                        ) : (
                          <>
                            <IconBtn title="Restore" onClick={() => archiveMap(m.id, false)}><ArchiveRestore size={14} /></IconBtn>
                            <IconBtn
                              title="Delete forever"
                              danger={confirm === m.id}
                              onClick={() => {
                                if (confirm === m.id) {
                                  deleteMap(m.id)
                                  setConfirm(null)
                                } else {
                                  setConfirm(m.id)
                                  setTimeout(() => setConfirm(null), 2500)
                                }
                              }}
                            >
                              <Trash2 size={14} />
                              {confirm === m.id && <span className="ml-1 text-[11px]">Sure?</span>}
                            </IconBtn>
                          </>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function IconBtn({ children, onClick, title, danger }: { children: React.ReactNode; onClick: () => void; title: string; danger?: boolean }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 transition ${danger ? 'bg-red-500 text-white' : 'hover:bg-white/10 hover:text-white'}`}
    >
      {children}
    </button>
  )
}
