'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { useMatchStore } from '@/lib/match-store'
import { FORMAT_LABELS, FORMAT_COLORS, type MatchFormat, type Match } from '@/lib/mock-data'

// ─── Constants ────────────────────────────────────────────────────────────────

const COURSES = [
  'Golf Club Milano · Brughiera',
  'Le Rovedine Golf Club',
  'Barlassina Country Club',
  'Molinetto Country Club',
  'Golf Club Carimate',
  'Golf dei Laghi · Molinetto',
  'Monza Golf Club',
]

const FORMATS: MatchFormat[] = [
  'stableford', 'medal_play', 'matchplay', 'skins', 'scramble', 'best_ball',
]

const CURRENT_USER = {
  id: 'current-user',
  name: 'Riccardo G.',
  initials: 'RG',
  color: '#1A8C68',
  hcp: 8.4,
  rating: 4.8,
  matches: 22,
}

function tomorrow() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

function dateLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000)
  if (diff === 0) return 'Oggi'
  if (diff === 1) return 'Domani'
  return d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
    .replace(/^\w/, (c) => c.toUpperCase())
}

function dateFilterOf(dateStr: string): Match['dateFilter'] {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000)
  if (diff <= 0) return 'oggi'
  if (diff <= 7) return 'questa-settimana'
  return 'prossima-settimana'
}

// ─── Form types ───────────────────────────────────────────────────────────────

type FormValues = {
  course: string
  date: string
  time: string
  format: MatchFormat
  holes: 9 | 18
  slots: 2 | 3 | 4
  hcpMin: number
  hcpMax: number
  cost: string
  greenFeeIncluded: boolean
  isCompetitive: boolean
  isOpenToCommunity: boolean
}

// ─── Small UI primitives ──────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="block text-[12px] font-semibold uppercase tracking-[0.3px] mb-2"
      style={{ color: 'var(--muted)' }}
    >
      {children}
    </span>
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="text-[12px] mt-1" style={{ color: 'var(--red)' }}>
      {message}
    </p>
  )
}

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    width: '100%',
    background: 'var(--bg2)',
    border: `1px solid ${hasError ? 'var(--red)' : 'var(--border)'}`,
    borderRadius: 12,
    padding: '12px 16px',
    fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    color: 'var(--text)',
    outline: 'none',
    appearance: 'none',
  }
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="flex-shrink-0 relative transition-colors"
      style={{
        width: 44,
        height: 24,
        borderRadius: 12,
        border: 'none',
        background: value ? 'var(--green)' : 'var(--border)',
        cursor: 'pointer',
        transition: 'background 0.2s',
      }}
    >
      <span
        className="absolute top-[3px] rounded-full bg-white transition-all"
        style={{
          width: 18,
          height: 18,
          left: value ? 23 : 3,
          boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
          transition: 'left 0.2s',
        }}
      />
    </button>
  )
}

function ToggleRow({
  label,
  sub,
  value,
  onChange,
  noBorderTop,
}: {
  label: string
  sub: string
  value: boolean
  onChange: (v: boolean) => void
  noBorderTop?: boolean
}) {
  return (
    <div
      className="flex items-center justify-between py-[14px]"
      style={{ borderTop: noBorderTop ? 'none' : '1px solid var(--border)' }}
    >
      <div>
        <div className="text-[14px] font-medium" style={{ color: 'var(--text)' }}>
          {label}
        </div>
        <div className="text-[12px]" style={{ color: 'var(--muted)' }}>
          {sub}
        </div>
      </div>
      <Toggle value={value} onChange={onChange} />
    </div>
  )
}

// ─── Format chip ──────────────────────────────────────────────────────────────

function FormatChip({
  fmt,
  selected,
  onSelect,
}: {
  fmt: MatchFormat
  selected: boolean
  onSelect: () => void
}) {
  const color = FORMAT_COLORS[fmt]
  return (
    <button
      type="button"
      onClick={onSelect}
      className="px-[14px] py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer"
      style={{
        border: selected ? 'none' : '1px solid var(--border)',
        background: selected ? color.text : 'var(--bg)',
        color: selected ? 'white' : 'var(--text)',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {FORMAT_LABELS[fmt]}
    </button>
  )
}

// ─── Hole selector ────────────────────────────────────────────────────────────

function HoleSelector({
  value,
  onChange,
}: {
  value: 9 | 18
  onChange: (v: 9 | 18) => void
}) {
  return (
    <div
      className="flex p-[3px] rounded-xl"
      style={{ background: 'var(--bg2)', border: '1px solid var(--border)' }}
    >
      {([18, 9] as const).map((h) => (
        <button
          key={h}
          type="button"
          onClick={() => onChange(h)}
          className="flex-1 py-[10px] rounded-[9px] text-[13px] font-medium transition-all"
          style={{
            background: value === h ? 'white' : 'transparent',
            color: value === h ? 'var(--green-dark)' : 'var(--muted)',
            fontWeight: value === h ? 600 : 500,
            boxShadow: value === h ? 'var(--shadow)' : 'none',
            border: 'none',
            cursor: 'pointer',
            fontFamily: "'DM Sans', sans-serif",
          }}
        >
          {h} buche
        </button>
      ))}
    </div>
  )
}

// ─── Slots stepper ────────────────────────────────────────────────────────────

function SlotsStepper({
  value,
  onChange,
}: {
  value: 2 | 3 | 4
  onChange: (v: 2 | 3 | 4) => void
}) {
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => value > 2 && onChange((value - 1) as 2 | 3 | 4)}
        className="w-10 h-10 rounded-full flex items-center justify-center text-[20px] transition-colors"
        style={{
          border: '1px solid var(--border)',
          background: value > 2 ? 'var(--bg)' : 'var(--bg3)',
          color: value > 2 ? 'var(--text)' : 'var(--muted)',
          cursor: value > 2 ? 'pointer' : 'default',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        −
      </button>
      <span
        className="text-[20px] font-bold w-8 text-center"
        style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => value < 4 && onChange((value + 1) as 2 | 3 | 4)}
        className="w-10 h-10 rounded-full flex items-center justify-center text-[20px] transition-colors"
        style={{
          border: '1px solid var(--border)',
          background: value < 4 ? 'var(--bg)' : 'var(--bg3)',
          color: value < 4 ? 'var(--text)' : 'var(--muted)',
          cursor: value < 4 ? 'pointer' : 'default',
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        +
      </button>
      <span className="text-[13px]" style={{ color: 'var(--muted)' }}>
        giocatori totali (incluso te)
      </span>
    </div>
  )
}

// ─── Preview card ─────────────────────────────────────────────────────────────

function PreviewCard({ values }: { values: FormValues }) {
  const fmtColor = FORMAT_COLORS[values.format]
  const emptySlots = values.slots - 1 // organizer occupies one

  return (
    <div
      className="rounded-2xl p-4"
      style={{ background: 'var(--bg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow)' }}
    >
      {/* Top row */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 min-w-0 pr-2">
          <div className="text-[15px] font-semibold" style={{ color: 'var(--text)' }}>
            {values.course || 'Seleziona un campo…'}
          </div>
          <div className="text-[12px] flex items-center gap-[6px] mt-[3px]" style={{ color: 'var(--muted)' }}>
            <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="13" height="13">
              <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            {values.date ? dateLabel(values.date) : 'Data'} · {values.time || '--:--'} · {values.holes} buche
          </div>
        </div>
        <span
          className="text-[11px] font-semibold rounded-full px-[10px] py-1 whitespace-nowrap"
          style={{ background: fmtColor.bg, color: fmtColor.text }}
        >
          {FORMAT_LABELS[values.format]}
        </span>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-[6px] mb-[10px]">
        <span
          className="text-[11px] font-semibold rounded-full px-[10px] py-1"
          style={{ background: 'var(--bg2)', color: 'var(--muted)', border: '1px solid var(--border)' }}
        >
          HCP {values.hcpMin}–{values.hcpMax}
        </span>
        <span
          className="text-[11px] font-semibold rounded-full px-[10px] py-1"
          style={{ background: 'var(--bg2)', color: 'var(--muted)', border: '1px solid var(--border)' }}
        >
          1/{values.slots} giocatori
        </span>
        {values.isCompetitive && (
          <span
            className="text-[10px] font-semibold rounded-full px-[9px] py-[3px]"
            style={{ background: 'var(--purple-light)', color: 'var(--purple)' }}
          >
            Competitivo
          </span>
        )}
      </div>

      {/* Slots */}
      <div className="flex gap-[6px] mb-3">
        {/* Organizer slot */}
        <div className="flex flex-col items-center gap-[3px]" style={{ width: 44 }}>
          <div
            className="rounded-full flex items-center justify-center"
            style={{ width: 40, height: 40, border: '2px solid var(--green)', background: 'var(--green-light)' }}
          >
            <div
              className="rounded-full flex items-center justify-center text-[12px] font-semibold text-white"
              style={{ width: 36, height: 36, background: CURRENT_USER.color }}
            >
              {CURRENT_USER.initials}
            </div>
          </div>
          <span className="text-[10px] font-medium text-center" style={{ color: 'var(--green-dark)', maxWidth: 44 }}>
            {CURRENT_USER.name}
          </span>
        </div>
        {/* Empty slots */}
        {Array.from({ length: Math.max(0, emptySlots) }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-[3px]" style={{ width: 44 }}>
            <div
              className="rounded-full flex items-center justify-center text-[16px]"
              style={{ width: 40, height: 40, border: '2px dashed var(--border)', color: 'var(--muted)' }}
            >
              +
            </div>
            <span className="text-[10px] text-center" style={{ color: 'var(--muted)' }}>
              Aperto
            </span>
          </div>
        ))}
      </div>

      {/* Price row */}
      {values.cost && (
        <div
          className="flex items-center justify-between pt-[10px]"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div>
            <span className="text-[14px] font-semibold" style={{ color: 'var(--green-dark)' }}>
              €{values.cost}
            </span>
            <span className="text-[11px] ml-1" style={{ color: 'var(--muted)' }}>
              / giocatore
            </span>
          </div>
          {values.greenFeeIncluded && (
            <span
              className="text-[10px] font-semibold rounded-full px-[9px] py-[3px]"
              style={{ background: 'var(--green-light)', color: 'var(--green-dark)' }}
            >
              Green fee incluso
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function Toast({ visible }: { visible: boolean }) {
  return (
    <div
      className="fixed left-5 right-5 flex items-center gap-2 rounded-xl px-4 py-[13px] text-[13px] font-medium text-white z-[200]"
      style={{
        bottom: 96,
        background: 'var(--green-dark)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.3s, transform 0.3s',
        pointerEvents: 'none',
        boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
      }}
    >
      <svg fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" width="16" height="16" style={{ flexShrink: 0 }}>
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
      Partita pubblicata con successo! 🎉
    </div>
  )
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ children }: { children: React.ReactNode }) {
  return <div className="mb-5">{children}</div>
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CreaPage() {
  const router = useRouter()
  const addMatch = useMatchStore((s) => s.addMatch)
  const [toastVisible, setToastVisible] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      course: '',
      date: tomorrow(),
      time: '08:00',
      format: 'stableford',
      holes: 18,
      slots: 4,
      hcpMin: 0,
      hcpMax: 36,
      cost: '',
      greenFeeIncluded: false,
      isCompetitive: false,
      isOpenToCommunity: true,
    },
  })

  const values = watch()

  const onSubmit = useCallback(
    (data: FormValues) => {
      const newMatch: Match = {
        id: `user-${Date.now()}`,
        course: data.course,
        dateLabel: dateLabel(data.date),
        time: data.time,
        format: data.format,
        holes: data.holes,
        hcpRange:
          data.hcpMin === 0 && data.hcpMax === 36
            ? 'Tutti gli HCP'
            : `HCP ${data.hcpMin}–${data.hcpMax}`,
        totalSlots: data.slots,
        players: [CURRENT_USER],
        cost: parseFloat(data.cost),
        priceNote: data.greenFeeIncluded ? 'Green fee incluso' : null,
        isLive: false,
        isCompetitive: data.isCompetitive,
        dateFilter: dateFilterOf(data.date),
        extraTag: undefined,
      }
      addMatch(newMatch)
      setToastVisible(true)
      setTimeout(() => {
        setToastVisible(false)
        router.push('/')
      }, 1600)
    },
    [addMatch, router]
  )

  return (
    <>
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* Header */}
        <div
          className="px-5 pt-4 pb-3 sticky top-0 z-10"
          style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}
        >
          <h1
            className="text-[24px] font-bold tracking-tight"
            style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
          >
            Crea partita
          </h1>
          <p className="text-[13px] mt-[2px]" style={{ color: 'var(--muted)' }}>
            Prenota e gioca con la community
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-5 py-4" style={{ paddingBottom: 120 }}>

            {/* ── Organizzatore ── */}
            <Section>
              <Label>Organizzatore</Label>
              <div
                className="flex items-center gap-3 rounded-xl px-3 py-3"
                style={{ background: 'var(--green-light)', border: '1px solid var(--green)' }}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-semibold text-white flex-shrink-0"
                  style={{ background: CURRENT_USER.color }}
                >
                  {CURRENT_USER.initials}
                </div>
                <div className="flex-1">
                  <div className="text-[14px] font-semibold" style={{ color: 'var(--green-dark)' }}>
                    {CURRENT_USER.name}
                  </div>
                  <div className="text-[12px]" style={{ color: 'var(--green)' }}>
                    HCP {CURRENT_USER.hcp} · ⭐ {CURRENT_USER.rating}
                  </div>
                </div>
                <span
                  className="text-[10px] font-semibold rounded-full px-[9px] py-[3px]"
                  style={{ background: 'var(--green)', color: 'white' }}
                >
                  Organizzatore
                </span>
              </div>
            </Section>

            {/* ── Campo ── */}
            <Section>
              <Label>Campo da golf</Label>
              <select
                style={inputStyle(!!errors.course)}
                {...register('course', { required: 'Seleziona un campo' })}
              >
                <option value="">Seleziona un campo…</option>
                {COURSES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <FieldError message={errors.course?.message} />
            </Section>

            {/* ── Data e Tee Time ── */}
            <Section>
              <Label>Data e Tee Time</Label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input
                    type="date"
                    style={inputStyle(!!errors.date)}
                    {...register('date', {
                      required: 'Inserisci una data',
                      validate: (v) => {
                        const d = new Date(v + 'T00:00:00')
                        const today = new Date(); today.setHours(0,0,0,0)
                        return d > today || 'La data deve essere futura'
                      },
                    })}
                  />
                  <FieldError message={errors.date?.message} />
                </div>
                <div>
                  <input
                    type="time"
                    min="06:00"
                    max="16:00"
                    step={600}
                    style={inputStyle(!!errors.time)}
                    {...register('time', { required: 'Inserisci un orario' })}
                  />
                  <FieldError message={errors.time?.message} />
                </div>
              </div>
            </Section>

            {/* ── Formato ── */}
            <Section>
              <Label>Formato di gioco</Label>
              <Controller
                name="format"
                control={control}
                render={({ field }) => (
                  <div className="flex flex-wrap gap-2">
                    {FORMATS.map((fmt) => (
                      <FormatChip
                        key={fmt}
                        fmt={fmt}
                        selected={field.value === fmt}
                        onSelect={() => field.onChange(fmt)}
                      />
                    ))}
                  </div>
                )}
              />
            </Section>

            {/* ── Buche ── */}
            <Section>
              <Label>Numero buche</Label>
              <Controller
                name="holes"
                control={control}
                render={({ field }) => (
                  <HoleSelector
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Section>

            {/* ── Posti ── */}
            <Section>
              <Label>Posti totali</Label>
              <Controller
                name="slots"
                control={control}
                rules={{
                  validate: (v) => v >= 2 || 'Minimo 2 posti',
                }}
                render={({ field }) => (
                  <SlotsStepper value={field.value} onChange={field.onChange} />
                )}
              />
              <FieldError message={errors.slots?.message} />
            </Section>

            {/* ── Handicap range ── */}
            <Section>
              <Label>Range handicap ammesso</Label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <input
                    type="number"
                    min={0}
                    max={54}
                    placeholder="0"
                    style={inputStyle(!!errors.hcpMin)}
                    {...register('hcpMin', {
                      valueAsNumber: true,
                      min: { value: 0, message: 'Min 0' },
                      max: { value: 54, message: 'Max 54' },
                    })}
                  />
                  <span className="text-[11px] mt-1 block" style={{ color: 'var(--muted)' }}>HCP min</span>
                </div>
                <div>
                  <input
                    type="number"
                    min={0}
                    max={54}
                    placeholder="36"
                    style={inputStyle(!!errors.hcpMax)}
                    {...register('hcpMax', {
                      valueAsNumber: true,
                      min: { value: 0, message: 'Min 0' },
                      max: { value: 54, message: 'Max 54' },
                    })}
                  />
                  <span className="text-[11px] mt-1 block" style={{ color: 'var(--muted)' }}>HCP max</span>
                </div>
              </div>
            </Section>

            {/* ── Costo ── */}
            <Section>
              <Label>Costo per giocatore</Label>
              <div className="relative">
                <span
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-semibold pointer-events-none"
                  style={{ color: 'var(--text)' }}
                >
                  €
                </span>
                <input
                  type="number"
                  min={0}
                  placeholder="45"
                  style={{ ...inputStyle(!!errors.cost), paddingLeft: 28 }}
                  {...register('cost', {
                    validate: (v) => {
                      if (v === '' || v === null || v === undefined) return 'Inserisci un costo (0 per gratuito)'
                      const n = parseFloat(v as string)
                      if (isNaN(n)) return 'Inserisci un valore numerico valido'
                      if (n < 0) return 'Il costo non può essere negativo'
                      return true
                    },
                  })}
                />
              </div>
              <FieldError message={errors.cost?.message} />
              <p className="text-[11px] mt-1" style={{ color: 'var(--muted)' }}>
                Pagamento in-app · Prossimamente
              </p>
            </Section>

            {/* ── Toggles ── */}
            <Section>
              <Controller
                name="greenFeeIncluded"
                control={control}
                render={({ field }) => (
                  <ToggleRow
                    label="Green fee incluso"
                    sub="Il costo comprende il green fee"
                    value={field.value}
                    onChange={field.onChange}
                    noBorderTop
                  />
                )}
              />
              <Controller
                name="isOpenToCommunity"
                control={control}
                render={({ field }) => (
                  <ToggleRow
                    label="Aperta alla community"
                    sub="Chiunque può unirsi dalla home"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Controller
                name="isCompetitive"
                control={control}
                render={({ field }) => (
                  <ToggleRow
                    label="Competitiva"
                    sub="Conta per classifica e rating"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Section>

            {/* ── Preview card ── */}
            <Section>
              <Label>Anteprima nel feed</Label>
              <PreviewCard values={values} />
            </Section>

            {/* ── Submit ── */}
            <button
              type="submit"
              className="w-full py-[13px] text-[14px] font-semibold text-white flex items-center justify-center gap-2"
              style={{
                background: 'var(--green-dark)',
                borderRadius: 12,
                border: 'none',
                cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="18" height="18">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              Pubblica partita
            </button>

          </div>
        </form>
      </div>

      <Toast visible={toastVisible} />
    </>
  )
}
