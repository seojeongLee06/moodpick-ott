import { useEffect } from 'react'
import { getMoodLabel, getRelatedContents } from '../utils/recommend'
import { CONTENTS } from '../data/contents'
import OttBadge from './OttBadge'

function Stars({ rating }) {
  const full = Math.round(rating)
  return (
    <span className="text-amber-300" aria-hidden="true">
      {'★'.repeat(full)}
      <span className="text-white/15">{'★'.repeat(5 - full)}</span>
    </span>
  )
}

function MiniCard({ item, onSelect }) {
  const hue = (item.id * 47) % 360
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="group flex items-center gap-3 rounded-xl border border-white/5 bg-white/5 p-2.5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-fuchsia-400/50 hover:bg-white/10"
    >
      <span
        className="size-12 shrink-0 rounded-lg ring-1 ring-white/10"
        style={{ background: `linear-gradient(135deg, hsl(${hue} 70% 35%), hsl(${(hue + 80) % 360} 65% 15%))` }}
      />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-1 block text-sm font-semibold text-white group-hover:text-fuchsia-200">
          {item.title}
        </span>
        <span className="block text-[11px] text-slate-400">
          {item.year} · {item.type === 'movie' ? '영화' : '드라마'} · ★ {item.rating.toFixed(1)}
        </span>
      </span>
    </button>
  )
}

function Section({ title, children }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">{title}</h3>
      {children}
    </section>
  )
}

/** 작품 상세 모달 */
export default function DetailModal({ content, onClose, onSelect, isFavorite, onToggleFavorite }) {
  const related = getRelatedContents(content, CONTENTS)
  const runtimeText =
    content.type === 'movie' ? `${content.runtime}분` : `${content.episodes}부작`
  const hue = (content.id * 47) % 360

  // ESC 키로 닫기 + 배경 스크롤 잠금
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="absolute inset-0 animate-fade-in bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative flex max-h-[92dvh] w-full animate-modal-in flex-col overflow-hidden rounded-t-3xl bg-panel shadow-2xl ring-1 ring-white/10 sm:max-w-3xl sm:rounded-3xl">
        {/* 헤더 아트워크 */}
        <div
          className="relative shrink-0 p-6 pt-10 sm:p-8"
          style={{
            backgroundImage: `radial-gradient(circle at 15% 20%, hsl(${hue} 95% 60% / 0.45), transparent 55%), linear-gradient(145deg, hsl(${hue} 70% 25%), #12121b 90%)`,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-white/20"
          >
            ✕
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
            <span className="rounded-full bg-black/40 px-2.5 py-1 font-semibold">
              {content.type === 'movie' ? '🎬 영화' : '📺 드라마'}
            </span>
            <span>{content.year}년</span>
            <span>·</span>
            <span>{runtimeText}</span>
          </div>
          <h2 id="detail-title" className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
            {content.title}
          </h2>
          {content.originalTitle && content.originalTitle !== content.title && (
            <p className="mt-1 text-sm text-white/60">{content.originalTitle}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-lg font-bold text-white">
              <Stars rating={content.rating} /> <span className="ml-1 text-base">{content.rating.toFixed(1)} / 5.0</span>
            </span>
            <button
              type="button"
              onClick={() => onToggleFavorite(content.id)}
              aria-pressed={isFavorite}
              className={`ml-auto rounded-full px-4 py-1.5 text-sm font-semibold transition duration-200 hover:scale-105 active:scale-95 ${
                isFavorite
                  ? 'bg-fuchsia-500 text-white shadow-[0_0_18px_rgba(232,121,249,0.7)]'
                  : 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20'
              }`}
            >
              {isFavorite ? '♥ 찜한 작품' : '♡ 찜하기'}
            </button>
          </div>
        </div>

        {/* 본문 (스크롤 영역) */}
        <div className="space-y-8 overflow-y-auto p-6 sm:p-8">
          <div className="flex flex-wrap gap-2">
            {content.genres.map((g) => (
              <span key={g} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-200">
                {g}
              </span>
            ))}
            {content.moods.map((m) => (
              <span key={m} className="rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs text-fuchsia-200">
                {getMoodLabel(m)}
              </span>
            ))}
          </div>

          <Section title="이용 가능한 OTT">
            <div className="flex flex-wrap gap-2">
              {content.ott.map((key) => (
                <OttBadge key={key} ottKey={key} size="lg" />
              ))}
            </div>
          </Section>

          <Section title="줄거리">
            <p className="text-sm leading-7 text-slate-300">{content.synopsis}</p>
          </Section>

          <Section title="출연진">
            <ul className="grid gap-2 sm:grid-cols-2">
              {content.cast.map((p) => (
                <li key={p.name} className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm">
                  <span className="font-semibold text-white">{p.name}</span>
                  <span className="text-xs text-slate-400">{p.role}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="대표 OST">
            {content.ost ? (
              <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 p-4">
                <span className="text-2xl">🎵</span>
                <div>
                  <p className="font-bold text-white">{content.ost.title}</p>
                  <p className="text-xs text-slate-400">{content.ost.artist}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">등록된 대표 OST 정보가 없어요.</p>
            )}
          </Section>

          {related.sameActor.length > 0 && (
            <Section title="같은 배우가 출연한 작품">
              <div className="grid gap-2 sm:grid-cols-2">
                {related.sameActor.map((item) => (
                  <MiniCard key={item.id} item={item} onSelect={onSelect} />
                ))}
              </div>
            </Section>
          )}

          {related.similarMood.length > 0 && (
            <Section title="비슷한 분위기의 작품">
              <div className="grid gap-2 sm:grid-cols-2">
                {related.similarMood.map((item) => (
                  <MiniCard key={item.id} item={item} onSelect={onSelect} />
                ))}
              </div>
            </Section>
          )}
        </div>
      </div>
    </div>
  )
}
