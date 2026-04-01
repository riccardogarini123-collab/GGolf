export default function ScorePage() {
  return (
    <div style={{ background: 'var(--bg)', flex: 1 }}>
      <div className="px-5 pt-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1
          className="text-[24px] font-bold"
          style={{ fontFamily: "'Playfair Display', serif", color: 'var(--text)' }}
        >
          Scorecard
        </h1>
        <p className="text-[13px] mt-[2px]" style={{ color: 'var(--muted)' }}>
          Inserisci e approva gli score
        </p>
      </div>
      <div className="flex items-center justify-center py-20 px-5">
        <p className="text-[14px] text-center" style={{ color: 'var(--muted)' }}>
          Funzionalità in arrivo — Prompt #4
        </p>
      </div>
    </div>
  )
}
