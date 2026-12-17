import { GENRES, MOODS, OTT_SERVICES } from '../data/contents'

const chipBase =
  'rounded-full border px-3.5 py-2 text-sm font-medium transition-all duration-200 active:scale-95'

function chipClass(active) {
  return active
    ? `${chipBase} border-fuchsia-400/70 bg-fuchsia-500/20 text-white shadow-[0_0_18px_-4px_rgba(232,121,249,0.9)]`
    : `${chipBase} border-white/10 bg-white/5 text-slate-300 hover:border-white/30 hover:bg-white/10 hover:text-white`
}

function Section({ title, hint, children }) {
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-bold tracking-wide text-white">{title}</h2>
        {hint && <span className="text-xs text-slate-500">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

/** 기분 · 장르 · OTT 조건 선택 패널 */
export default function FilterPanel({
  mood,
  onMoodChange,
  genres,
  onToggleGenre,
  otts,
  onToggleOtt,
  onReset,
  hasFilter,
}) {
  return (
    <aside className="glass rounded-3xl p-5 ring-1 ring-white/10 sm:p-6 lg:sticky lg:top-6 lg:self-start">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-white">취향 조건</h2>
        <button
          type="button"
          onClick={onReset}
          disabled={!hasFilter}
          className="text-xs font-medium text-slate-400 transition hover:text-fuchsia-300 disabled:opacity-30"
        >
          초기화
        </button>
      </div>

      <div className="mt-6 space-y-7">
        <Section title="지금 기분은?" hint="하나만 선택">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {MOODS.map((m) => {
              const active = mood === m.key
              return (
                <button
                  key={m.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onMoodChange(active ? '' : m.key)}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-all duration-200 active:scale-[0.98] ${
                    active
                      ? 'border-cyan-400/70 bg-gradient-to-r from-fuchsia-500/25 to-cyan-500/20 text-white shadow-[0_0_22px_-6px_rgba(34,211,238,0.9)]'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30 hover:bg-white/10'
                  }`}
                >
                  <span className="text-lg">{m.emoji}</span>
                  <span className="flex flex-col">
                    <span className="font-semibold">{m.label}</span>
                    <span className="text-[11px] text-slate-400">{m.description}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </Section>

        <Section title="선호 장르" hint="여러 개 선택 가능">
          <div className="flex flex-wrap gap-2">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={genres.includes(g)}
                onClick={() => onToggleGenre(g)}
                className={chipClass(genres.includes(g))}
              >
                {g}
              </button>
            ))}
          </div>
        </Section>

        <Section title="이용 중인 OTT" hint="여러 개 선택 가능">
          <div className="flex flex-wrap gap-2">
            {OTT_SERVICES.map((s) => {
              const active = otts.includes(s.key)
              return (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleOtt(s.key)}
                  className={chipClass(active)}
                >
                  <span className="mr-1.5 inline-block size-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.label}
                </button>
              )
            })}
          </div>
        </Section>
      </div>
    </aside>
  )
}
