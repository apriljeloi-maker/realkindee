import { useEffect, useRef, useState, type ReactNode } from 'react'
import { allergens, categories, dateKey, dateLabel, daysLeft, emptyFood, emptyProfile, foodGroups, growth, parseDay, parseLabel, recommend, samples, shift, status, type Food, type Profile, type Recipe } from './kindee'

const assets = '/assets'
const paths = {
  Home: 'M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9', Fridge: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 10h14M8 6v1m0 7v3',
  Expiry: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', 'My Goal': 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2Z',
  arrow: 'M4 12h15m-6-6 6 6-6 6', left: 'm15 5-7 7 7 7', right: 'm9 5 7 7-7 7', x: 'm6 6 12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14', search: 'm21 21-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z', camera: 'M3 7h4l2-3h6l2 3h4v13H3Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  leaf: 'M4 20c4-5 7-8 13-11M5 16C2 7 10 4 21 4c-1 10-5 16-13 14', bowl: 'M3 11h18a9 9 0 0 1-18 0Zm5 10h8M8 7l1-3m5 3 1-3', edit: 'm4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4',
}
type IconName = keyof typeof paths
const tabs = ['Home', 'Fridge', 'Expiry', 'My Goal'] as const
type Tab = typeof tabs[number]
const field = 'min-h-12 w-full min-w-0 rounded-[15px] border border-[#dccb7d] bg-[#fff1b0] px-3 py-2.5 text-[15px] text-pine placeholder:text-[#645c3b]'
const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[15px] bg-leaf px-4 py-2 font-semibold text-cream hover:bg-pine'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[15px] border border-[#b4c8aa] bg-paper px-4 py-2 font-semibold text-pine hover:bg-cream'
const panel = 'rounded-[20px] bg-leaf text-cream'
const box = 'rounded-[20px] border border-[#e2cb76] bg-paper'
function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}
function Art({ src, alt = '', className = '', fallback = 'bowl' }: { src: string; alt?: string; className?: string; fallback?: IconName }) {
  const [failed, setFailed] = useState('')
  return failed === src ? <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`grid place-items-center bg-[#e5edd4] text-leaf ${className}`}><Icon name={fallback} size={32} /></span> : <img src={src} alt={alt} className={className} onError={() => setFailed(src)} />
}
function useStored<T,>(key: string, init: () => T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : init() } catch { return init() }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Browsers may disable storage. */ } }, [key, value])
  return [value, setValue] as const
}
function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const opener = document.activeElement as HTMLElement | null
    if (dialog && !dialog.open) dialog.showModal()
    return () => { dialog?.close(); opener?.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); close() }} className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-24px)] max-w-xl overflow-auto rounded-[22px] border border-[#d5bf67] bg-cream p-0 text-pine shadow-2xl backdrop:bg-[#103c2b]/65">
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#e2cb76] bg-cream px-5 py-2.5"><h2 id="dialog-title" className="font-hand text-[36px] leading-none">{title}</h2><button aria-label="ปิด" onClick={close} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-sun"><Icon name="x" /></button></div>
    {children}
  </dialog>
}
function Badge({ days }: { days: number }) {
  const s = status(days)
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-bold ${s.skin}`}>{s.text}</span>
}
function MealImage({ recipe, detail = false }: { recipe: Recipe; detail?: boolean }) {
  const size = detail ? 'h-[190px]' : 'h-[122px] lg:h-[150px]'
  return recipe.image ? <Art src={`${assets}/${recipe.image}`} alt={recipe.title} className={`${size} w-full object-cover object-center`} /> : <div className={`grid ${size} place-items-center bg-[#e9edcc] text-leaf`}><Icon name="bowl" size={44} /></div>
}
function PageTitle({ title, subtitle, icon }: { title: string; subtitle: string; icon: IconName }) {
  return <div className={`${panel} flex items-center justify-between gap-4 px-5 py-5 sm:px-6`}><div><h1 className="font-hand text-[40px] leading-none">{title}</h1><p className="mt-2 text-sm">{subtitle}</p></div><span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-cream text-leaf"><Icon name={icon} size={26} /></span></div>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 content-start gap-1.5 text-sm font-semibold">{label}{children}</label>
}

export default function App() {
  const [tab, setTab] = useState<Tab>('Home')
  const [homeView, setHomeView] = useState<'home' | 'today'>('home')
  const [now, setNow] = useState(() => new Date())
  const today = dateKey(now)
  const [selected, setSelected] = useState<string | null>(null)
  const day = selected ?? today
  const planDay = day < today ? today : day
  const [weekOffset, setWeek] = useState(0)
  const [foods, setFoods] = useStored('kindee-inventory-v1', samples)
  const [profile, setProfile] = useStored('kindee-profile-v1', () => emptyProfile)
  const [draftProfile, setDraftProfile] = useState<Profile>(profile)
  const [goalEdit, setGoalEdit] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [expiryFilter, setExpiryFilter] = useState('all')
  const [foodForm, setFoodForm] = useState<Food | null>(null)
  const [remove, setRemove] = useState<Food | null>(null)
  const [openRecipe, setOpenRecipe] = useState<Recipe | null>(null)
  const [scanning, setScanning] = useState(false)
  const [scanSrc, setScanSrc] = useState('')
  const [scanText, setScanText] = useState('')
  const [scanNotice, setScanNotice] = useState('')
  const [ocrBusy, setOcrBusy] = useState(false)
  const scanRun = useRef(0)
  const [notice, setNotice] = useState('')
  const titleRef = useRef<HTMLElement>(null)
  const didMount = useRef(false)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!didMount.current) { didMount.current = true; return }
    titleRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [tab])
  useEffect(() => {
    if (!scanSrc) return
    return () => URL.revokeObjectURL(scanSrc)
  }, [scanSrc])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const sorted = [...foods].sort((a, b) => (a.expiry || '9999').localeCompare(b.expiry || '9999'))
  const soon = sorted.filter(f => daysLeft(f.expiry, today) >= 0 && daysLeft(f.expiry, today) <= 5)
  const recommendations = recommend(foods, profile, planDay)
  const start = shift(now, -((now.getDay() + 6) % 7) + weekOffset * 7)
  const week = Array.from({ length: 7 }, (_, i) => shift(start, i))
  const report = growth(profile, today)
  const closeScan = () => { scanRun.current++; setOcrBusy(false); setScanning(false); setScanSrc(''); setScanText(''); setScanNotice('') }
  async function scan(file?: File) {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 12 * 1024 * 1024) { setScanNotice('กรุณาเลือกรูปภาพขนาดไม่เกิน 12 MB'); return }
    const run = ++scanRun.current
    setScanSrc(URL.createObjectURL(file)); setScanText(''); setScanNotice('กำลังโหลดตัวอ่านฉลาก…'); setOcrBusy(true)
    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker(['tha', 'eng'], 1, { logger: result => { if (scanRun.current === run && result.status === 'recognizing text') setScanNotice(`กำลังอ่านฉลาก ${Math.round(result.progress * 100)}%`) } })
      try {
        if (scanRun.current !== run) return
        const { data } = await worker.recognize(file)
        if (scanRun.current !== run) return
        setScanText(data.text)
        setScanNotice(data.text.trim() ? 'อ่านฉลากแล้ว โปรดตรวจสอบข้อความและข้อมูลก่อนบันทึก' : 'ไม่พบข้อความที่อ่านได้ ลองถ่ายอีกครั้งหรือกรอกเอง')
      } finally { await worker.terminate() }
    } catch {
      if (scanRun.current === run) setScanNotice('ไม่สามารถอ่านฉลากได้ ลองถ่ายใหม่หรือกรอกข้อมูลเอง')
    } finally { if (scanRun.current === run) setOcrBusy(false) }
  }

  const dayLabel = parseDay(day).toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' })
  return <div className="min-h-dvh w-full bg-gradient-to-b from-sun from-[27.885%] to-cream pb-[106px]">
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <header className="flex items-center justify-between gap-3 py-3.5 sm:py-5">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-[15px] bg-cream ring-1 ring-[#dec665] sm:size-14"><Art src={`${assets}/3c344a70bb5539c1.png`} className="size-full scale-[1.46] object-contain" fallback="leaf" /></span>
          <div><div className="font-hand text-[34px] leading-[.86] text-leaf sm:text-[40px]">KIN DEE<span className="text-[#9d421e]">.</span></div><p className="mt-1.5 text-sm font-semibold">กินดี · กินให้คุ้ม</p></div>
        </div>
        <div className="flex shrink-0 items-center gap-2 rounded-[20px] bg-leaf px-3.5 py-1.5 text-cream sm:px-4"><Icon name="Expiry" size={18} /><div className="text-right"><time dateTime={now.toISOString()} className="block font-hand text-[30px] leading-none tabular-nums">{now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}</time><div className="text-xs font-semibold">{dateLabel(today)}</div></div></div>
      </header>
      <main ref={titleRef} tabIndex={-1} className="space-y-3 outline-none sm:space-y-4">
        {tab === 'Home' && <>
          <div aria-label="มุมมอง Home" className="grid grid-cols-2 gap-2 rounded-[20px] bg-sage p-1.5 sm:max-w-md">
            {(['home', 'today'] as const).map(view => <button key={view} aria-pressed={view === homeView} onClick={() => setHomeView(view)} className={`min-h-11 rounded-[16px] font-hand text-[32px] leading-none ${view === homeView ? 'bg-leaf text-cream' : 'bg-cream text-pine hover:bg-sun'}`}>{view}</button>)}
          </div>
          {homeView === 'home' && <section className={`${panel} relative isolate overflow-hidden px-5 py-4 sm:px-7 sm:py-6`}>
            <div aria-hidden="true" className="pointer-events-none absolute -right-9 -top-24 -z-10 size-64 rounded-full border-[26px] border-[#2e8053] sm:right-9 sm:-top-30 sm:size-76" />
            <div className="flex items-center gap-2 text-sm font-semibold text-sun"><Icon name="leaf" size={17} /> วางแผนมื้อถัดไป ใช้ของในตู้ก่อน</div>
            <h1 className="mt-1.5 font-hand text-[36px] leading-none sm:text-[48px]">{now.getHours() < 12 ? 'Good morning !' : now.getHours() < 18 ? 'Good afternoon !' : 'Good evening !'}</h1>
            <p className="mt-1 max-w-[18ch] font-hand text-[32px] leading-[.99] sm:max-w-none sm:text-[36px]">What do you want to eat today ?</p>
          </section>}
          <div className={homeView === 'home' ? 'grid gap-3 md:grid-cols-[1.25fr_1fr] sm:gap-4' : ''}>
            <section className={`${panel} p-3.5 sm:p-4`}>
              <div className="flex items-center justify-between gap-1 px-1 pb-2">
                <h2 className="flex items-center gap-2 font-hand text-[36px] leading-none">Calendar <Art src={`${assets}/0d1834833155a746.svg`} fallback="Expiry" /></h2>
                <div className="flex items-center gap-0.5">
                  <button className="grid size-11 place-items-center rounded-full hover:bg-pine" aria-label="สัปดาห์ก่อน" onClick={() => setWeek(v => v - 1)}><Icon name="left" size={18} /></button>
                  <button className="grid size-11 place-items-center rounded-full hover:bg-pine" aria-label="สัปดาห์ถัดไป" onClick={() => setWeek(v => v + 1)}><Icon name="right" size={18} /></button>
                </div>
              </div>
              <div className="rounded-[15px] bg-cream px-2 py-2.5 text-pine sm:px-3">
                <div className="flex items-center justify-between gap-1 px-1"><p className="text-sm font-bold">{dayLabel}</p><button className="min-h-11 px-1 text-sm font-bold underline underline-offset-4" onClick={() => { setSelected(null); setWeek(0) }}>วันนี้</button></div>
                <div className="grid grid-cols-7 gap-0.5 sm:gap-1">{week.map(d => {
                  const key = dateKey(d)
                  return <button key={key} onClick={() => setSelected(key === today ? null : key)} aria-label={dateLabel(key)} aria-current={key === today ? 'date' : undefined} aria-pressed={key === day} className={`relative flex min-h-[61px] min-w-0 flex-col items-center justify-center rounded-[12px] text-sm ${key === day ? 'bg-leaf text-cream' : 'hover:bg-sun'}`}><span>{d.toLocaleDateString('en', { weekday: 'short' })}</span><span className="font-hand text-[26px] leading-none">{d.getDate()}</span>{sorted.some(item => item.expiry === key) && <i className="absolute bottom-1 size-1 rounded-full bg-current" />}</button>
                })}</div>
              </div>
            </section>
            {homeView === 'home' && <section className={`${panel} px-4 py-3.5 sm:px-5`}>
              <div className="mb-1 flex items-center justify-between gap-2"><h2 className="font-hand text-[36px] leading-none">Reminder</h2><button className="flex min-h-11 items-center gap-1 rounded-lg px-1 text-sm font-semibold hover:bg-pine" onClick={() => { setExpiryFilter('all'); setTab('Expiry') }}>ดูทั้งหมด <Icon name="arrow" size={17} /></button></div>
              {soon.length ? <ul className="divide-y divide-[#69a382]">{soon.slice(0, 3).map(item => <li key={item.id}><button onClick={() => setFoodForm(item)} className="flex min-h-11 w-full items-center justify-between gap-2 py-1.5 text-left text-sm hover:text-white"><span className="flex min-w-0 items-center gap-2 break-words"><Art src={`${assets}/0e67d7e710d9b481.svg`} className="shrink-0" />{item.name}</span><Badge days={daysLeft(item.expiry, today)} /></button></li>)}</ul> : <p className="py-4 text-sm">ไม่มีของที่ใกล้หมดอายุใน 5 วันข้างหน้า</p>}
            </section>}
          </div>
          <section aria-labelledby="meal-title">
            <div className="mb-2.5 flex flex-wrap items-end justify-between gap-2 px-1 pt-1">
              <div><h2 id="meal-title" className="font-hand text-[36px] leading-none">Today’s Menu</h2><p className="mt-1 text-sm">เลือกจากของในตู้ที่ควรใช้ก่อน · {dateLabel(planDay)}</p></div>
              <button onClick={() => setTab('My Goal')} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-3 text-sm font-semibold ring-1 ring-[#e2cb76] hover:bg-paper"><Icon name="leaf" size={17} /> ตั้งค่าอาหารที่แพ้</button>
            </div>
            {day < today && <p className="mb-2 text-sm">เลือกวันย้อนหลังอยู่ เมนูด้านล่างอ้างอิงวัตถุดิบที่ใช้ได้วันนี้</p>}
            <div className="grid gap-3 md:grid-cols-3 sm:gap-4">
              {recommendations.map(({ meal, pick }) => <article key={meal} className={`${panel} overflow-hidden`}>
                <div className="flex min-h-12 items-center justify-between gap-2 px-4 py-1.5"><h3 className="font-hand text-[36px] leading-none">{meal}</h3>{pick && <span className="shrink-0 text-xs font-semibold">≈ {pick.recipe.kcal} kcal</span>}</div>
                {pick ? <button onClick={() => setOpenRecipe(pick.recipe)} className="group block w-full text-left focus-visible:outline-offset-[-4px]">
                  <MealImage recipe={pick.recipe} />
                  <div className="flex items-center justify-between gap-2 px-4 py-3"><div className="min-w-0"><p className="font-semibold">{pick.recipe.title}</p><p className="mt-1 text-sm text-cream">ใช้{pick.earliest.name}ก่อน · {status(pick.days).text}</p></div><span className="grid size-9 shrink-0 place-items-center rounded-full bg-cream text-leaf group-hover:bg-sun"><Icon name="arrow" size={18} /></span></div>
                </button> : <div className="px-4 py-5 text-sm">ยังไม่มีเมนูที่ตรงกับวัตถุดิบและข้อมูลการแพ้ ลองเพิ่มวัตถุดิบหรือตรวจสอบโปรไฟล์</div>}
              </article>)}
            </div>
            <p className="mt-2.5 px-1 text-sm">แนะนำตามวัตถุดิบและการแพ้ที่บันทึกไว้ ควรอ่านฉลากและตรวจการปนเปื้อนก่อนปรุงเสมอ</p>
          </section>
        </>}

        {tab === 'Fridge' && <>
          <PageTitle title="Ingredient" subtitle={`ตู้เย็นของฉัน · ${foods.length} รายการ`} icon="Fridge" />
          <div className="flex flex-wrap gap-2">
            <label className="flex min-h-12 min-w-[min(100%,230px)] flex-1 items-center gap-2 rounded-[15px] border border-[#dccb7d] bg-paper px-3"><Icon name="search" size={19} /><input type="search" aria-label="ค้นหาอาหาร" placeholder="ค้นหาชื่ออาหารหรือยี่ห้อ" value={query} onChange={e => setQuery(e.target.value)} className="min-h-11 w-full min-w-0 text-sm outline-offset-[-2px]" /></label>
            <button className={primary} onClick={() => setScanning(true)}><Icon name="camera" /> Scan Food</button>
            <button className={secondary} onClick={() => setFoodForm({ ...emptyFood })}><Icon name="plus" size={19} /> เพิ่มรายการ</button>
          </div>
          <Field label="หมวดหมู่"><select className={field} value={category} onChange={e => setCategory(e.target.value)}><option value="All">ทุกหมวดหมู่</option>{categories.map(c => <option key={c}>{c}</option>)}</select></Field>
          <div className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
            {categories.filter(c => category === 'All' || c === category).map(c => {
              const items = sorted.filter(food => food.category === c && `${food.name} ${food.brand}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
              return <section key={c} className={`${panel} overflow-hidden`}>
                <h2 className="flex items-center gap-1.5 px-3 py-1.5 font-hand text-[32px] leading-none"><Art src={`${assets}/6d18e05b33747471.svg`} className="shrink-0" /> {c} <span className="ml-auto pr-1 font-sans text-sm">{items.length}</span></h2>
                <div className="mx-2 mb-2 rounded-[15px] bg-paper p-1 text-pine">{items.length ? items.map(item => <button key={item.id} onClick={() => setFoodForm(item)} className="flex min-h-16 w-full items-center justify-between gap-2 rounded-[12px] p-2.5 text-left hover:bg-cream"><span className="min-w-0 break-words text-sm"><span className="block font-bold">{item.name}{item.brand ? ` · ${item.brand}` : ''}</span><span className="block">หมดอายุ: {dateLabel(item.expiry)}</span><span className="block">{item.kcal ? `${item.kcal} kcal` : 'ไม่ระบุแคลอรี'}{item.serving && ` / ${item.serving}`}</span></span><Icon name="edit" size={18} /></button>) : <p className="p-3 text-sm">ไม่พบรายการในหมวดนี้</p>}</div>
              </section>
            })}
          </div>
        </>}
        {tab === 'Expiry' && <>
          <PageTitle title="Expiry" subtitle="เช็กวันหมดอายุ แล้วเลือกใช้ของที่อยู่ได้ไม่นานก่อน" icon="Expiry" />
          <div className="flex flex-wrap gap-2" aria-label="กรองสถานะ">{[['all', 'ทั้งหมด'], ['soon', 'ใกล้หมดอายุ'], ['check', 'ควรตรวจเร็ว ๆ นี้'], ['good', 'ยังมีเวลา'], ['expired', 'หมดอายุแล้ว'], ['unknown', 'ไม่ระบุวัน']].map(([key, label]) => <button key={key} aria-pressed={expiryFilter === key} className={expiryFilter === key ? primary : secondary} onClick={() => setExpiryFilter(key)}>{label}{key !== 'all' && <span>{sorted.filter(item => status(daysLeft(item.expiry, today)).group === key).length}</span>}</button>)}</div>
          {[
            { title: 'วันหมดอายุที่กำลังจะมาถึง', match: (d: number) => Number.isFinite(d) && d >= 0 },
            { title: 'หมดอายุแล้ว · ไม่แนะนำให้ใช้', match: (d: number) => d < 0 },
            { title: 'ยังไม่ระบุวันหมดอายุ', match: (d: number) => !Number.isFinite(d) },
          ].map(group => {
            const entries = sorted.filter(item => { const d = daysLeft(item.expiry, today); return group.match(d) && (expiryFilter === 'all' || status(d).group === expiryFilter) })
            if (!entries.length) return null
            return <section key={group.title} className={`${box} overflow-hidden`}><h2 className="bg-leaf px-4 py-3 text-base font-bold text-cream">{group.title}</h2><ul className="divide-y divide-[#e6dfb4] px-3">{entries.map(item => <li key={item.id}><button onClick={() => setFoodForm(item)} className="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-cream"><span className="min-w-0 break-words"><span className="block font-bold">{item.name}</span><span className="block text-sm">{dateLabel(item.expiry)}</span></span><Badge days={daysLeft(item.expiry, today)} /></button></li>)}</ul></section>
          })}
          {!sorted.some(item => expiryFilter === 'all' || status(daysLeft(item.expiry, today)).group === expiryFilter) && <p className={`${box} p-5`}>ไม่มีรายการสำหรับตัวกรองนี้</p>}
        </>}
        {tab === 'My Goal' && <>
          <PageTitle title="My Goal" subtitle="เป้าหมายสุขภาพและความชอบของคุณ" icon="My Goal" />
          <div className="grid items-start gap-3 lg:grid-cols-[1fr_.68fr]">
            {!goalEdit ? <section className={`${panel} overflow-hidden`}>
              <div className="flex items-center gap-4 bg-[#397855] px-4 py-2"><Art src={`${assets}/c358acdcdbaa0898.svg`} className="shrink-0" fallback="My Goal" /><div className="min-w-0"><h2 className="break-words font-hand text-[36px] leading-none">{profile.name || 'My Profile'}</h2><p className="mt-1 text-sm">{report ? `อายุ ${report.age} ปี` : 'ยังไม่ได้ระบุอายุ'}</p></div></div>
              <dl className="grid grid-cols-2 gap-4 px-5 py-4 text-sm">{[
                ['เพศ', profile.sex === 'male' ? 'ชาย' : profile.sex === 'female' ? 'หญิง' : profile.sex ? 'ไม่ระบุ' : ''], ['ระดับกิจกรรม', profile.activity], ['ส่วนสูง', profile.height && `${profile.height} ซม.`], ['น้ำหนัก', profile.weight && `${profile.weight} กก.`], ['อาหารที่ชอบ', profile.likes], ['อาหารที่ไม่ชอบ', profile.dislikes], ['อาหารที่แพ้', [...allergens.filter(([key]) => profile.allergies.includes(key)).map(([, label]) => label), profile.otherAllergies].filter(Boolean).join(', ')], ['เป้าหมาย', profile.goal],
              ].map(([label, value]) => <div key={label} className="min-w-0 break-words"><dt className="font-bold text-sun">{label}</dt><dd>{value || 'ยังไม่ระบุ'}</dd></div>)}</dl>
              <button className={`${secondary} mx-5 mb-5`} onClick={() => { setDraftProfile(profile); setGoalEdit(true) }}><Icon name="edit" size={18} /> แก้ไขโปรไฟล์</button>
            </section> : <form className={`${box} space-y-4 p-4 sm:p-5`} onSubmit={e => { e.preventDefault(); setProfile(draftProfile); setGoalEdit(false); setNotice('บันทึกโปรไฟล์แล้ว') }}>
              <h2 className="font-hand text-[36px] leading-none">My Profile</h2>
              <div className="grid grid-cols-2 gap-3">
                <Field label="ชื่อเล่น"><input className={field} maxLength={50} value={draftProfile.name} onChange={e => setDraftProfile({ ...draftProfile, name: e.target.value })} /></Field>
                <Field label="วันเกิด (คำนวณอายุ)"><input className={field} type="date" min="1900-01-01" max={today} value={draftProfile.birth} onChange={e => setDraftProfile({ ...draftProfile, birth: e.target.value })} /></Field>
                <Field label="เพศสำหรับกราฟการเติบโต"><select className={field} value={draftProfile.sex} onChange={e => setDraftProfile({ ...draftProfile, sex: e.target.value })}><option value="">เลือกเพศ</option><option value="female">หญิง</option><option value="male">ชาย</option><option value="unspecified">ไม่ระบุ</option></select></Field>
                <Field label="ระดับกิจกรรม"><select className={field} value={draftProfile.activity} onChange={e => setDraftProfile({ ...draftProfile, activity: e.target.value })}><option value="">เลือกระดับ</option>{['น้อย', 'ปานกลาง', 'ค่อนข้างมาก', 'มาก'].map(s => <option key={s}>{s}</option>)}</select></Field>
                <Field label="น้ำหนัก (กก.)"><input className={field} type="number" min="1" max="500" step="0.1" value={draftProfile.weight} onChange={e => setDraftProfile({ ...draftProfile, weight: e.target.value })} /></Field>
                <Field label="ส่วนสูง (ซม.)"><input className={field} type="number" min="30" max="300" step="0.1" value={draftProfile.height} onChange={e => setDraftProfile({ ...draftProfile, height: e.target.value })} /></Field>
              </div>
              {([['likes', 'อาหารที่ชอบ'], ['dislikes', 'อาหารที่ไม่ชอบ'], ['goal', 'เป้าหมายสุขภาพ']] as const).map(([key, label]) => <Field key={key} label={label}><input className={field} maxLength={160} value={draftProfile[key]} onChange={e => setDraftProfile({ ...draftProfile, [key]: e.target.value })} /></Field>)}
              <fieldset><legend className="mb-1 text-sm font-bold">อาหารที่แพ้</legend><div className="flex flex-wrap gap-2">{allergens.map(([key, label]) => <label key={key} className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#d8c76f] bg-cream px-3 text-sm"><input type="checkbox" className="size-4 accent-leaf" checked={draftProfile.allergies.includes(key)} onChange={e => setDraftProfile({ ...draftProfile, allergies: e.target.checked ? [...draftProfile.allergies, key] : draftProfile.allergies.filter(k => k !== key) })} />{label}</label>)}</div></fieldset>
              <Field label="แพ้อาหารอื่น ๆ (คั่นด้วยจุลภาค)"><input className={field} maxLength={200} value={draftProfile.otherAllergies} onChange={e => setDraftProfile({ ...draftProfile, otherAllergies: e.target.value })} /></Field>
              <p className="text-sm">หากระบบไม่รู้จักรายการแพ้ที่ระบุ ระบบจะไม่แนะนำเมนูเพื่อความปลอดภัย</p>
              <div className="flex flex-wrap gap-2"><button className={primary}>บันทึกโปรไฟล์</button><button type="button" className={secondary} onClick={() => setGoalEdit(false)}>ยกเลิก</button></div>
            </form>}
            <section className={`${box} p-5`}>
              <h2 className="font-hand text-[36px] leading-none">Eat all 5</h2>
              <p className="mt-2 text-sm">กินให้ครบ 5 หมู่และหลากหลายตลอดวัน เลือกอาหารที่ไม่แพ้ ดื่มน้ำเปล่า และกินให้เพียงพอกับความหิวและกิจกรรม</p>
              <ul className="mt-3 flex flex-wrap gap-2">{foodGroups.map((group, i) => <li key={group} className="rounded-full bg-cream px-3 py-1.5 text-sm font-semibold">{i + 1}. {group}</li>)}</ul>
              <div className="mt-4 rounded-[15px] bg-[#e3efda] p-3.5 text-sm"><h3 className="font-bold">การเติบโตในวัยรุ่น</h3>
                {report?.teen && report.band ? <p className="mt-1">ส่วนสูงตามอายุ: {report.band} เทียบกับกราฟอ้างอิง CDC ตามอายุและเพศ เป็นค่าประมาณ ไม่ใช่การวินิจฉัย ควรดูแนวโน้มจากหลายครั้งร่วมกับบุคลากรสุขภาพ</p> : <p className="mt-1">{report?.teen ? 'ระบุส่วนสูงและเพศเพื่อดูช่วงเปอร์เซ็นไทล์ส่วนสูงตามอายุ' : 'สำหรับอายุ 10–19 ปี ใช้กราฟส่วนสูงตามอายุและเพศเมื่อกรอกข้อมูลครบ'}</p>}
                <p className="mt-2">ไม่ใช้ BMI ผู้ใหญ่ และไม่ตั้งเป้าจำกัดแคลอรีอัตโนมัติ</p>
                <a href="https://www.cdc.gov/growthcharts/cdc-data-files.htm" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-bold underline">แหล่งข้อมูล: CDC Growth Charts</a>
              </div>
              <p className="mt-3 text-sm">ข้อมูลตัวอย่างบันทึกในเบราว์เซอร์นี้เท่านั้น ไม่แนะนำให้ใช้กับข้อมูลส่วนตัวจริงในตัวอย่าง</p>
            </section>
          </div>
        </>}
      </main>
    </div>
    <nav aria-label="เมนูหลัก" className="fixed inset-x-0 bottom-0 z-20 border-t border-[#d9bf67] bg-sun pb-[env(safe-area-inset-bottom)] shadow-[0_-5px_24px_#78551017]">
      <div className="mx-auto grid max-w-2xl grid-cols-4 gap-1 px-2 py-1.5">
        {tabs.map(item => <button key={item} aria-current={tab === item ? 'page' : undefined} onClick={() => setTab(item)} className="group flex min-h-[65px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-[16px] px-0.5 font-hand text-[21px] leading-none text-pine hover:bg-cream/65">
          <span className={`grid h-10 w-12 place-items-center rounded-full ${tab === item ? 'bg-cream shadow-[2px_3px_5px_#795c2c45]' : 'bg-[radial-gradient(ellipse_at_center,#d3e6b4_5%,#f9edab_72%)]'}`}><Icon name={item} size={23} /></span><span className={tab === item ? 'underline decoration-2 underline-offset-3' : ''}>{item}</span>
        </button>)}
      </div>
    </nav>
    {openRecipe && <Modal title={openRecipe.meal} close={() => setOpenRecipe(null)}>
      <div className="bg-leaf text-cream">
        <MealImage recipe={openRecipe} detail />
        <div className="space-y-4 p-5 text-sm">
          <div><h3 className="text-xl font-bold">{openRecipe.title}</h3><p className="mt-1">ประมาณ {openRecipe.kcal} kcal ต่อที่ · {openRecipe.min} นาที</p></div>
          <section><h3 className="font-hand text-[36px] leading-none">Ingredients</h3><ul className="mt-1 list-disc space-y-1 pl-5">{openRecipe.ingredients.map(i => <li key={i}>{i}</li>)}</ul></section>
          <section><h3 className="font-hand text-[36px] leading-none">How to cook</h3><ol className="mt-1 list-decimal space-y-2 pl-5">{openRecipe.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
          <p className="rounded-xl bg-cream p-3 text-pine">ตรวจฉลากทุกชิ้นและหลีกเลี่ยงการปนเปื้อนจากอาหารที่แพ้</p>
        </div>
      </div>
    </Modal>}
    {scanning && <Modal title="Scan Food" close={closeScan}>
      <div className="space-y-3 p-4">
        <div className="relative grid min-h-44 place-items-center overflow-hidden rounded-[20px] border-2 border-dashed border-sage bg-[#e3edce] text-center">
          {scanSrc ? <Art src={scanSrc} alt="รูปฉลากที่เลือก" className="h-56 w-full object-contain" fallback="camera" /> : <div className="grid justify-items-center gap-2 px-4 py-8 text-sm"><Icon name="camera" size={35} /> วางฉลากให้ชัดและอยู่ในแสงสว่าง</div>}
        </div>
        <div className="flex flex-wrap gap-2">
          {[['ถ่ายฉลาก', true], ['อัปโหลดรูป', false]].map(([label, camera]) => <label key={String(label)} className={`${camera ? primary : secondary} relative cursor-pointer focus-within:outline-2 focus-within:outline-offset-2`}><Icon name={camera ? 'camera' : 'plus'} size={18} />{label}<input className="absolute inset-0 w-full cursor-pointer opacity-0" aria-label={String(label)} type="file" accept="image/*" capture={camera ? 'environment' : undefined} onChange={e => { void scan(e.target.files?.[0]); e.target.value = '' }} /></label>)}
        </div>
        <p className="text-sm" role="status">{scanNotice || 'รองรับ OCR ภาษาไทยและอังกฤษ ประมวลผลรูปในเบราว์เซอร์'}</p>
        {scanSrc && !ocrBusy && <Field label="ข้อความจากฉลาก"><textarea rows={3} value={scanText} onChange={e => setScanText(e.target.value)} className={field} /></Field>}
        <button className={`${primary} disabled:cursor-not-allowed disabled:bg-sage disabled:text-[#102d20]`} disabled={ocrBusy} onClick={() => { setFoodForm({ ...emptyFood, ...parseLabel(scanText) }); closeScan() }}>{scanText.trim() ? 'ตรวจสอบและแก้ไขข้อมูล' : 'กรอกข้อมูลเอง'}</button>
      </div>
    </Modal>}
    {foodForm && !remove && <Modal title={foodForm.id ? 'Edit Ingredient' : 'Add Ingredient'} close={() => setFoodForm(null)}>
      <form className="space-y-3 p-4" onSubmit={e => {
        e.preventDefault()
        if (!foodForm.name.trim()) return
        const data = { ...foodForm, name: foodForm.name.trim(), id: foodForm.id || crypto.randomUUID() }
        setFoods(items => foodForm.id ? items.map(item => item.id === data.id ? data : item) : [...items, data])
        if (!foodForm.id) { setQuery(''); setCategory('All') }
        setFoodForm(null); setNotice('บันทึกรายการแล้ว')
      }}>
        <Field label="ชื่ออาหาร"><input className={field} required maxLength={100} value={foodForm.name} onChange={e => setFoodForm({ ...foodForm, name: e.target.value })} /></Field>
        <Field label="ยี่ห้อ"><input className={field} maxLength={100} value={foodForm.brand} onChange={e => setFoodForm({ ...foodForm, brand: e.target.value })} /></Field>
        <Field label="หมวดหมู่"><select className={field} value={foodForm.category} onChange={e => setFoodForm({ ...foodForm, category: e.target.value as Food['category'] })}>{categories.map(c => <option key={c}>{c}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Calories (kcal)"><input type="number" min="0" step="any" className={field} value={foodForm.kcal} onChange={e => setFoodForm({ ...foodForm, kcal: e.target.value })} /></Field><Field label="ปริมาณต่อหน่วย"><input className={field} maxLength={75} placeholder="เช่น 100 กรัม" value={foodForm.serving} onChange={e => setFoodForm({ ...foodForm, serving: e.target.value })} /></Field></div>
        <Field label="วันหมดอายุ"><input className={field} type="date" min="1900-01-01" max="2199-12-31" value={foodForm.expiry} onChange={e => setFoodForm({ ...foodForm, expiry: e.target.value })} /></Field>
        <div className="flex flex-wrap gap-2 pt-1"><button className={primary}>บันทึกรายการ</button>{foodForm.id && <button type="button" className="min-h-11 rounded-[15px] bg-[#ffd2c5] px-4 font-semibold text-[#7e251c]" onClick={() => setRemove(foodForm)}>ลบรายการ</button>}</div>
      </form>
    </Modal>}
    {remove && <Modal title="ลบรายการ" close={() => setRemove(null)}><div className="space-y-3 p-4"><p>ต้องการลบ {remove.name} ออกจากตู้เย็นหรือไม่?</p><div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-[15px] bg-[#902f24] px-4 font-semibold text-white" onClick={() => { setFoods(items => items.filter(item => item.id !== remove.id)); setRemove(null); setFoodForm(null); setNotice('ลบรายการแล้ว') }}>ยืนยันการลบ</button><button className={secondary} onClick={() => setRemove(null)}>ยกเลิก</button></div></div></Modal>}
    {notice && <div role="status" className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full bg-pine px-4 py-2 text-center text-sm font-semibold text-white shadow-lg">{notice}</div>}
  </div>
}
