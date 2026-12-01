import { useEffect, useRef, useState } from 'react'

type Screen = 'select' | 'overview' | 'editor'
type ViewMode = '2D' | '3D'
type FlowMode = 'POC flow' | 'Full flow'
type BayStatus = 'not-planned' | 'planned'

type Bay = {
  id: string
  label: string
  department: string
  hfb: string
  width: number
  depth: number
  gondola?: string
  side?: 'A' | 'B'
  size: string
  status: BayStatus
}

const plannedBayIds = new Set(['B01', 'B02', 'B05', 'B07', 'B10', 'B15', 'B16', 'B22', 'B29'])

function makeBays(start: number, count: number, department: string, hfb: string, gondola?: string): Bay[] {
  return Array.from({ length: count }, (_, index) => {
    const number = start + index
    const id = `B${String(number).padStart(2, '0')}`
    return {
      id,
      label: String(number).padStart(2, '0'),
      department,
      hfb,
      width: department === 'Kitchen' ? 1200 : 1000,
      depth: 600,
      gondola,
      side: gondola ? (index < count / 2 ? 'A' : 'B') : undefined,
      size: `${department === 'Kitchen' ? 1200 : 1000} × 600 mm`,
      status: plannedBayIds.has(id) ? 'planned' : 'not-planned',
    }
  })
}

const initialBays: Bay[] = [
  ...makeBays(1, 6, 'Living room', 'HFB 01'),
  ...makeBays(7, 8, 'Workspaces', 'HFB 03', 'G1'),
  ...makeBays(15, 8, 'Bedroom', 'HFB 04', 'G2'),
  ...makeBays(23, 6, 'Kitchen', 'HFB 07'),
  ...makeBays(29, 8, 'Dining', 'HFB 05', 'G3'),
]

const products = [
  { name: 'BILLY', article: '002.638.50', size: '80 × 28 × 202 cm', sales: '42 pcs / week', color: 'bg-[#e5c794]', width: 'w-[24%]' },
  { name: 'KALLAX', article: '202.758.14', size: '77 × 39 × 77 cm', sales: '36 pcs / week', color: 'bg-[#adc5b8]', width: 'w-[19%]' },
  { name: 'EKET', article: '703.321.24', size: '35 × 35 × 35 cm', sales: '31 pcs / week', color: 'bg-[#c8b8cf]', width: 'w-[17%]' },
  { name: 'IVAR', article: '692.513.45', size: '89 × 30 × 124 cm', sales: '27 pcs / week', color: 'bg-[#e8b5a7]', width: 'w-[21%]' },
  { name: 'LACK', article: '304.499.08', size: '30 × 26 cm', sales: '58 pcs / week', color: 'bg-[#9ebbd0]', width: 'w-[14%]' },
  { name: 'BESTÅ', article: '702.458.48', size: '60 × 40 × 64 cm', sales: '23 pcs / week', color: 'bg-[#d4cba9]', width: 'w-[26%]' },
  { name: 'LOMMARP', article: '904.830.27', size: '102 × 50 × 101 cm', sales: '12 pcs / week', color: 'bg-[#b5c9a2]', width: 'w-[23%]' },
  { name: 'HAVSTA', article: '303.886.34', size: '81 × 47 × 89 cm', sales: '16 pcs / week', color: 'bg-[#e2b4b4]', width: 'w-[18%]' },
]

const storeCodes: Record<string, string> = {
  'Kungens Kurva': 'SE-001',
  Barkarby: 'SE-002',
  Älmhult: 'SE-003',
}

function storeLabel(store: string) {
  return `${store} · ${storeCodes[store] ?? 'SE-001'}`
}

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    store: <><path d="M3 9l1.4-5h11.2L17 9" /><path d="M5 9v7h10V9M8 16v-4h4v4" /><path d="M3 9c0 1.1.9 2 2 2s2-.9 2-2c0 1.1.9 2 2 2s2-.9 2-2c0 1.1.9 2 2 2s2-.9 2-2c0 1.1.9 2 2 2s2-.9 2-2" /></>,
    grid: <><rect x="3" y="3" width="5" height="5" rx="1" /><rect x="12" y="3" width="5" height="5" rx="1" /><rect x="3" y="12" width="5" height="5" rx="1" /><rect x="12" y="12" width="5" height="5" rx="1" /></>,
    chevron: <path d="M6 8l4 4 4-4" />,
    arrow: <path d="M5 10h10M11 6l4 4-4 4" />,
    back: <path d="M15 10H5m4-4l-4 4 4 4" />,
    cube: <><path d="M10 2l7 4v8l-7 4-7-4V6l7-4z" /><path d="M3 6l7 4 7-4M10 10v8" /></>,
    layers: <><path d="M3 7l7-4 7 4-7 4-7-4z" /><path d="M3 11l7 4 7-4M3 15l7 4 7-4" /></>,
    zoomIn: <><circle cx="9" cy="9" r="5" /><path d="M13 13l4 4M9 6v6M6 9h6" /></>,
    zoomOut: <><circle cx="9" cy="9" r="5" /><path d="M13 13l4 4M6 9h6" /></>,
    undo: <><path d="M7 6L3 10l4 4" /><path d="M4 10h7a5 5 0 015 5" /></>,
    info: <><circle cx="10" cy="10" r="8" /><path d="M10 9v5M10 6h.01" /></>,
    close: <path d="M5 5l10 10M15 5L5 15" />,
    check: <path d="M4 10l4 4 8-8" />,
    warning: <><path d="M10 3l8 14H2L10 3z" /><path d="M10 8v4M10 15h.01" /></>,
    save: <><path d="M4 3h10l3 3v11H3V3h1z" /><path d="M6 3v5h7V3M6 17v-6h8v6" /></>,
    box: <><rect x="3" y="5" width="14" height="11" rx="1" /><path d="M3 9h14M7 5v11M13 5v11" /></>,
    user: <><circle cx="10" cy="7" r="3" /><path d="M4 17c.5-3 2.5-5 6-5s5.5 2 6 5" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Segmented({ value, onChange }: { value: ViewMode; onChange: (value: ViewMode) => void }) {
  return (
    <div className="segmented-control inline-flex rounded-md border border-[#ccd2d8] bg-white p-0.5">
      {(['2D', '3D'] as ViewMode[]).map(item => (
        <button key={item} onClick={() => onChange(item)} className={`segmented-control__option ${value === item ? 'segmented-control__option--selected' : ''} min-w-14 rounded px-3 py-1.5 text-sm font-medium transition ${value === item ? 'bg-[#0058a3] text-white shadow-sm' : 'text-[#4b5563] hover:bg-[#f1f3f5]'}`}>
          {item}
        </button>
      ))}
    </div>
  )
}

function FlowToggle({ value, onChange }: { value: FlowMode; onChange: (value: FlowMode) => void }) {
  return (
    <div className="flow-mode-control">
      <div className="segmented-control inline-flex rounded-md border border-[#ccd2d8] bg-white p-0.5" aria-label="Prototype flow">
        {(['POC flow', 'Full flow'] as FlowMode[]).map(item => (
          <button key={item} onClick={() => onChange(item)} className={`segmented-control__option ${value === item ? 'segmented-control__option--selected' : ''} rounded px-3 py-1.5 text-xs font-medium transition ${value === item ? 'bg-[#111111] text-white' : 'text-[#4b5563] hover:bg-[#f1f3f5]'}`}>
            {item}
          </button>
        ))}
      </div>
      <span className="flow-mode-info"><Icon name="info" size={13} /> POC flow = what we build now. Full flow = where we are heading.</span>
    </div>
  )
}

function Header({ store, onHome, flowMode, onFlowModeChange }: { store?: string; onHome?: () => void; flowMode: FlowMode; onFlowModeChange: (value: FlowMode) => void }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-[#dde1e5] bg-white px-7">
      <button onClick={onHome} className="flex items-center gap-3 text-left" aria-label="Go to store selection">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0058a3] text-white"><Icon name="grid" size={16} /></span>
        <span>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#697581]">IKEA Retail</span>
          <span className="block text-[15px] font-semibold text-[#111820]">Sales Merchandising Tool</span>
        </span>
      </button>
      <div className="flex items-center gap-6">
        <FlowToggle value={flowMode} onChange={onFlowModeChange} />
        <div className="flex items-center gap-2 text-sm text-[#56616c]"><Icon name="user" /><span>Sales Planner · Central Planning Hub</span></div>
      {store && (
        <div className="flex items-center gap-3 border-l border-[#e3e6e8] pl-6">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#edf4fa] text-[#0058a3]"><Icon name="store" /></span>
          <div>
            <p className="text-[11px] text-[#697581]">Selected store</p>
            <p className="text-sm font-semibold text-[#1b2733]">{store}</p>
          </div>
          <Icon name="chevron" size={16} />
        </div>
      )}
      </div>
    </header>
  )
}

function StoreSelection({ onOpen, flowMode, onFlowModeChange }: { onOpen: (view: ViewMode, store: string) => void; flowMode: FlowMode; onFlowModeChange: (value: FlowMode) => void }) {
  const [country, setCountry] = useState('Sweden')
  const [store, setStore] = useState('Kungens Kurva')
  const [view, setView] = useState<ViewMode>('2D')
  const [loading, setLoading] = useState(false)

  function openStore(storeOverride?: string) {
    setLoading(true)
    window.setTimeout(() => onOpen(view, storeOverride ?? store), 700)
  }

  return (
    <div className="min-h-screen bg-[#f5f6f7]">
      <Header flowMode={flowMode} onFlowModeChange={onFlowModeChange} />
      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[900px] items-center justify-center px-10 py-14">
        <section className="w-[520px] rounded-xl border border-[#dfe3e6] bg-white p-8 shadow-[0_8px_28px_rgba(32,45,58,0.07)]">
          <h2 className="text-xl font-semibold text-[#18232d]">Open a store</h2>
          <p className="mt-1.5 text-sm text-[#697581]">Choose from stores with sales data available.</p>
          <div className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#283541]">Country</span>
              <div className="relative">
                <select value={country} onChange={e => setCountry(e.target.value)} className="field">
                  <option>Sweden</option><option>Denmark</option><option>Norway</option>
                </select>
                <span className="pointer-events-none absolute right-3 top-3.5"><Icon name="chevron" size={16} /></span>
              </div>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[#283541]">Store</span>
              <div className="relative">
                <select value={store} onChange={e => setStore(e.target.value)} className="field">
                  <option>Kungens Kurva</option><option>Barkarby</option><option>Älmhult</option>
                  <option disabled>Uppsala — No sales data yet</option>
                  <option disabled>Västerås — No sales data yet</option>
                </select>
                <span className="pointer-events-none absolute right-3 top-3.5"><Icon name="chevron" size={16} /></span>
              </div>
              <span className="mt-2 flex items-center gap-1.5 text-xs text-[#74808a]"><Icon name="info" size={13} /> Stores without sales data are not available yet.</span>
            </label>
            <div>
              <span className="mb-2 block text-sm font-medium text-[#283541]">Default plan view</span>
              <Segmented value={view} onChange={setView} />
            </div>
          </div>
          <button onClick={() => openStore()} disabled={loading} className="primary mt-8 w-full">
            {loading ? <><span className="spinner" /> Loading store data…</> : <>Open store <Icon name="arrow" /></>}
          </button>
          <div className="mt-7 border-t border-[#e2e6e9] pt-5">
            <p className="text-xs font-semibold uppercase tracking-[.1em] text-[#77838d]">Recent stores</p>
            <button onClick={() => openStore('Kungens Kurva')} className="mt-3 flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-[#f4f6f7]">
              <span><span className="block text-sm font-semibold text-[#2b3843]">Kungens Kurva</span><span className="block text-xs text-[#7b8790]">Sweden · MAA updated today</span></span><Icon name="arrow" size={16} />
            </button>
            <button onClick={() => openStore('Barkarby')} className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-[#f4f6f7]">
              <span><span className="block text-sm font-semibold text-[#2b3843]">Barkarby</span><span className="block text-xs text-[#7b8790]">Sweden · MAA updated yesterday</span></span><Icon name="arrow" size={16} />
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}

type Department = {
  name: string
  color: string
  path: string
  labelX: number
  labelY: number
  label: string[]
}

const marketHallDepartments: Department[] = [
  { name: 'Home decoration', color: '#F4AE73', path: 'M34 28H282V172H34Z', labelX: 158, labelY: 91, label: ['Home decoration'] },
  { name: 'Wall decoration and mirrors', color: '#F7C56F', path: 'M282 28H418V172H282Z', labelX: 350, labelY: 82, label: ['Wall decoration', 'and mirrors'] },
  { name: 'Lighting', color: '#B993B5', path: 'M418 28H566V345H438V286H418Z', labelX: 500, labelY: 172, label: ['Lighting'] },
  { name: 'Bath textiles and accessories', color: '#9EDDD3', path: 'M34 172H205V242H34Z', labelX: 119, labelY: 202, label: ['Bath textiles', 'and accessories'] },
  { name: 'Bathroom', color: '#48C3B3', path: 'M34 242H205V345H34Z', labelX: 119, labelY: 292, label: ['Bathroom'] },
  { name: 'Home organisation', color: '#E2DC90', path: 'M205 172H438V345H205Z', labelX: 321, labelY: 252, label: ['Home organisation'] },
  { name: 'Rugs', color: '#98CEE3', path: 'M34 345H220V548H34Z', labelX: 127, labelY: 445, label: ['Rugs'] },
  { name: 'Bed textiles', color: '#A8D1A4', path: 'M220 345H402V548H220Z', labelX: 311, labelY: 445, label: ['Bed textiles'] },
  { name: 'Home textiles', color: '#109C9C', path: 'M402 345H566V548H402Z', labelX: 484, labelY: 445, label: ['Home textiles'] },
  { name: 'Entrance area Market hall', color: '#82C2AA', path: 'M34 548H296V728H122V690H34Z', labelX: 172, labelY: 665, label: ['Entrance area', 'Market hall'] },
  { name: 'Outdoor living', color: '#EAD9ED', path: 'M52 565H190V616H52Z', labelX: 121, labelY: 594, label: ['Outdoor living'] },
  { name: 'Cookware', color: '#ED5B69', path: 'M296 548H426V760H296Z', labelX: 361, labelY: 656, label: ['Cookware'] },
  { name: 'Tableware', color: '#F0A9AE', path: 'M426 548H566V760H426Z', labelX: 496, labelY: 656, label: ['Tableware'] },
]

function IsometricStore({ progressByDepartment, flowMode }: { progressByDepartment: Record<string, { rangeGroups: number; plannedBays: number }>; flowMode: FlowMode }) {
  function progressLabel(department: string) {
    const progress = progressByDepartment[department] ?? { rangeGroups: 0, plannedBays: 0 }
    return <small className="mt-1 block text-[8px] font-medium">{flowMode === 'Full flow' ? `${progress.rangeGroups} of 18 groups · ` : ''}{progress.plannedBays} bays planned</small>
  }
  return (
    <PlanViewport>
      <div className="grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#fff_0,#edf1f3_70%)]">
        <div className="iso-scene">
          <div className="iso-floor">
            <div className="iso-zone left-[4%] top-[6%] h-[26%] w-[29%] flex-col bg-[#F4AE73]">Home decoration{progressLabel('Home decoration')}</div>
            <div className="iso-zone left-[35%] top-[6%] h-[26%] w-[27%] flex-col bg-[#F7C56F]">Wall decoration{progressLabel('Wall decoration and mirrors')}</div>
            <div className="iso-zone right-[4%] top-[6%] h-[43%] w-[31%] flex-col bg-[#B993B5]">Lighting{progressLabel('Lighting')}</div>
            <div className="iso-zone left-[4%] top-[35%] h-[24%] w-[26%] flex-col bg-[#48C3B3]">Bathroom{progressLabel('Bathroom')}</div>
            <div className="iso-zone left-[33%] top-[35%] h-[24%] w-[29%] flex-col bg-[#E2DC90]">Organisation{progressLabel('Home organisation')}</div>
            <div className="iso-zone bottom-[6%] left-[4%] h-[30%] w-[27%] flex-col bg-[#98CEE3]">Rugs{progressLabel('Rugs')}</div>
            <div className="iso-zone bottom-[6%] left-[34%] h-[30%] w-[28%] flex-col bg-[#A8D1A4]">Bed textiles{progressLabel('Bed textiles')}</div>
            <div className="iso-zone bottom-[6%] right-[4%] h-[30%] w-[31%] flex-col bg-[#109C9C]"><span>Home textiles</span>{progressLabel('Home textiles')}</div>
          </div>
        </div>
      </div>
      <div className="absolute bottom-6 left-6 rounded-md border border-[#d7dce0] bg-white/90 px-3 py-2 text-xs text-[#596672] shadow-sm">Conceptual 3D market hall overview</div>
    </PlanViewport>
  )
}

function PlanViewport({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const lastPoint = useRef<{ x: number; y: number } | null>(null)
  const pressOrigin = useRef<{ x: number; y: number } | null>(null)
  const lastDistance = useRef<number | null>(null)
  const moved = useRef(false)
  const dragging = useRef(false)

  function fitToScreen() {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    lastPoint.current = { x: event.clientX, y: event.clientY }
    pressOrigin.current = { x: event.clientX, y: event.clientY }
    moved.current = false
    dragging.current = false
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const activePointers = [...pointers.current.values()]
    if (activePointers.length >= 2) {
      event.currentTarget.setPointerCapture(event.pointerId)
      const distance = Math.hypot(activePointers[0].x - activePointers[1].x, activePointers[0].y - activePointers[1].y)
      if (lastDistance.current) setScale(current => Math.min(2.5, Math.max(.6, current * distance / lastDistance.current!)))
      lastDistance.current = distance
      moved.current = true
      dragging.current = true
    } else if (lastPoint.current) {
      const distanceFromPress = pressOrigin.current ? Math.hypot(event.clientX - pressOrigin.current.x, event.clientY - pressOrigin.current.y) : 0
      if (!dragging.current && distanceFromPress <= 5) return
      if (!dragging.current) {
        dragging.current = true
        moved.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      const dx = event.clientX - lastPoint.current.x
      const dy = event.clientY - lastPoint.current.y
      setPosition(current => ({ x: current.x + dx, y: current.y + dy }))
      lastPoint.current = { x: event.clientX, y: event.clientY }
    }
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
    lastPoint.current = null
    pressOrigin.current = null
    lastDistance.current = null
  }

  return (
    <div
      className="absolute inset-5 overflow-hidden rounded-md border border-[#cfd6db] bg-[#eef1f2] shadow-inner"
      style={{ touchAction: 'none' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClickCapture={event => { if (moved.current) { event.preventDefault(); event.stopPropagation(); moved.current = false } }}
      onWheel={event => { event.preventDefault(); setScale(current => Math.min(2.5, Math.max(.6, current + (event.deltaY < 0 ? .1 : -.1)))) }}
    >
      <div className="absolute inset-0 z-10 origin-center transition-transform duration-100" style={{ transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`, pointerEvents: 'auto' }}>{children}</div>
      <div className="absolute bottom-4 right-4 z-30 flex items-center rounded-md border border-[#cfd5da] bg-white shadow-md">
        <button onClick={event => { event.stopPropagation(); setScale(current => Math.max(.6, current - .15)) }} className="grid h-9 w-9 place-items-center border-r border-[#e0e3e6]" aria-label="Zoom out"><Icon name="zoomOut" size={17} /></button>
        <span className="min-w-12 text-center text-[10px] font-semibold text-[#63707a]">{Math.round(scale * 100)}%</span>
        <button onClick={event => { event.stopPropagation(); setScale(current => Math.min(2.5, current + .15)) }} className="grid h-9 w-9 place-items-center border-x border-[#e0e3e6]" aria-label="Zoom in"><Icon name="zoomIn" size={17} /></button>
        <button onClick={event => { event.stopPropagation(); fitToScreen() }} className="h-9 px-3 text-xs font-semibold text-[#0058a3]">Fit to screen</button>
      </div>
    </div>
  )
}

function MarketHallPlan({ activeDepartment, progressByDepartment, onOpenDepartment, flowMode }: { activeDepartment: string | null; progressByDepartment: Record<string, { rangeGroups: number; plannedBays: number }>; onOpenDepartment: (department: Department) => void; flowMode: FlowMode }) {
  const [hoveredDepartment, setHoveredDepartment] = useState<string | null>(null)
  return (
    <PlanViewport>
      <svg className="h-full w-full select-none p-3" viewBox="0 0 600 790" preserveAspectRatio="xMidYMid meet" aria-label="Market hall department plan">
        <defs>
          <filter id="market-shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity=".12" /></filter>
        </defs>
        <path d="M25 18H575V770H286V735H108V748H25Z" fill="#fff" stroke="#46515a" strokeWidth="5" strokeLinejoin="round" filter="url(#market-shadow)" />
        {marketHallDepartments.map(department => {
          const active = activeDepartment === department.name
          return (
            <g
              key={`shape-${department.name}`}
              role="button"
              tabIndex={0}
              aria-label={`Open ${department.name}`}
              className="cursor-pointer outline-none"
              onClick={() => onOpenDepartment(department)}
              onMouseEnter={() => setHoveredDepartment(department.name)}
              onMouseLeave={() => setHoveredDepartment(null)}
              onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onOpenDepartment(department) }}
            >
              <path d={department.path} fill={department.color} stroke={active ? '#0058a3' : hoveredDepartment === department.name ? '#77a9cc' : '#46515a'} strokeWidth={active ? 4 : hoveredDepartment === department.name ? 3 : 1.5} className="transition hover:brightness-[.97]" />
            </g>
          )
        })}
        <path d="M52 115H155V145H250V85H365V132H505V225H460V302H335V235H270V310H132V270H72V395H175V505H300V420H470V500H520V610H480V692H362V625H250V685H135" fill="none" stroke="#ffffff" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" opacity=".72" pointerEvents="none" />
        <path d="M52 115H155V145H250V85H365V132H505V225H460V302H335V235H270V310H132V270H72V395H175V505H300V420H470V500H520V610H480V692H362V625H250V685H135" fill="none" stroke="#44515a" strokeWidth="1.5" strokeDasharray="7 6" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
        {[{x:155,y:145},{x:365,y:132},{x:460,y:302},{x:72,y:395},{x:175,y:505},{x:470,y:500},{x:480,y:692},{x:250,y:685}].map(point => <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r="3" fill="#33414b" pointerEvents="none" />)}
        <g transform="translate(43 716)"><path d="M0 0h65" stroke="#46515a" strokeWidth="3" /><path d="M0 0q32 -48 65 0" fill="none" stroke="#8d979e" /><text x="32" y="18" textAnchor="middle" fontSize="8" fontWeight="700" fill="#69757e">ENTRANCE</text></g>
        {marketHallDepartments.map(department => {
          const active = activeDepartment === department.name
          const progress = progressByDepartment[department.name] ?? { rangeGroups: 0, plannedBays: 0 }
          const progressLines = flowMode === 'Full flow'
            ? [`${progress.rangeGroups} of 18 range groups`, `${progress.plannedBays} bays planned`]
            : [`${progress.plannedBays} bays planned`]
          const allLines = [...department.label, ...progressLines]
          const labelWidth = Math.max(58, Math.min(122, Math.max(...allLines.map(line => line.length)) * 4.8 + 14))
          const labelHeight = allLines.length * 12 + 7
          const labelTop = department.labelY - 11
          return (
            <g key={`label-${department.name}`} pointerEvents="none">
              <rect
                x={department.labelX - labelWidth / 2}
                y={labelTop}
                width={labelWidth}
                height={labelHeight}
                rx="5"
                fill="rgb(var(--colour-neutral-1, 255, 255, 255))"
                opacity=".92"
              />
              <text x={department.labelX} y={department.labelY} textAnchor="middle" fontSize="10" fontWeight="700" fill="#202b33">
                {department.label.map((line, index) => <tspan key={line} x={department.labelX} dy={index === 0 ? 0 : 13}>{line}</tspan>)}
                {flowMode === 'Full flow' && <tspan x={department.labelX} dy="13" fontSize="7.5" fontWeight="600">{progress.rangeGroups} of 18 range groups</tspan>}
                <tspan x={department.labelX} dy={flowMode === 'Full flow' ? '11' : '13'} fontSize="7.5" fontWeight="600">{progress.plannedBays} bays planned</tspan>
              </text>
              {active && <circle cx={department.labelX + labelWidth / 2 - 7} cy={labelTop + 7} r="6" fill="#0058a3" />}
              {active && <path d={`M${department.labelX + labelWidth / 2 - 9.5},${labelTop + 7} l1.7,1.7 l3.5,-3.5`} fill="none" stroke="#fff" strokeWidth="1.4" />}
            </g>
          )
        })}
      </svg>
    </PlanViewport>
  )
}

type DepartmentShelfRun = {
  start: number
  count: number
  x: number
  y: number
  orientation?: 'horizontal' | 'vertical'
}

const homeTextilesShelfRuns: DepartmentShelfRun[] = [
  { start: 1, count: 6, x: 60, y: 78 },
  { start: 7, count: 6, x: 270, y: 78 },
  { start: 13, count: 5, x: 505, y: 95 },
  { start: 18, count: 8, x: 674, y: 78, orientation: 'vertical' },
  { start: 26, count: 5, x: 90, y: 205 },
  { start: 31, count: 4, x: 285, y: 205 },
  { start: 35, count: 5, x: 525, y: 260 },
  { start: 40, count: 6, x: 58, y: 340 },
  { start: 46, count: 5, x: 270, y: 390 },
  { start: 51, count: 5, x: 520, y: 430 },
  { start: 56, count: 6, x: 70, y: 570 },
  { start: 62, count: 5, x: 290, y: 570 },
  { start: 67, count: 5, x: 520, y: 590 },
  { start: 72, count: 10, x: 65, y: 648 },
]

const homeTextilesRangeGroups = [
  { name: 'Block-out curtains', color: '#D9E8F5' },
  { name: 'Colour meter fabric', color: '#F1DDEB' },
  { name: 'Curtain rods', color: '#E4E0F3' },
  { name: 'Curtain track rail system', color: '#ECEBCF' },
  { name: 'Curtain wires', color: '#DDECD9' },
  { name: 'Cushion covers', color: '#F3DDEA' },
  { name: 'Cushion pads', color: '#F2DDD5' },
  { name: 'Dark blinds', color: '#D8E8ED' },
  { name: 'Filled cushions', color: '#E1E5F2' },
  { name: 'Grey & black throws', color: '#DCE7E8' },
  { name: 'Multicoloured throws', color: '#E6EBD5' },
  { name: 'Privacy curtains', color: '#E5DFF0' },
  { name: 'Round shaped chairpads', color: '#E8DEE9' },
  { name: 'Sheer blinds', color: '#D8EBEB' },
  { name: 'Size', color: '#DFEEF1' },
  { name: 'Square shaped chairpads', color: '#F0DEDB' },
  { name: 'Store media', color: '#EAE3D8' },
  { name: 'White & beige throws', color: '#E8EDDC' },
]

type RangeAssignment = {
  bays: string[]
  rangeGroup: string
  color: string
}

type PlannedBayDetail = {
  rangeGroup: string
  planner: string
  plannedAt: string
}

function shortPlannerName(name: string) {
  const parts = name.split(' ')
  return `${parts[0]} ${parts[1]?.charAt(0) ?? ''}.`
}

function mergeAdjacentAssignments(assignments: RangeAssignment[]) {
  const sorted = [...assignments].sort((a, b) => Number(a.bays[0].slice(1)) - Number(b.bays[0].slice(1)))
  return sorted.reduce<RangeAssignment[]>((merged, assignment) => {
    const bays = [...assignment.bays].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
    const previous = merged[merged.length - 1]
    const previousLast = previous ? Number(previous.bays[previous.bays.length - 1].slice(1)) : -1
    const currentFirst = Number(bays[0].slice(1))
    const previousRun = homeTextilesShelfRuns.find(run => previousLast >= run.start && previousLast < run.start + run.count)
    const currentRun = homeTextilesShelfRuns.find(run => currentFirst >= run.start && currentFirst < run.start + run.count)
    if (previous && previous.rangeGroup === assignment.rangeGroup && previousRun === currentRun && currentFirst === previousLast + 1) {
      previous.bays = [...previous.bays, ...bays]
    } else {
      merged.push({ ...assignment, bays })
    }
    return merged
  }, [])
}

function HomeTextilesPlan({ selectedBays, assignments, plannedBays, onSelectBay, onSelectRangeGroup, onClearSelection, showRangeGroups, showPlanningMetadata }: { selectedBays: string[]; assignments: RangeAssignment[]; plannedBays: Record<string, PlannedBayDetail>; onSelectBay: (id: string) => void; onSelectRangeGroup: (bays: string[]) => void; onClearSelection: () => void; showRangeGroups: boolean; showPlanningMetadata: boolean }) {
  const [hoveredAssignment, setHoveredAssignment] = useState<string | null>(null)
  const [hoveredPlannedBay, setHoveredPlannedBay] = useState<{ id: string; x: number; y: number } | null>(null)
  const [hoveredBay, setHoveredBay] = useState<string | null>(null)
  const [blockedBayTooltip, setBlockedBayTooltip] = useState<{ id: string; x: number; y: number } | null>(null)
  const blockedTooltipTimer = useRef<number | null>(null)
  const selectedRun = homeTextilesShelfRuns.find(run => selectedBays[0] && Number(selectedBays[0].slice(1)) >= run.start && Number(selectedBays[0].slice(1)) < run.start + run.count)
  const selectedNumbers = selectedBays.map(id => Number(id.slice(1))).sort((a, b) => a - b)

  function bayCanBeClicked(id: string) {
    if (!selectedBays.length) return true
    const number = Number(id.slice(1))
    if (selectedBays.includes(id)) return number === selectedNumbers[0] || number === selectedNumbers[selectedNumbers.length - 1]
    if (!selectedRun || number < selectedRun.start || number >= selectedRun.start + selectedRun.count) return false
    return number === selectedNumbers[0] - 1 || number === selectedNumbers[selectedNumbers.length - 1] + 1
  }

  function showBlockedBayTooltip(id: string, x: number, y: number) {
    if (blockedTooltipTimer.current) window.clearTimeout(blockedTooltipTimer.current)
    setBlockedBayTooltip({ id, x, y })
    blockedTooltipTimer.current = window.setTimeout(() => setBlockedBayTooltip(null), 3000)
  }

  useEffect(() => {
    if (!selectedBays.length) setBlockedBayTooltip(null)
    return () => {
      if (blockedTooltipTimer.current) window.clearTimeout(blockedTooltipTimer.current)
    }
  }, [selectedBays.length])
  function assignmentGeometry(assignment: RangeAssignment) {
    const numbers = assignment.bays.map(id => Number(id.slice(1))).sort((a, b) => a - b)
    const run = homeTextilesShelfRuns.find(item => numbers[0] >= item.start && numbers[0] < item.start + item.count)
    if (!run) return
    const firstIndex = numbers[0] - run.start
    const count = numbers.length
    const vertical = run.orientation === 'vertical'
    const x = vertical ? run.x - 8 : run.x + firstIndex * 34
    const y = vertical ? run.y + firstIndex * 34 : run.y - 15
    const width = vertical ? 32 : count * 34
    const height = vertical ? count * 34 : 46
    return { x, y, width, height, vertical }
  }

  function assignmentZone(assignment: RangeAssignment) {
    const geometry = assignmentGeometry(assignment)
    if (!geometry) return null
    const key = assignment.bays.join('-')
    return <rect key={key} x={geometry.x} y={geometry.y} width={geometry.width} height={geometry.height} rx="4" fill={assignment.color} stroke={hoveredAssignment === key ? '#77a9cc' : assignment.color} strokeWidth={hoveredAssignment === key ? 3 : 2} opacity=".95" className="cursor-pointer" onMouseEnter={() => setHoveredAssignment(key)} onMouseLeave={() => setHoveredAssignment(null)} onClick={event => { event.stopPropagation(); onSelectRangeGroup([...assignment.bays].sort()) }} />
  }

  function assignmentLabel(assignment: RangeAssignment) {
    const geometry = assignmentGeometry(assignment)
    if (!geometry) return null
    const key = assignment.bays.join('-')
    const centerX = geometry.x + geometry.width / 2
    const centerY = geometry.vertical ? geometry.y + geometry.height / 2 : geometry.y + 9
    const labelWidth = Math.max(42, assignment.rangeGroup.length * 4.2)
    return (
      <g
        key={`label-${key}`}
        role="button"
        tabIndex={0}
        aria-label={`Select all bays in ${assignment.rangeGroup}`}
        className="cursor-pointer"
        transform={geometry.vertical ? `rotate(90 ${centerX} ${centerY})` : undefined}
        onMouseEnter={() => setHoveredAssignment(key)}
        onMouseLeave={() => setHoveredAssignment(null)}
        onClick={event => { event.stopPropagation(); onSelectRangeGroup([...assignment.bays].sort()) }}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onSelectRangeGroup([...assignment.bays].sort()) }}
      >
        <rect x={centerX - labelWidth / 2} y={centerY - 7} width={labelWidth} height="12" fill="transparent" />
        <text x={centerX} y={centerY + 2} textAnchor="middle" fontSize="7" fontWeight="700" fill="#35424b">{assignment.rangeGroup}</text>
      </g>
    )
  }

  function shelfRun(start: number, count: number, x: number, y: number, orientation: 'horizontal' | 'vertical' = 'horizontal') {
    const bayLength = 34
    const bayDepth = 16
    return (
      <g>
        {Array.from({ length: count }, (_, index) => {
          const bayId = `B${String(start + index).padStart(2, '0')}`
          const segmentX = orientation === 'horizontal' ? x + index * bayLength : x
          const segmentY = orientation === 'vertical' ? y + index * bayLength : y
          const width = orientation === 'horizontal' ? bayLength : bayDepth
          const height = orientation === 'vertical' ? bayLength : bayDepth
          const selected = selectedBays.includes(bayId)
          const planned = Boolean(plannedBays[bayId])
          const actionable = bayCanBeClicked(bayId)
          const distant = selectedBays.length > 0 && !selected && !actionable
          const showHover = hoveredBay === bayId && actionable
          return (
            <g
              key={bayId}
              onClick={event => { event.stopPropagation(); if (actionable) onSelectBay(bayId); else if (distant) showBlockedBayTooltip(bayId, segmentX + width / 2, segmentY + height / 2) }}
              onMouseEnter={() => { setHoveredBay(bayId); if (planned && showPlanningMetadata) setHoveredPlannedBay({ id: bayId, x: segmentX + width / 2, y: segmentY }) }}
              onMouseLeave={() => { setHoveredBay(current => current === bayId ? null : current); setHoveredPlannedBay(current => current?.id === bayId ? null : current) }}
              className={actionable ? 'cursor-pointer' : 'cursor-default'}
              role="button"
              tabIndex={0}
              aria-label={`Select ${bayId}`}
            >
              {showHover && <rect x={segmentX - 2} y={segmentY - 2} width={width + 4} height={height + 4} rx="2" fill="none" stroke="#77a9cc" strokeWidth="2" />}
              <rect x={segmentX} y={segmentY} width={width} height={height} fill={selected ? '#0058a3' : '#fff'} stroke={selected ? '#003f75' : '#4f5b64'} strokeWidth={selected ? 2 : 1} />
              <text
                x={segmentX + width / 2}
                y={segmentY + height / 2 + 2}
                textAnchor="middle"
                fontSize="6"
                fontWeight="700"
                fill={selected ? '#ffffff' : '#4d5963'}
                transform={orientation === 'vertical' ? `rotate(90 ${segmentX + width / 2} ${segmentY + height / 2})` : undefined}
              >
                {bayId}
              </text>
              {planned && !selected && <circle cx={segmentX + width - 5} cy={segmentY + 5} r="5" fill="#3F815B" stroke="#fff" strokeWidth="1" />}
              {planned && !selected && <path d={`M${segmentX + width - 8},${segmentY + 5} l2,2 l4,-4`} fill="none" stroke="#fff" strokeWidth="1.5" />}
            </g>
          )
        })}
      </g>
    )
  }

  return (
    <PlanViewport>
      <svg onClick={onClearSelection} className="h-full w-full select-none p-3" viewBox="0 0 735 700" preserveAspectRatio="xMidYMid meet" aria-label="Home textiles department plan">
        <defs>
          <filter id="department-shadow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity=".1" /></filter>
          <pattern id="department-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#e8ecee" strokeWidth=".5" /></pattern>
          <pattern id="table-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#c5ccd1" strokeWidth="2" /></pattern>
        </defs>
        <path d="M38 25H705V565H674V674H38Z" fill="#fafbfb" stroke="#46515a" strokeWidth="5" strokeLinejoin="round" filter="url(#department-shadow)" />
        <path d="M45 32H698V559H667V667H45Z" fill="url(#department-grid)" />

        <path d="M470 155V632" fill="none" stroke="#fff" strokeWidth="36" />
        <path d="M470 155V632" fill="none" stroke="#59656e" strokeWidth="1.5" strokeDasharray="9 8" />
        <path d="M180 270H470M180 485H470" fill="none" stroke="#fff" strokeWidth="30" />
        <path d="M180 270H470M180 485H470" fill="none" stroke="#737e86" strokeWidth="1.2" strokeDasharray="8 8" />
        <circle cx="470" cy="270" r="10" fill="#fff" stroke="#64717a" /><path d="M465 270h10m-4-4 4 4-4 4" fill="none" stroke="#64717a" strokeWidth="1.5" />
        <circle cx="470" cy="485" r="10" fill="#fff" stroke="#64717a" /><path d="M465 485h10m-4-4 4 4-4 4" fill="none" stroke="#64717a" strokeWidth="1.5" />

        <g fill="url(#table-hatch)" stroke="#7d878e" strokeWidth="1.5">
          <rect x="102" y="132" width="92" height="56" rx="3" />
          <rect x="278" y="132" width="104" height="56" rx="3" />
          <rect x="115" y="382" width="98" height="62" rx="3" />
          <rect x="292" y="330" width="104" height="66" rx="3" />
          <rect x="538" y="335" width="86" height="58" rx="3" />
          <rect x="110" y="525" width="104" height="54" rx="3" />
          <rect x="302" y="522" width="94" height="58" rx="3" />
          <rect x="535" y="515" width="92" height="58" rx="3" />
        </g>
        <g fill="#fff" stroke="#5e6972" strokeWidth="1.5">
          <rect x="210" y="216" width="136" height="34" />
          <line x1="244" y1="216" x2="244" y2="250" /><line x1="278" y1="216" x2="278" y2="250" /><line x1="312" y1="216" x2="312" y2="250" />
          <rect x="214" y="424" width="136" height="34" />
          <line x1="248" y1="424" x2="248" y2="458" /><line x1="282" y1="424" x2="282" y2="458" /><line x1="316" y1="424" x2="316" y2="458" />
        </g>

        {showRangeGroups && assignments.map(assignmentZone)}
        {homeTextilesShelfRuns.map(run => shelfRun(run.start, run.count, run.x, run.y, run.orientation))}
        {showRangeGroups && assignments.map(assignmentLabel)}
        {blockedBayTooltip && (() => {
          const tooltipWidth = 224
          const tooltipX = blockedBayTooltip.x > 480 ? blockedBayTooltip.x - tooltipWidth - 12 : blockedBayTooltip.x + 12
          const tooltipY = Math.max(12, Math.min(620, blockedBayTooltip.y - 20))
          return (
            <foreignObject x={tooltipX} y={tooltipY} width={tooltipWidth} height="76">
              <div onClick={event => event.stopPropagation()} className="rounded-md border border-[#cfd8df] bg-white p-3 text-[9px] leading-[13px] text-[#4f5c66] shadow-lg">
                <p>Only bays next to each other can be selected. Clear the selection to start somewhere else.</p>
                <button onClick={() => { onClearSelection(); setBlockedBayTooltip(null) }} className="mt-1.5 font-semibold text-[#0058a3] hover:underline">Clear selection</button>
              </div>
            </foreignObject>
          )
        })()}
        {hoveredPlannedBay && (() => {
          const detail = plannedBays[hoveredPlannedBay.id]
          const tooltipWidth = 158
          const tooltipX = hoveredPlannedBay.x > 550 ? hoveredPlannedBay.x - tooltipWidth : hoveredPlannedBay.x - tooltipWidth / 2
          const tooltipY = hoveredPlannedBay.y < 45 ? hoveredPlannedBay.y + 26 : hoveredPlannedBay.y - 34
          return (
            <g transform={`translate(${tooltipX} ${tooltipY})`} pointerEvents="none">
              <rect width={tooltipWidth} height="24" rx="4" fill="#26333c" opacity=".96" />
              <text x={tooltipWidth / 2} y="15.5" textAnchor="middle" fontSize="8" fontWeight="600" fill="#fff">Planned by {shortPlannerName(detail.planner)} · {detail.plannedAt}</text>
            </g>
          )
        })()}

      </svg>
    </PlanViewport>
  )
}

function HomeTextiles3D({ selectedBays, assignments, plannedBays }: { selectedBays: string[]; assignments: RangeAssignment[]; plannedBays: Record<string, PlannedBayDetail> }) {
  function bayColor(id: string) {
    if (selectedBays.includes(id)) return '#0058a3'
    return assignments.find(assignment => assignment.bays.includes(id))?.color ?? '#ffffff'
  }

  return (
    <>
      <PlanViewport>
        <svg className="h-full w-full select-none" viewBox="0 0 820 600" preserveAspectRatio="xMidYMid meet" aria-label="Home textiles isometric department plan">
          <defs><filter id="iso-department-shadow"><feDropShadow dx="5" dy="8" stdDeviation="6" floodOpacity=".14" /></filter></defs>
          <polygon points="90,65 720,185 620,555 28,385" fill="#f7f9f9" stroke="#68737b" strokeWidth="4" filter="url(#iso-department-shadow)" />
          <path d="M160 115L665 218M105 280L610 410" stroke="#d4dade" strokeWidth="22" opacity=".8" />
          {homeTextilesShelfRuns.map((run, runIndex) => {
            const column = runIndex % 3
            const row = Math.floor(runIndex / 3)
            const baseX = 100 + column * 220 - row * 12
            const baseY = 112 + row * 88 + column * 28
            return (
              <g key={run.start}>
                {Array.from({ length: run.count }, (_, index) => {
                  const id = `B${String(run.start + index).padStart(2, '0')}`
                  const x = baseX + index * 18
                  const y = baseY + index * 3
                  const selected = selectedBays.includes(id)
                  const planned = Boolean(plannedBays[id])
                  return (
                    <g key={id}>
                      <polygon points={`${x},${y} ${x + 18},${y + 6} ${x + 18},${y + 29} ${x},${y + 23}`} fill={bayColor(id)} stroke={selected ? '#003f75' : '#53606a'} strokeWidth={selected ? 2 : 1} />
                      <text x={x + 9} y={y + 18} textAnchor="middle" fontSize="5.5" fontWeight="700" fill={selected ? '#fff' : '#48545d'}>{id}</text>
                      {planned && !selected && <circle cx={x + 15} cy={y + 8} r="4" fill="#3f815b" stroke="#fff" />}
                      {planned && !selected && <path d={`M${x + 13},${y + 8} l1.5,1.5 l3,-3`} fill="none" stroke="#fff" strokeWidth="1" />}
                    </g>
                  )
                })}
              </g>
            )
          })}
        </svg>
      </PlanViewport>
      <div className="absolute left-8 top-8 z-40 rounded-md border border-[#d7dde1] bg-white/95 px-3 py-2 text-xs font-medium text-[#596671] shadow-sm">Switch to 2D to select bays</div>
    </>
  )
}

function Overview({ initialView, store, initialDepartmentOpen, rangeAssignments, setRangeAssignments, plannedBayDetails, onPlan, onExit, success, setSuccess, flowMode, onFlowModeChange }: {
  initialView: ViewMode
  store: string
  initialDepartmentOpen: boolean
  rangeAssignments: RangeAssignment[]
  setRangeAssignments: React.Dispatch<React.SetStateAction<RangeAssignment[]>>
  plannedBayDetails: Record<string, PlannedBayDetail>
  onPlan: (ids: string[], range: string) => void
  onExit: () => void
  success: boolean
  setSuccess: (value: boolean) => void
  flowMode: FlowMode
  onFlowModeChange: (value: FlowMode) => void
}) {
  const [view, setView] = useState<ViewMode>(initialView)
  const [departmentView, setDepartmentView] = useState<ViewMode>('2D')
  const [openedDepartment, setOpenedDepartment] = useState<Department | null>(
    initialDepartmentOpen ? marketHallDepartments.find(department => department.name === 'Home textiles') ?? null : null
  )
  const [selectedDepartmentBays, setSelectedDepartmentBays] = useState<string[]>([])
  const [selectedRangeGroup, setSelectedRangeGroup] = useState('')
  const [rangeToast, setRangeToast] = useState('')
  const rangeToastTimer = useRef<number | null>(null)
  const homeTextilesOpen = openedDepartment?.name === 'Home textiles'
  const fullFlow = flowMode === 'Full flow'
  const rangeGroupsForOpenDepartment = homeTextilesOpen ? homeTextilesRangeGroups : []
  const appliedRangeGroupCount = new Set(rangeAssignments.map(assignment => assignment.rangeGroup)).size
  const departmentProgress = {
    'Home textiles': {
      rangeGroups: appliedRangeGroupCount,
      plannedBays: Object.keys(plannedBayDetails).length,
    },
  }
  const sortedSelectedBays = [...selectedDepartmentBays].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  const wholeSelectedAssignment = rangeAssignments.find(assignment =>
    assignment.bays.length === sortedSelectedBays.length && assignment.bays.every(id => sortedSelectedBays.includes(id))
  )
  const singleBayAssignment = sortedSelectedBays.length === 1
    ? rangeAssignments.find(assignment => assignment.bays.includes(sortedSelectedBays[0]))
    : undefined
  const baySpan = sortedSelectedBays.length > 1 ? `${sortedSelectedBays[0]}–${sortedSelectedBays[sortedSelectedBays.length - 1]}` : sortedSelectedBays[0]
  const selectionTitle = wholeSelectedAssignment
    ? `${wholeSelectedAssignment.rangeGroup} · ${baySpan} · ${sortedSelectedBays.length} bays · ${sortedSelectedBays.length.toFixed(1)} m`
    : sortedSelectedBays.length === 1
      ? `Bay ${sortedSelectedBays[0]} · 1 bay`
      : sortedSelectedBays.length > 1
        ? `Bays ${baySpan} · ${sortedSelectedBays.length} bays`
        : ''
  const selectedPlannedBay = sortedSelectedBays.length === 1 ? plannedBayDetails[sortedSelectedBays[0]] : undefined
  const selectionIncludesPlannedBays = sortedSelectedBays.some(id => Boolean(plannedBayDetails[id]))
  const assignedGroupsForSelection = sortedSelectedBays.map(id => rangeAssignments.find(assignment => assignment.bays.includes(id))?.rangeGroup)
  const appliedRangeGroup = assignedGroupsForSelection.length > 0
    && assignedGroupsForSelection.every(group => group && group === assignedGroupsForSelection[0])
    ? assignedGroupsForSelection[0]
    : undefined
  const effectiveRangeGroup = appliedRangeGroup

  useEffect(() => {
    setSelectedRangeGroup(effectiveRangeGroup ?? '')
  }, [selectedDepartmentBays.join(','), effectiveRangeGroup])

  useEffect(() => {
    function clearSelection(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSelectedDepartmentBays([])
      }
    }
    window.addEventListener('keydown', clearSelection)
    return () => window.removeEventListener('keydown', clearSelection)
  }, [])

  useEffect(() => () => {
    if (rangeToastTimer.current) window.clearTimeout(rangeToastTimer.current)
  }, [])

  function assignRangeGroup(rangeGroupName: string) {
    if (!selectedDepartmentBays.length) return
    const rangeGroup = rangeGroupsForOpenDepartment.find(group => group.name === rangeGroupName)
    if (!rangeGroup) return
    setRangeAssignments(current => {
      const withoutSelectedBays = current
        .flatMap(assignment => {
          const remaining = assignment.bays.filter(id => !selectedDepartmentBays.includes(id)).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
          const chunks: string[][] = []
          remaining.forEach(id => {
            const currentChunk = chunks[chunks.length - 1]
            if (!currentChunk || Number(id.slice(1)) !== Number(currentChunk[currentChunk.length - 1].slice(1)) + 1) chunks.push([id])
            else currentChunk.push(id)
          })
          return chunks.map(bays => ({ ...assignment, bays }))
        })
      return mergeAdjacentAssignments([...withoutSelectedBays, { bays: sortedSelectedBays, rangeGroup: rangeGroup.name, color: rangeGroup.color }])
    })
    if (rangeToastTimer.current) window.clearTimeout(rangeToastTimer.current)
    setRangeToast(`${rangeGroup.name} applied to ${baySpan}`)
    rangeToastTimer.current = window.setTimeout(() => setRangeToast(''), 3000)
  }

  function selectDepartmentBay(id: string) {
    const clickedNumber = Number(id.slice(1))
    const clickedRun = homeTextilesShelfRuns.find(run => clickedNumber >= run.start && clickedNumber < run.start + run.count)
    if (!clickedRun) return

    setSelectedDepartmentBays(current => {
      if (!current.length) return [id]
      const currentNumber = Number(current[0].slice(1))
      const currentRun = homeTextilesShelfRuns.find(run => currentNumber >= run.start && currentNumber < run.start + run.count)
      if (currentRun !== clickedRun) return current

      const indices = current.map(bay => Number(bay.slice(1)) - clickedRun.start).sort((a, b) => a - b)
      const clickedIndex = clickedNumber - clickedRun.start
      const existingIndex = current.indexOf(id)
      if (existingIndex >= 0) {
        if (current.length === 1) return []
        if (clickedIndex === indices[0] || clickedIndex === indices[indices.length - 1]) return current.filter(bay => bay !== id)
        return current
      }

      if (clickedIndex === indices[0] - 1 || clickedIndex === indices[indices.length - 1] + 1) {
        return [...current, id].sort()
      }
      return current
    })
  }

  function backToStore() {
    setOpenedDepartment(null)
    setSelectedDepartmentBays([])
  }

  return (
    <div className="flex h-screen min-h-[760px] flex-col bg-[#f5f6f7]">
      <Header store={storeLabel(store)} onHome={onExit} flowMode={flowMode} onFlowModeChange={onFlowModeChange} />
      {success && (
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-[#b9dac7] bg-[#e8f4ed] px-7 text-sm text-[#285c3d]">
          <span className="flex items-center gap-2 font-medium"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#3f815b] text-white"><Icon name="check" size={13} /></span> {homeTextilesOpen ? 'Plan saved' : 'Plan saved. The store overview is updated.'}</span>
          <button onClick={() => setSuccess(false)} aria-label="Dismiss message"><Icon name="close" size={16} /></button>
        </div>
      )}
      {rangeToast && <div className="range-group-toast" role="status" aria-live="polite">{rangeToast}</div>}
      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col p-6">
          <div className="mb-5 flex items-end justify-between">
            <div>
              {homeTextilesOpen ? (
                <>
                  <button onClick={backToStore} className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#0058a3] hover:underline"><Icon name="back" size={14} /> Back to store</button>
                  <h1 className="text-[27px] font-semibold tracking-[-.02em] text-[#18232d]">Home textiles</h1>
                  <p className="mt-1 text-sm text-[#697581]">Department plan · Market hall</p>
                </>
              ) : (
                <>
                  <div className="mb-1.5 flex items-center gap-2 text-xs text-[#6f7a84]"><span>Sweden</span><span>/</span><span>{store}</span></div>
                  <h1 className="text-[27px] font-semibold tracking-[-.02em] text-[#18232d]">Market hall overview</h1>
                  <p className="mt-1 text-sm text-[#697581]">Select a department on the plan to open it.</p>
                </>
              )}
            </div>
            <div className="flex items-center gap-3">
              {!homeTextilesOpen && fullFlow && <button disabled className="secondary coming-later-action">Present · coming later</button>}
              {homeTextilesOpen ? fullFlow && <Segmented value={departmentView} onChange={setDepartmentView} /> : <Segmented value={view} onChange={setView} />}
            </div>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-[#d8dde1] bg-white shadow-[0_2px_12px_rgba(40,54,66,.05)]">
            {homeTextilesOpen
              ? !fullFlow || departmentView === '2D'
                ? <HomeTextilesPlan selectedBays={selectedDepartmentBays} assignments={rangeAssignments} plannedBays={plannedBayDetails} onSelectBay={selectDepartmentBay} onSelectRangeGroup={bays => setSelectedDepartmentBays(bays)} onClearSelection={() => setSelectedDepartmentBays([])} showRangeGroups={fullFlow} showPlanningMetadata={fullFlow} />
                : <HomeTextiles3D selectedBays={selectedDepartmentBays} assignments={rangeAssignments} plannedBays={plannedBayDetails} />
              : view === '2D'
                ? <MarketHallPlan activeDepartment={openedDepartment?.name ?? null} progressByDepartment={departmentProgress} onOpenDepartment={department => { setOpenedDepartment(department); setSelectedDepartmentBays([]); setSuccess(false) }} flowMode={flowMode} />
                : <IsometricStore progressByDepartment={departmentProgress} flowMode={flowMode} />}
          </div>
        </main>

        <aside className="w-[330px] shrink-0 border-l border-[#dce1e5] bg-white">
          {openedDepartment ? (
            <div className="flex h-full flex-col">
              <div className="border-b border-[#e4e7e9] p-6">
                <div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.1em] text-[#71808c]">Department open</p><h2 className="mt-1 text-xl font-semibold leading-6 text-[#1b2732]">{openedDepartment.name}</h2></div><button onClick={backToStore} className="text-[#697581] hover:text-[#18232d]" aria-label="Close department"><Icon name="close" /></button></div>
              </div>
              <div className="flex-1 overflow-auto p-6">
                {(!homeTextilesOpen || fullFlow) && <div className="rounded-md bg-[#f3f6f8] p-4">
                  {homeTextilesOpen ? (
                    <>
                      <p className="text-sm font-semibold text-[#34424e]">Department layout</p>
                      {appliedRangeGroupCount === 0 ? (
                        <p className="mt-1.5 text-sm leading-5 text-[#6f7b85]">No range groups applied yet</p>
                      ) : (
                        <>
                          <div className="mt-2 flex items-center justify-between text-sm"><span className="text-[#5f6c76]">{appliedRangeGroupCount} of {homeTextilesRangeGroups.length} range groups applied</span><span className="text-xs font-semibold text-[#34424e]">{Math.round(appliedRangeGroupCount / homeTextilesRangeGroups.length * 100)}%</span></div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#dfe4e7]"><div className="h-full rounded-full bg-[#0058a3] transition-all" style={{ width: `${appliedRangeGroupCount / homeTextilesRangeGroups.length * 100}%` }} /></div>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-[#34424e]">Layout unavailable</p>
                      <p className="mt-1.5 text-sm leading-5 text-[#6f7b85]">Detailed layout not available in this prototype yet.</p>
                    </>
                  )}
                </div>}
                {homeTextilesOpen && (
                  <div className="mt-6 border-t border-[#e1e5e8] pt-5">
                    <div className="flex items-start justify-between gap-3"><p className="text-sm font-semibold leading-5 text-[#34424e]">{selectedDepartmentBays.length ? selectionTitle : 'Bay selection'}</p>{selectedDepartmentBays.length > 0 && <button onClick={() => setSelectedDepartmentBays([])} className="shrink-0 text-xs font-semibold text-[#0058a3] hover:underline">Clear selection</button>}</div>
                    {selectedDepartmentBays.length ? (
                      <>
                        {singleBayAssignment && singleBayAssignment.bays.length > 1 && (
                          <button onClick={() => setSelectedDepartmentBays([...singleBayAssignment.bays].sort())} className="mt-3 text-left text-xs font-semibold text-[#0058a3] hover:underline">Select all bays in {singleBayAssignment.rangeGroup}</button>
                        )}
                        <div className="mt-4 space-y-1.5">
                          {sortedSelectedBays.map((id, index) => {
                            const removable = index === 0 || index === sortedSelectedBays.length - 1
                            return (
                              <div key={id} className="flex items-center justify-between rounded-md border border-[#dce1e5] bg-white px-3 py-2">
                                <div><p className="text-xs font-semibold text-[#34424e]">{id}</p><p className="mt-0.5 text-[10px] text-[#7b8790]">1000 × 600 mm</p>{fullFlow && plannedBayDetails[id] && <p className="mt-1 text-[10px] font-medium text-[#397553]">Planned by {shortPlannerName(plannedBayDetails[id].planner)} · {plannedBayDetails[id].plannedAt}</p>}</div>
                                {removable && <button onClick={() => setSelectedDepartmentBays(current => current.filter(bay => bay !== id))} className="text-[#6f7b85] hover:text-[#18232d]" aria-label={`Remove ${id} from selection`}><Icon name="close" size={14} /></button>}
                              </div>
                            )
                          })}
                        </div>
                        {fullFlow && selectedPlannedBay && (
                          <div className="mt-4 rounded-md border border-[#dce1e5] bg-[#fafbfb] p-3.5">
                            <div className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#3f815b] text-white"><Icon name="check" size={12} /></span><p className="text-sm font-semibold text-[#34424e]">{sortedSelectedBays[0]} · Planned</p></div>
                            <dl className="mt-4 grid grid-cols-[88px_1fr] gap-y-2 text-xs">
                              <dt className="text-[#7b8790]">Range group</dt><dd className="font-semibold text-[#34424e]">{selectedPlannedBay.rangeGroup}</dd>
                              <dt className="text-[#7b8790]">Planned by</dt><dd className="text-[#34424e]">{selectedPlannedBay.planner}</dd>
                              <dt className="text-[#7b8790]">Planned</dt><dd className="text-[#34424e]">{selectedPlannedBay.plannedAt}</dd>
                            </dl>
                            <p className="mt-4 border-t border-[#e2e6e8] pt-3 text-xs leading-4 text-[#63707a]">Planned by {shortPlannerName(selectedPlannedBay.planner)} Your changes will update her plan.</p>
                          </div>
                        )}
                        <div className="mt-5">
                          <label htmlFor="range-group-select" className="mb-2 block text-sm font-medium text-[#283541]">Range group</label>
                          <div className="relative">
                            <select id="range-group-select" value={selectedRangeGroup} onChange={event => { setSelectedRangeGroup(event.target.value); assignRangeGroup(event.target.value) }} className="field !py-2.5 text-sm">
                              <option value="" disabled>Choose a range group</option>
                              {rangeGroupsForOpenDepartment.map(group => <option key={group.name}>{group.name}</option>)}
                            </select>
                            <span className="pointer-events-none absolute right-3 top-3"><Icon name="chevron" size={16} /></span>
                          </div>
                        </div>
                        {fullFlow && (
                          <div className="mt-4 grid gap-3">
                            <label className="block">
                              <span className="mb-2 block text-sm font-medium text-[#283541]">Secondary range group <span className="coming-later-label">Coming later</span></span>
                              <select disabled className="field !py-2.5 text-sm"><option>Choose a secondary range group</option></select>
                            </label>
                            <label className="block">
                              <span className="mb-2 block text-sm font-medium text-[#283541]">Tertiary range group <span className="coming-later-label">Coming later</span></span>
                              <select disabled className="field !py-2.5 text-sm"><option>Choose a tertiary range group</option></select>
                            </label>
                          </div>
                        )}
                        <div className="mt-5">
                          <button disabled={!effectiveRangeGroup} onClick={() => effectiveRangeGroup && onPlan(sortedSelectedBays, effectiveRangeGroup)} className="primary w-full">{selectionIncludesPlannedBays ? 'Replan selected bays' : 'Plan selected bays'} <Icon name="arrow" size={16} /></button>
                        </div>
                        {!effectiveRangeGroup && <p className="range-group-hint">Choose a range group first. It decides which products can be placed.</p>}
                      </>
                    ) : <p className="mt-2 text-xs leading-5 text-[#75808a]">Select a bay to begin. Only bays next to the current selection can be added.</p>}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-8 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-[#edf3f7] text-[#557083]"><Icon name="layers" size={25} /></span>
              <h2 className="mt-4 text-base font-semibold text-[#24313c]">Select a department</h2>
              <p className="mt-2 text-sm leading-5 text-[#75808a]">Choose a coloured area on the market hall plan to open it.</p>
              <div className="mt-6 grid w-full grid-cols-1 gap-y-2 text-left">
                {marketHallDepartments.map(department => <div key={department.name} className="flex items-center gap-2 text-[10px] leading-3 text-[#65717c]"><span className="h-3 w-3 shrink-0 rounded-[2px] border border-black/15" style={{ background: department.color }} />{department.name}</div>)}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}

function Shelf({ index, populated, highlighted, onProduct, allowArticleDetails }: { index: number; populated: boolean; highlighted?: boolean; onProduct: (product: typeof products[number]) => void; allowArticleDetails: boolean }) {
  const shelfProducts = index === 1 ? products.slice(0, 4) : index === 2 ? products.slice(4, 8) : index === 3 ? products.slice(2, 6) : products.slice(0, 3)
  return (
    <div className={`relative flex h-[92px] items-end gap-1.5 border-x-[5px] border-[#68727a] px-3 transition ${highlighted ? 'bg-[#fff4d6] ring-4 ring-[#e2a900]/30' : 'bg-[#fafafa]'}`}>
      <span className="absolute left-1 top-1 text-[9px] font-semibold text-[#9aa2a8]">{index}</span>
      {populated ? shelfProducts.map((product, i) => (
        <button onClick={event => { event.stopPropagation(); if (allowArticleDetails) onProduct(product) }} key={`${product.name}-${i}`} className={`${product.width} ${product.color} flex h-[55px] min-w-0 flex-col justify-end rounded-t-sm border border-black/10 p-1.5 text-left shadow-sm transition ${allowArticleDetails ? 'hover:-translate-y-0.5 hover:ring-2 hover:ring-[#0058a3]' : 'cursor-default'}`}>
          <span className="truncate text-[9px] font-bold tracking-wide text-[#26323a]">{product.name}</span>
          <span className="truncate text-[7px] text-[#58636b]">{product.article}</span>
        </button>
      )) : (
        <div className="mb-4 flex w-full items-center justify-center text-xs text-[#a0a8ae]"><span className="border border-dashed border-[#c7ccd0] px-4 py-2">Empty shelf</span></div>
      )}
      <div className="absolute -bottom-[7px] left-[-5px] right-[-5px] h-[7px] rounded-sm bg-[#68727a]" />
    </div>
  )
}

function RackingDrawing({ shelves }: { shelves: number }) {
  return <div className="flex h-16 w-16 flex-col justify-between border-x-2 border-[#75808a] py-1">{Array.from({ length: shelves }).map((_, i) => <span key={i} className="h-1.5 bg-[#75808a]" />)}</div>
}

function formatBaySpan(ids: string[]) {
  const sorted = [...ids].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)))
  if (!sorted.length) return ''
  if (sorted.length === 1) return sorted[0]
  const consecutive = sorted.every((id, index) => index === 0 || Number(id.slice(1)) === Number(sorted[index - 1].slice(1)) + 1)
  return consecutive ? `${sorted[0]}–${sorted[sorted.length - 1]}` : sorted.join(', ')
}

function Editor({ selectedBays, range, store, onBack, onPlanned, flowMode, onFlowModeChange }: { selectedBays: Bay[]; range: string; store: string; onBack: () => void; onPlanned: () => void; flowMode: FlowMode; onFlowModeChange: (value: FlowMode) => void }) {
  const [tab, setTab] = useState<'racking' | 'auto'>('racking')
  const [populated, setPopulated] = useState(false)
  const [busy, setBusy] = useState(false)
  const [highlight, setHighlight] = useState<number | undefined>()
  const [view, setView] = useState('Front')
  const [selectedRackingBays, setSelectedRackingBays] = useState<string[]>(() => selectedBays.map(bay => bay.id))
  const [rackingByBay, setRackingByBay] = useState<Record<string, number>>({})
  const [selectedProduct, setSelectedProduct] = useState<typeof products[number] | null>(null)
  const [draftSaved, setDraftSaved] = useState(false)
  const [rackingMessage, setRackingMessage] = useState('')
  const gondolaName = selectedBays.length === 8 && selectedBays.every(bay => bay.gondola && bay.gondola === selectedBays[0].gondola) ? selectedBays[0].gondola : undefined
  const selectionName = gondolaName ? `Gondola ${gondolaName} · ${selectedBays.length} bays` : `${selectedBays.length} bays selected`
  const totalWidth = selectedBays.reduce((sum, bay) => sum + bay.width, 0)
  const departmentName = selectedBays[0]?.department ?? 'Home textiles'
  const selectedBaySpan = formatBaySpan(selectedBays.map(bay => bay.id))
  const planogramRows = [{ label: '', bays: selectedBays }]
  const rackingOptions = [
    ['Standard 5 shelf', '1000 × 600 × 2400 mm', 5],
    ['High capacity', '1000 × 600 × 2400 mm', 4],
    ['Flexible display', '1000 × 500 × 2200 mm', 6],
  ] as const
  const rackingComplete = selectedBays.length > 0 && selectedBays.every(bay => rackingByBay[bay.id] !== undefined)
  const fullFlow = flowMode === 'Full flow'
  const canCopyRacking = selectedRackingBays.length === 1 && rackingByBay[selectedRackingBays[0]] !== undefined

  function selectRackingBay(id: string, additive: boolean) {
    if (tab !== 'racking') return
    setSelectedRackingBays(current => additive
      ? current.includes(id) ? current.filter(item => item !== id) : [...current, id]
      : [id])
  }

  function applyRacking(optionIndex: number) {
    if (!selectedRackingBays.length) return
    setRackingByBay(current => {
      const next = { ...current }
      selectedRackingBays.forEach(id => { next[id] = optionIndex })
      return next
    })
    setRackingMessage(`Racking applied to ${formatBaySpan(selectedRackingBays)}. Next: place products`)
  }

  function autoPopulate() {
    setBusy(true)
    window.setTimeout(() => {
      setBusy(false)
      setPopulated(true)
    }, 650)
  }

  return (
    <div className="flex h-screen min-h-[760px] flex-col bg-[#f5f6f7]">
      <Header store={storeLabel(store)} onHome={onBack} flowMode={flowMode} onFlowModeChange={onFlowModeChange} />
      <div className="flex h-[74px] shrink-0 items-center justify-between border-b border-[#dce1e5] bg-white px-6">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="grid h-9 w-9 place-items-center rounded-md border border-[#d7dce0] text-[#34424e] hover:bg-[#f3f5f6]"><Icon name="back" /></button>
          <div><div className="flex items-center gap-2 text-xs text-[#73808b]"><span>{departmentName}</span><span>/</span><span>{range}</span></div><h1 className="mt-1 text-lg font-semibold text-[#18232d]">{departmentName} · {range} · {selectedBaySpan} · {selectedBays.length} bay{selectedBays.length > 1 ? 's' : ''}</h1></div>
        </div>
        <div className="flex items-center gap-2.5">
          {fullFlow && draftSaved && <span className="mr-1 flex items-center gap-1.5 text-xs font-medium text-[#397553]"><Icon name="check" size={14} /> Draft saved</span>}
          {fullFlow && <button onClick={() => setDraftSaved(true)} className="secondary"><Icon name="save" size={16} /> Save draft</button>}
          <button onClick={onPlanned} className="primary">Save and finish <Icon name="check" size={16} /></button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#dce1e5] bg-white px-5">
            <div className="segmented-control flex items-center rounded-md border border-[#d4d9dd] p-0.5">
              {['Front', 'Left side', 'Right side', '3D'].map(item => <button key={item} onClick={() => setView(item)} className={`segmented-control__option ${view === item ? 'segmented-control__option--selected' : ''} rounded px-3 py-1.5 text-xs font-medium ${view === item ? 'bg-[#e7f0f7] text-[#0058a3]' : 'text-[#5c6873] hover:bg-[#f3f4f5]'}`}>{item}</button>)}
            </div>
            <div className="flex items-center gap-1">
              <button className="tool-button" title="Zoom out"><Icon name="zoomOut" size={17} /></button><span className="px-2 text-xs font-medium text-[#5d6872]">100%</span><button className="tool-button" title="Zoom in"><Icon name="zoomIn" size={17} /></button>
              <span className="mx-2 h-5 w-px bg-[#dfe2e4]" />
              <button className="tool-button" title="Undo"><Icon name="undo" size={17} /></button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1 overflow-auto bg-[#e9edef] p-8">
            <div className="absolute left-6 top-5 flex items-center gap-2 text-xs text-[#6d7882]"><Icon name={view === '3D' ? 'cube' : 'layers'} size={15} /> {view} elevation · {selectedBays.length} bays</div>
            <div className={`mx-auto mt-6 w-fit min-w-[640px] rounded-lg border border-[#d5dade] bg-white px-10 pb-10 pt-8 shadow-[0_8px_24px_rgba(47,59,69,.09)] ${view === '3D' ? 'origin-center -skew-y-1' : ''}`}>
              <div className="mb-5 flex items-end justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#87919a]">{departmentName}</p><p className="mt-1 text-sm font-semibold text-[#34414b]">{range} · {selectedBaySpan}</p></div><span className="text-[10px] text-[#87919a]">2400 mm ↑</span></div>
              <div className="space-y-7">
                {planogramRows.map((row, rowIndex) => (
                  <div key={row.label || 'selection'}>
                    {row.label && <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#6f7b85]"><span>{row.label}</span><span className="h-px flex-1 bg-[#d8dde0]" /></div>}
                    <div className="flex items-start gap-1">
                      {row.bays.map((bay, bayIndex) => (
                        <div
                          key={bay.id}
                          onClick={event => selectRackingBay(bay.id, event.ctrlKey || event.metaKey)}
                          className={`w-[170px] shrink-0 rounded-md p-1.5 transition ${tab === 'racking' ? 'cursor-pointer' : ''} ${selectedRackingBays.includes(bay.id) && tab === 'racking' ? 'bg-[#e4f0f8] ring-2 ring-[#0058a3]' : ''}`}
                        >
                          {rackingByBay[bay.id] === undefined ? (
                            <div className="grid h-[460px] place-items-center rounded border-2 border-dashed border-[#b7c0c6] bg-[#f8f9f9] text-center text-xs font-medium text-[#89939a]">No racking yet</div>
                          ) : (
                            <div className="border-t-[7px] border-[#68727a]">
                              {Array.from({ length: rackingOptions[rackingByBay[bay.id]][2] }, (_, index) => index + 1).map(i => <Shelf key={i} index={i} populated={populated} highlighted={highlight === i && rowIndex === 0 && bayIndex === 0} onProduct={setSelectedProduct} allowArticleDetails={fullFlow} />)}
                            </div>
                          )}
                          <div className="mt-4 text-center"><p className="text-xs font-bold text-[#33414c]">Bay {bay.id}</p><p className="text-[9px] text-[#84909a]">{bay.size}</p>{rackingByBay[bay.id] !== undefined && <p className="mt-1 text-[9px] font-semibold text-[#397553]">{rackingOptions[rackingByBay[bay.id]][0]}</p>}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-[#88929a]"><span className="h-px w-12 bg-[#aeb5ba]" /> Total width {totalWidth.toLocaleString()} mm <span className="h-px w-12 bg-[#aeb5ba]" /></div>
            </div>
            {fullFlow && selectedProduct && (
              <div className="absolute right-5 top-14 w-64 rounded-lg border border-[#cfd6db] bg-white p-4 shadow-xl">
                <div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-wider text-[#7b8790]">Article details</p><h3 className="mt-1 text-base font-semibold text-[#25323c]">{selectedProduct.name}</h3></div><button onClick={() => setSelectedProduct(null)}><Icon name="close" size={16} /></button></div>
                <dl className="mt-4 grid grid-cols-[80px_1fr] gap-y-2 text-xs"><dt className="text-[#7b8790]">Article no.</dt><dd className="font-semibold">{selectedProduct.article}</dd><dt className="text-[#7b8790]">Size</dt><dd>{selectedProduct.size}</dd><dt className="text-[#7b8790]">Sales MAA</dt><dd className="font-semibold text-[#397553]">{selectedProduct.sales}</dd></dl>
              </div>
            )}
          </div>
        </main>

        <aside className="flex w-[370px] shrink-0 flex-col border-l border-[#dce1e5] bg-white">
          <div className="grid h-14 shrink-0 grid-cols-2 border-b border-[#dde2e5]">
            <button onClick={() => setTab('racking')} className={`flex items-center justify-center gap-2 border-b-2 text-sm font-semibold ${tab === 'racking' ? 'border-[#0058a3] text-[#0058a3]' : 'border-transparent text-[#6d7882]'}`}><span className="grid h-5 w-5 place-items-center rounded-full bg-[#edf1f3] text-[10px]">1</span> Racking {rackingComplete && <span className="grid h-4 w-4 place-items-center rounded-full bg-[#3f815b] text-white"><Icon name="check" size={10} /></span>}</button>
            <button onClick={() => setTab('auto')} className={`flex items-center justify-center gap-2 border-b-2 text-sm font-semibold ${tab === 'auto' ? 'border-[#0058a3] text-[#0058a3]' : 'border-transparent text-[#6d7882]'}`}><span className="grid h-5 w-5 place-items-center rounded-full bg-[#edf1f3] text-[10px]">2</span> Product placement {populated && <span className="grid h-4 w-4 place-items-center rounded-full bg-[#3f815b] text-white"><Icon name="check" size={10} /></span>}</button>
          </div>
          <div className="flex-1 overflow-auto p-5">
            {tab === 'racking' ? (
              <>
                <h2 className="text-base font-semibold text-[#202d38]">Recommended racking</h2>
                <p className="mt-1.5 text-sm leading-5 text-[#6d7882]">Choose a racking for the selected bays. Click a bay to change only that one.</p>
                <div className="mt-4 rounded-md bg-[#f3f6f8] px-3 py-2 text-xs font-medium text-[#586570]">{selectedRackingBays.length ? `${selectedRackingBays.length} bay${selectedRackingBays.length > 1 ? 's' : ''} selected` : 'No bays selected'}</div>
                {rackingMessage && <div className="mt-3 rounded-md bg-[#e8f3ec] p-3 text-xs leading-4 text-[#356449]"><p>{rackingMessage}</p><button onClick={() => setTab('auto')} className="mt-1.5 font-semibold text-[#0058a3] hover:underline">Go to product placement</button></div>}
                <div className="mt-5 space-y-3">
                  {rackingOptions.map(([name, size, shelves], index) => {
                    const appliedToSelection = selectedRackingBays.length > 0 && selectedRackingBays.every(id => rackingByBay[id] === index)
                    return (
                    <div key={name} className={`rounded-lg border p-3.5 ${appliedToSelection ? 'border-[#5791bd] bg-[#f2f7fb]' : 'border-[#dce1e5]'}`}>
                      <div className="flex gap-4"><div className="grid h-20 w-20 shrink-0 place-items-center rounded bg-[#f1f3f4]"><RackingDrawing shelves={shelves} /></div><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><p className="text-sm font-semibold text-[#26333e]">{name}</p>{index === 0 && <span className="h-fit rounded bg-[#deeee5] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#397553]">Best fit</span>}</div><p className="mt-1 text-xs text-[#74808a]">{size}</p><button disabled={!selectedRackingBays.length} onClick={() => applyRacking(index)} className="mt-3 text-xs font-semibold text-[#0058a3] hover:underline disabled:cursor-not-allowed disabled:text-[#9aa4ab]">{appliedToSelection ? 'Applied ✓' : 'Apply'}</button></div></div>
                    </div>
                  )})}
                </div>
                {fullFlow && <button disabled className="secondary mt-4 w-full cursor-not-allowed !border-[#d9dde0] !bg-[#f2f3f4] !text-[#89939a]">Build your own racking – coming later</button>}
                {fullFlow && canCopyRacking && <button disabled className="secondary mt-2 w-full cursor-not-allowed !border-[#d9dde0] !bg-[#f2f3f4] !text-[#89939a]">Copy racking to other bays – coming later</button>}
              </>
            ) : (
              <>
                {!rackingComplete ? (
                  <div className="rounded-lg border border-[#d8e1e6] bg-[#f5f8fa] p-5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#62727d] shadow-sm"><Icon name="layers" size={18} /></span>
                    <h2 className="mt-4 text-base font-semibold text-[#202d38]">Add racking first</h2>
                    <p className="mt-1.5 text-sm leading-5 text-[#6d7882]">Add racking first, so products have shelves to go on.</p>
                    <button onClick={() => setTab('racking')} className="secondary mt-5 w-full"><Icon name="back" size={16} /> Go to racking</button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-base font-semibold text-[#202d38]">Place products</h2>
                    <p className="mt-1.5 text-sm leading-5 text-[#6d7882]">Build a first proposal using sales and range data.</p>
                    <div className="mt-5 rounded-md border border-[#dce1e5] p-3.5"><p className="text-[10px] font-bold uppercase tracking-[.1em] text-[#7b8791]">Range group</p><p className="mt-1 text-sm font-semibold text-[#2a3742]">{range}</p><p className="mt-0.5 text-xs text-[#7b8791]">38 active articles</p></div>
                    <fieldset className="mt-6">
                      <legend className="text-sm font-semibold text-[#33414c]">Planning rules</legend>
                      <div className="mt-3 space-y-3">
                        {['Respect shelf weight limits', 'Keep products of the same series together', 'Priority for best sellers'].map((rule, i) => (
                          <label key={rule} className="flex cursor-pointer items-start gap-3 text-sm text-[#4e5a65]"><input type="checkbox" defaultChecked className="mt-0.5 h-4 w-4 accent-[#0058a3]" /><span>{rule}{i === 2 && <span className="block text-xs text-[#8a949c]">Based on the last 12 weeks</span>}</span></label>
                        ))}
                      </div>
                    </fieldset>
                    <button onClick={autoPopulate} disabled={busy} className="primary mt-6 w-full">{busy ? <><span className="spinner" /> Optimising placement…</> : <><Icon name="grid" size={16} /> {populated ? 'Place products again' : 'Place products automatically'}</>}</button>
                    {fullFlow && <button disabled className="secondary mt-2 w-full cursor-not-allowed !border-[#d9dde0] !bg-[#f2f3f4] !text-[#89939a]">Place products yourself – coming later</button>}
                    {populated && (
                      <div className="mt-6 border-t border-[#e1e5e8] pt-5">
                        <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-[#303e49]">Warnings</h3><span className="rounded-full bg-[#fff0c7] px-2 py-0.5 text-[10px] font-bold text-[#745a0a]">2 issues</span></div>
                        <div className="mt-3 space-y-2">
                          <button onClick={() => setHighlight(5)} className="warning-item"><Icon name="warning" size={16} /><span><b>2 articles did not fit</b>{fullFlow && <small>Change the shelf depth to 80 cm to fit them all.</small>}</span></button>
                          <button onClick={() => setHighlight(3)} className="warning-item"><Icon name="warning" size={16} /><span><b>Shelf 3 is over the weight limit</b>{fullFlow && <small>Click to highlight shelf</small>}</span></button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('select')
  const [flowMode, setFlowMode] = useState<FlowMode>('Full flow')
  const [view, setView] = useState<ViewMode>('2D')
  const [store, setStore] = useState('Kungens Kurva')
  const [bays, setBays] = useState(initialBays)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [range, setRange] = useState('Storage & organisation')
  const [success, setSuccess] = useState(false)
  const [returnToHomeTextiles, setReturnToHomeTextiles] = useState(false)
  const [rangeAssignments, setRangeAssignments] = useState<RangeAssignment[]>([])
  const [plannedBayDetails, setPlannedBayDetails] = useState<Record<string, PlannedBayDetail>>({})
  const editorBays = selectedIds.map(id => bays.find(bay => bay.id === id) ?? {
    id,
    label: id.slice(1),
    department: 'Home textiles',
    hfb: 'Market hall',
    width: 1000,
    depth: 600,
    size: '1000 × 600 mm',
    status: 'not-planned' as BayStatus,
  })

  if (screen === 'select') return <StoreSelection flowMode={flowMode} onFlowModeChange={setFlowMode} onOpen={(mode, selectedStore) => { setView(mode); setStore(selectedStore); setReturnToHomeTextiles(false); setRangeAssignments([]); setPlannedBayDetails({}); setScreen('overview') }} />
  if (screen === 'editor') return <Editor selectedBays={editorBays} range={range} store={store} flowMode={flowMode} onFlowModeChange={setFlowMode} onBack={() => { setReturnToHomeTextiles(true); setScreen('overview') }} onPlanned={() => {
    setBays(current => current.map(bay => selectedIds.includes(bay.id) ? { ...bay, status: 'planned' } : bay))
    setPlannedBayDetails(current => {
      const next = { ...current }
      selectedIds.forEach(id => {
        next[id] = { rangeGroup: range, planner: 'Anna Lindberg', plannedAt: '14 May' }
      })
      return next
    })
    setSuccess(true)
    setReturnToHomeTextiles(true)
    setScreen('overview')
  }} />
  return <Overview initialView={view} store={store} initialDepartmentOpen={returnToHomeTextiles} rangeAssignments={rangeAssignments} setRangeAssignments={setRangeAssignments} plannedBayDetails={plannedBayDetails} onPlan={(ids, selectedRange) => { setSelectedIds(ids); setRange(selectedRange); setReturnToHomeTextiles(true); setScreen('editor') }} onExit={() => { setReturnToHomeTextiles(false); setScreen('select') }} success={success} setSuccess={setSuccess} flowMode={flowMode} onFlowModeChange={setFlowMode} />
}
