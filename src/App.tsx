import { useEffect, useMemo, useState } from 'react'
import {
  ArrowsClockwise,
  BuildingOffice,
  CalendarBlank,
  CaretLeft,
  CaretRight,
  ChartLineUp,
  CheckCircle,
  Envelope,
  Kanban,
  MagnifyingGlass,
  Phone,
  Plus,
  Sparkle,
  TrendUp,
  Trophy,
  UserPlus,
  Users,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  ACTIVITIES,
  CONTACTS,
  DEALS,
  NEXT_STAGE,
  PREV_STAGE,
  STAGES,
  money,
  type Activity,
  type Contact,
  type Deal,
  type Stage,
} from './data/crm'

const STATE_KEY = 'crm-glass-state'

interface Persisted {
  deals: Deal[]
  contacts: Contact[]
  activities: Activity[]
}

function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(STATE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Persisted
      if (Array.isArray(parsed.deals) && Array.isArray(parsed.contacts) && Array.isArray(parsed.activities)) {
        return parsed
      }
    }
  } catch {
    // fall through to seed data
  }
  return { deals: DEALS, contacts: CONTACTS, activities: ACTIVITIES }
}

const glass =
  'rounded-3xl border border-white/15 bg-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl'
const inputCls =
  'w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder-white/40 outline-none backdrop-blur focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-400/30'

const ACTIVITY_ICON: Record<Activity['kind'], typeof Phone> = {
  call: Phone,
  email: Envelope,
  meeting: Users,
  deal: Trophy,
  contact: UserPlus,
}

const ACTIVITY_TINT: Record<Activity['kind'], string> = {
  call: 'bg-emerald-400/20 text-emerald-300',
  email: 'bg-sky-400/20 text-sky-300',
  meeting: 'bg-violet-400/20 text-violet-300',
  deal: 'bg-amber-400/20 text-amber-300',
  contact: 'bg-pink-400/20 text-pink-300',
}

function fmtWhen(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [state, setState] = useState<Persisted>(() => loadState())
  const [search, setSearch] = useState('')

  const [cName, setCName] = useState('')
  const [cCompany, setCCompany] = useState('')
  const [cEmail, setCEmail] = useState('')
  const [cPhone, setCPhone] = useState('')
  const [cRole, setCRole] = useState('')
  const [cError, setCError] = useState('')

  const [dTitle, setDTitle] = useState('')
  const [dCompany, setDCompany] = useState('')
  const [dContact, setDContact] = useState('')
  const [dValue, setDValue] = useState('')
  const [dStage, setDStage] = useState<Stage>('new')
  const [dError, setDError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state))
    } catch {
      // storage unavailable — state still works in memory
    }
  }, [state])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('crm-glass-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  const { deals, contacts, activities } = state

  const pipelineValue = useMemo(() => deals.reduce((s, d) => s + d.value, 0), [deals])
  const wonDeals = deals.filter((d) => d.stage === 'won')
  const winRate = deals.length === 0 ? 0 : Math.round((wonDeals.length / deals.length) * 100)
  const openDeals = deals.length - wonDeals.length

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return contacts
    return contacts.filter((c) =>
      [c.name, c.company, c.email].some((f) => f.toLowerCase().includes(q)),
    )
  }, [contacts, search])

  const sortedActivities = useMemo(
    () => [...activities].sort((a, b) => b.when.localeCompare(a.when)),
    [activities],
  )

  function pushActivity(kind: Activity['kind'], text: string) {
    const entry: Activity = {
      id: `AC-${Date.now()}`,
      kind,
      text,
      when: new Date().toISOString(),
    }
    setState((s) => ({ ...s, activities: [entry, ...s.activities] }))
  }

  function moveDeal(id: string, stage: Stage) {
    setState((s) => ({
      ...s,
      deals: s.deals.map((d) => (d.id === id ? { ...d, stage } : d)),
    }))
  }

  function addContact() {
    if (!cName.trim() || !cCompany.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail.trim())) {
      setCError(t('contacts.required'))
      return
    }
    const contact: Contact = {
      id: `CT-${Date.now()}`,
      name: cName.trim(),
      company: cCompany.trim(),
      email: cEmail.trim(),
      phone: cPhone.trim() || '—',
      role: cRole.trim() || '—',
    }
    setState((s) => ({ ...s, contacts: [contact, ...s.contacts] }))
    pushActivity('contact', `New contact added: ${contact.name} — ${contact.company}`)
    setCName('')
    setCCompany('')
    setCEmail('')
    setCPhone('')
    setCRole('')
    setCError('')
  }

  function addDeal() {
    const value = Number(dValue)
    if (!dTitle.trim() || !dCompany.trim() || !Number.isFinite(value) || value <= 0) {
      setDError(t('dealForm.required'))
      return
    }
    const deal: Deal = {
      id: `DL-${Date.now()}`,
      title: dTitle.trim(),
      company: dCompany.trim(),
      contact: dContact.trim() || '—',
      value,
      stage: dStage,
      created: new Date().toISOString().slice(0, 10),
    }
    setState((s) => ({ ...s, deals: [deal, ...s.deals] }))
    pushActivity('deal', `New deal created: ${deal.title} — ${deal.company} (${money(deal.value)})`)
    setDTitle('')
    setDCompany('')
    setDContact('')
    setDValue('')
    setDStage('new')
    setDError('')
  }

  function resetDemo() {
    setState({ deals: DEALS, contacts: CONTACTS, activities: ACTIVITIES })
    setSearch('')
  }

  const stats = [
    { icon: TrendUp, label: t('stats.pipelineValue'), value: money(pipelineValue), sub: t('stats.pipelineValueSub'), tint: 'bg-emerald-400/20 text-emerald-300' },
    { icon: Trophy, label: t('stats.winRate'), value: `${winRate}%`, sub: t('stats.winRateSub'), tint: 'bg-amber-400/20 text-amber-300' },
    { icon: Kanban, label: t('stats.openDeals'), value: String(openDeals), sub: t('stats.openDealsSub'), tint: 'bg-sky-400/20 text-sky-300' },
    { icon: Users, label: t('stats.contacts'), value: String(contacts.length), sub: t('stats.contactsSub'), tint: 'bg-pink-400/20 text-pink-300' },
  ]

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0b1026] font-sans text-white">
      {/* gradient glow blobs behind the glass */}
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute -top-32 left-[8%] h-96 w-96 rounded-full bg-violet-600/50 blur-[120px]" />
        <div className="absolute top-1/3 right-[4%] h-80 w-80 rounded-full bg-cyan-500/40 blur-[110px]" />
        <div className="absolute bottom-[-10%] left-1/3 h-96 w-96 rounded-full bg-fuchsia-500/35 blur-[130px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.08),transparent_55%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/40">
              <Sparkle size={24} weight="fill" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">{t('app.name')}</p>
              <p className="text-xs text-white/60">{t('app.tagline')}</p>
            </div>
          </div>
          <nav className={`${glass} flex items-center gap-1 px-2 py-1 text-sm`}>
            <a href="#dashboard" className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">{t('nav.dashboard')}</a>
            <a href="#pipeline" className="rounded-full px-3 py-1.5 text-white/70 hover:bg-white/10">{t('nav.pipeline')}</a>
            <a href="#contacts" className="rounded-full px-3 py-1.5 text-white/70 hover:bg-white/10">{t('nav.contacts')}</a>
            <a href="#activity" className="rounded-full px-3 py-1.5 text-white/70 hover:bg-white/10">{t('nav.activity')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className={`${glass} px-3 py-2 text-sm font-semibold transition hover:bg-white/20`}
            >
              {lang === 'en' ? 'عربي' : 'English'}
            </button>
            <button
              onClick={resetDemo}
              className={`${glass} flex items-center gap-1.5 px-3 py-2 text-sm font-semibold transition hover:bg-white/20`}
            >
              <ArrowsClockwise size={16} /> {t('actions.reset')}
            </button>
          </div>
        </header>

        {/* greeting */}
        <div id="dashboard" className="mt-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t('header.greeting')}
          </h1>
          <p className="mt-1 text-sm text-white/60">{t('header.subtitle')}</p>
          <p className="mt-2 text-base text-white/80">{t('header.title')}</p>
        </div>

        {/* stats */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className={`${glass} p-5`}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/60">{s.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${s.tint}`}>
                  <s.icon size={20} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-extrabold tracking-tight">{s.value}</p>
              <p className="mt-1 text-xs text-white/50">{s.sub}</p>
            </div>
          ))}
        </section>

        {/* pipeline */}
        <section id="pipeline" className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <Kanban size={22} className="text-cyan-300" /> {t('pipeline.title')}
              </h2>
              <p className="mt-1 text-sm text-white/60">{t('pipeline.subtitle')}</p>
            </div>
            <p className="text-sm text-white/60">
              <ChartLineUp size={16} className="me-1 inline" />
              {t('stats.pipelineValue')}: <span className="font-bold text-white">{money(pipelineValue)}</span>
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {STAGES.map((stage) => {
              const stageDeals = deals.filter((d) => d.stage === stage)
              const stageTotal = stageDeals.reduce((s, d) => s + d.value, 0)
              return (
                <div key={stage} className={`${glass} flex flex-col p-4`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold">{t(`stages.${stage}`)}</h3>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold">
                      {stageDeals.length} · {money(stageTotal)}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-1 flex-col gap-3">
                    {stageDeals.map((deal) => {
                      const next = NEXT_STAGE[deal.stage]
                      const prev = PREV_STAGE[deal.stage]
                      return (
                        <article
                          key={deal.id}
                          className="rounded-2xl border border-white/15 bg-white/10 p-4 shadow-lg backdrop-blur-md"
                        >
                          <p className="font-semibold leading-snug">{deal.title}</p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-white/60">
                            <BuildingOffice size={13} /> {deal.company} · {deal.contact}
                          </p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-lg font-extrabold text-cyan-300">{money(deal.value)}</span>
                            <span className="flex items-center gap-1">
                              {prev && (
                                <button
                                  onClick={() => moveDeal(deal.id, prev)}
                                  title={t('pipeline.moveBack')}
                                  aria-label={`${t('pipeline.moveBack')}: ${deal.title}`}
                                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/10 transition hover:bg-white/20"
                                >
                                  <CaretLeft size={15} />
                                </button>
                              )}
                              {next && (
                                <button
                                  onClick={() => moveDeal(deal.id, next)}
                                  className="flex items-center gap-1 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 px-2.5 py-1.5 text-xs font-bold shadow transition hover:opacity-90"
                                >
                                  {t('pipeline.moveForward')}
                                  <CaretRight size={13} />
                                </button>
                              )}
                              {!next && (
                                <span className="flex items-center gap-1 rounded-lg bg-emerald-400/20 px-2.5 py-1.5 text-xs font-bold text-emerald-300">
                                  <CheckCircle size={14} /> {t('stages.won')}
                                </span>
                              )}
                            </span>
                          </div>
                        </article>
                      )
                    })}
                    {stageDeals.length === 0 && (
                      <p className="rounded-2xl border border-dashed border-white/15 p-4 text-center text-sm text-white/40">
                        —
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* contacts + add forms */}
        <section id="contacts" className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className={`${glass} p-5 lg:col-span-3`}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Users size={22} className="text-pink-300" /> {t('contacts.title')}
            </h2>
            <p className="mt-1 text-sm text-white/60">{t('contacts.subtitle')}</p>
            <label className="mt-4 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur focus-within:border-cyan-300/60">
              <MagnifyingGlass size={18} className="shrink-0 text-white/50" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('contacts.searchPlaceholder')}
                className="w-full bg-transparent text-sm text-white placeholder-white/40 outline-none"
              />
            </label>
            <ul className="mt-4 divide-y divide-white/10">
              {filteredContacts.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/70 to-cyan-500/70 text-sm font-extrabold">
                      {c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                    </span>
                    <div>
                      <p className="font-semibold">{c.name}</p>
                      <p className="text-xs text-white/60">{c.role} · {c.company}</p>
                    </div>
                  </div>
                  <div className="text-end text-xs text-white/60">
                    <p className="flex items-center gap-1"><Envelope size={13} /> {c.email}</p>
                    <p className="mt-0.5 flex items-center gap-1"><Phone size={13} /> {c.phone}</p>
                  </div>
                </li>
              ))}
              {filteredContacts.length === 0 && (
                <li className="py-6 text-center text-sm text-white/50">{t('contacts.noResults')}</li>
              )}
            </ul>
          </div>

          <div className="flex flex-col gap-6 lg:col-span-2">
            {/* add contact */}
            <div className={`${glass} p-5`}>
              <h3 className="flex items-center gap-2 font-bold">
                <UserPlus size={20} className="text-pink-300" /> {t('contacts.addTitle')}
              </h3>
              <div className="mt-4 flex flex-col gap-2.5">
                <input value={cName} onChange={(e) => setCName(e.target.value)} placeholder={t('contacts.addName')} className={inputCls} />
                <input value={cCompany} onChange={(e) => setCCompany(e.target.value)} placeholder={t('contacts.addCompany')} className={inputCls} />
                <input value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder={t('contacts.addEmail')} type="email" className={inputCls} />
                <div className="flex gap-2.5">
                  <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder={t('contacts.addPhone')} className={inputCls} />
                  <input value={cRole} onChange={(e) => setCRole(e.target.value)} placeholder={t('contacts.addRole')} className={inputCls} />
                </div>
                {cError && <p className="text-xs font-semibold text-rose-300">{cError}</p>}
                <button
                  onClick={addContact}
                  className="mt-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-2.5 text-sm font-bold shadow transition hover:opacity-90"
                >
                  <Plus size={16} /> {t('contacts.addButton')}
                </button>
              </div>
            </div>

            {/* add deal */}
            <div className={`${glass} p-5`}>
              <h3 className="flex items-center gap-2 font-bold">
                <TrendUp size={20} className="text-emerald-300" /> {t('dealForm.title')}
              </h3>
              <p className="mt-1 text-xs text-white/60">{t('dealForm.subtitle')}</p>
              <div className="mt-4 flex flex-col gap-2.5">
                <input value={dTitle} onChange={(e) => setDTitle(e.target.value)} placeholder={t('dealForm.dealTitle')} className={inputCls} />
                <input value={dCompany} onChange={(e) => setDCompany(e.target.value)} placeholder={t('dealForm.company')} className={inputCls} />
                <input value={dContact} onChange={(e) => setDContact(e.target.value)} placeholder={t('dealForm.contact')} className={inputCls} />
                <div className="flex gap-2.5">
                  <input value={dValue} onChange={(e) => setDValue(e.target.value)} placeholder="$" type="number" min="0" className={inputCls} />
                  <select value={dStage} onChange={(e) => setDStage(e.target.value as Stage)} className={`${inputCls} [&>option]:text-black`}>
                    {STAGES.map((s) => (
                      <option key={s} value={s}>{t(`stages.${s}`)}</option>
                    ))}
                  </select>
                </div>
                {dError && <p className="text-xs font-semibold text-rose-300">{dError}</p>}
                <button
                  onClick={addDeal}
                  className="mt-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2.5 text-sm font-bold shadow transition hover:opacity-90"
                >
                  <Plus size={16} /> {t('dealForm.addButton')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* activity timeline */}
        <section id="activity" className="mt-10">
          <div className={`${glass} p-5`}>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <CalendarBlank size={22} className="text-violet-300" /> {t('activity.title')}
            </h2>
            <p className="mt-1 text-sm text-white/60">{t('activity.subtitle')}</p>
            <ol className="relative mt-5 space-y-4 border-s border-white/15 ps-5">
              {sortedActivities.map((a) => {
                const Icon = ACTIVITY_ICON[a.kind]
                return (
                  <li key={a.id} className="relative">
                    <span className={`absolute -start-[2.35rem] flex h-8 w-8 items-center justify-center rounded-full border border-white/15 backdrop-blur ${ACTIVITY_TINT[a.kind]}`}>
                      <Icon size={16} />
                    </span>
                    <p className="text-sm font-medium leading-snug">{a.text}</p>
                    <p className="mt-0.5 text-xs text-white/50">
                      {t(`activity.${a.kind}`)} · {fmtWhen(a.when)}
                    </p>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        <footer className="mt-10 border-t border-white/10 pt-5 pb-2 text-center text-xs text-white/50">
          <p>{t('footer.demo')}</p>
          <p className="mt-1">{t('footer.madeWith')}</p>
        </footer>
      </div>
    </div>
  )
}
