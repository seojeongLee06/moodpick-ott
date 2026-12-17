import { getMoodLabel } from '../utils/recommend'
import OttBadge from './OttBadge'

/** 작품 카드 — 포스터가 없으므로 작품 ID 기반 그라데이션 아트워크를 사용 */
export default function ContentCard({
  content,
  matchScore,
  reason,
  index = 0,
  onOpen,
  isFavorite = false,
  onToggleFavorite,
}) {
  const hue = (content.id * 47) % 360
  const runtimeText =
    content.type === 'movie' ? `${content.runtime}분` : `${content.episodes}부작`

  return (
    <div
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      className="group relative flex w-full animate-card-in flex-col overflow-hidden rounded-2xl bg-panel ring-1 ring-white/10 transition duration-300 hover:-translate-y-1.5 hover:ring-fuchsia-400/60 hover:shadow-[0_20px_50px_-15px_rgba(232,121,249,0.5)] focus-within:ring-fuchsia-400/60"
    >
      {/* 카드 전체를 덮는 상세 보기 버튼 (찜 버튼과 중첩되지 않도록 형제 요소로 배치) */}
      <button
        type="button"
        onClick={() => onOpen(content.id)}
        aria-label={`${content.title} 상세 보기`}
        className="absolute inset-0 z-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400"
      />

      {/* 찜하기 버튼 */}
      {onToggleFavorite && (
        <button
          type="button"
          onClick={() => onToggleFavorite(content.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `${content.title} 찜 해제` : `${content.title} 찜하기`}
          className={`absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full backdrop-blur transition duration-200 hover:scale-110 active:scale-95 ${
            isFavorite
              ? 'bg-fuchsia-500/90 text-white shadow-[0_0_16px_rgba(232,121,249,0.8)]'
              : 'bg-black/40 text-white/80 hover:bg-black/60 hover:text-white'
          }`}
        >
          {isFavorite ? '♥' : '♡'}
        </button>
      )}

      {/* 아트워크 영역 */}
      <div
        className="pointer-events-none relative flex h-44 items-end justify-between p-4 sm:h-52"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 15%, hsl(${hue} 95% 60% / 0.55), transparent 55%), linear-gradient(145deg, hsl(${hue} 70% 28%), hsl(${(hue + 80) % 360} 65% 12%))`,
        }}
      >
        <span className="rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {content.type === 'movie' ? '🎬 영화' : '📺 드라마'}
        </span>
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent opacity-80" />
        <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-5xl font-black text-white/10 transition duration-500 group-hover:scale-110 group-hover:text-white/20">
          {content.title.slice(0, 2)}
        </span>
      </div>

      <div className="pointer-events-none flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-base font-bold text-white">{content.title}</h3>
          <span className="shrink-0 text-xs font-semibold text-amber-300">★ {content.rating.toFixed(1)}</span>
        </div>

        <p className="text-xs text-slate-400">
          {content.year} · {content.genres.join(' · ')} · {runtimeText}
        </p>

        {/* 일치도 */}
        {matchScore !== undefined && (
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">취향 일치도</span>
              <span className="neon-text font-bold">{matchScore}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="neon-border h-full rounded-full transition-[width] duration-700"
                style={{ width: `${matchScore}%` }}
              />
            </div>
          </div>
        )}

        {reason && <p className="rounded-lg bg-white/5 px-2.5 py-2 text-[11px] leading-relaxed text-slate-300">{reason}</p>}

        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {content.ott.slice(0, 3).map((key) => (
            <OttBadge key={key} ottKey={key} />
          ))}
          {content.moods.slice(0, 1).map((key) => (
            <span key={key} className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-slate-400">
              {getMoodLabel(key)}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
