import { useCallback, useMemo, useState } from 'react'
import { CONTENTS } from './data/contents'
import { recommend, scoreContent } from './utils/recommend'
import { useFavorites } from './hooks/useFavorites'
import FilterPanel from './components/FilterPanel'
import ContentCard from './components/ContentCard'
import DetailModal from './components/DetailModal'

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export default function App() {
  const [mood, setMood] = useState('')
  const [genres, setGenres] = useState([])
  const [otts, setOtts] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [view, setView] = useState('recommend') // 'recommend' | 'favorites'
  const { favoriteIds, isFavorite, toggleFavorite } = useFavorites()

  const result = useMemo(() => recommend({ mood, genres, otts }, CONTENTS, 12), [mood, genres, otts])

  // 찜한 작품: 현재 필터 기준 일치도를 계산해 높은 순으로 정렬
  const favoriteItems = useMemo(
    () =>
      CONTENTS.filter((c) => favoriteIds.includes(c.id))
        .map((c) => ({ ...c, matchScore: scoreContent(c, { mood, genres, otts }) }))
        .sort((a, b) => b.matchScore - a.matchScore || b.rating - a.rating),
    [favoriteIds, mood, genres, otts],
  )

  const selected = CONTENTS.find((c) => c.id === selectedId) ?? null
  const hasFilter = Boolean(mood) || genres.length > 0 || otts.length > 0
  const closeModal = useCallback(() => setSelectedId(null), [])

  // 모든 추천 조건을 한 번에 초기화
  const resetFilters = () => {
    setMood('')
    setGenres([])
    setOtts([])
  }

  const showingFavorites = view === 'favorites'

  return (
    <div className="relative min-h-dvh overflow-hidden">
      {/* 배경 네온 글로우 */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-40 -top-40 size-[32rem] rounded-full bg-fuchsia-600/20 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 size-[30rem] rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 size-[28rem] rounded-full bg-violet-600/15 blur-[120px]" />
      </div>

      <header className="mx-auto max-w-7xl px-4 pb-6 pt-10 text-center sm:px-6 sm:pt-14">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-slate-400">Mood · OTT Curation</p>
        <h1 className="neon-text mt-3 text-4xl font-black tracking-tight sm:text-6xl">MOOD·OTT 큐레이터</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-base">
          오늘 기분과 취향, 구독 중인 OTT를 고르면 지금 바로 볼 수 있는 영화·드라마를 골라 드려요.
        </p>
      </header>

      <main className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 sm:px-6 lg:grid-cols-[340px_1fr] lg:px-8">
        <FilterPanel
          mood={mood}
          onMoodChange={setMood}
          genres={genres}
          onToggleGenre={(g) => setGenres((prev) => toggle(prev, g))}
          otts={otts}
          onToggleOtt={(k) => setOtts((prev) => toggle(prev, k))}
          onReset={resetFilters}
          hasFilter={hasFilter}
        />

        <section className="min-w-0">
          {/* 보기 전환: 추천 / 찜한 작품 */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 text-sm">
              {[
                { key: 'recommend', label: '맞춤 추천' },
                { key: 'favorites', label: `♥ 찜한 작품 (${favoriteIds.length})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={view === tab.key}
                  onClick={() => setView(tab.key)}
                  className={`rounded-full px-4 py-1.5 font-semibold transition duration-200 ${
                    view === tab.key ? 'bg-fuchsia-500/80 text-white shadow-[0_0_14px_rgba(232,121,249,0.6)]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-fuchsia-400/60 hover:text-white"
              >
                조건 전체 초기화
              </button>
            )}
          </div>

          {showingFavorites ? (
            <>
              <div className="mb-5">
                <h2 className="text-xl font-extrabold text-white sm:text-2xl">찜한 작품</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {favoriteItems.length > 0
                    ? `현재 선택한 조건 기준 일치도 순 · 브라우저에 저장됩니다`
                    : '마음에 드는 작품의 ♡ 버튼을 눌러 찜해 보세요'}
                </p>
              </div>
              {favoriteItems.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {favoriteItems.map((item, i) => (
                    <ContentCard
                      key={item.id}
                      index={i}
                      content={item}
                      matchScore={item.matchScore}
                      onOpen={setSelectedId}
                      isFavorite
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-5">
                <h2 className="text-xl font-extrabold text-white sm:text-2xl">
                  {result.isExactMatch ? '맞춤 추천 작품' : '비슷한 대안 작품'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {result.isExactMatch
                    ? `조건에 맞는 작품 ${result.exact.length}편 · 일치도 높은 순`
                    : '선택한 조건에 완전히 맞는 작품이 없어 가까운 작품을 골랐어요'}
                </p>
              </div>

              {result.exact.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {result.exact.map((item, i) => (
                    <ContentCard
                      key={item.id}
                      index={i}
                      content={item}
                      matchScore={item.matchScore}
                      onOpen={setSelectedId}
                      isFavorite={isFavorite(item.id)}
                      onToggleFavorite={toggleFavorite}
                    />
                  ))}
                </div>
              )}

              {result.alternatives.length > 0 && (
                <div className="mt-10">
                  <h3 className="mb-4 text-base font-bold text-fuchsia-200">
                    {result.isExactMatch ? '✨ 이런 작품도 어울려요' : '🔁 대안 추천'}
                  </h3>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {result.alternatives.map((item, i) => (
                      <ContentCard
                        key={item.id}
                        index={i}
                        content={item}
                        matchScore={item.matchScore}
                        reason={item.reason}
                        onOpen={setSelectedId}
                        isFavorite={isFavorite(item.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    ))}
                  </div>
                </div>
              )}

              {result.exact.length === 0 && result.alternatives.length === 0 && (
                <div className="glass rounded-3xl p-10 text-center text-slate-400 ring-1 ring-white/10">
                  추천할 작품이 없어요. 조건을 조금 넓혀 보세요.
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <footer className="border-t border-white/5 px-4 py-8 text-center text-xs leading-relaxed text-slate-500">
        본 서비스는 시연용 목업 데이터로 동작합니다. 작품 정보·평점·OTT 제공 여부는 실제와 다를 수 있으며 변동될 수 있습니다.
      </footer>

      {selected && (
        <DetailModal
          key={selected.id}
          content={selected}
          onClose={closeModal}
          onSelect={setSelectedId}
          isFavorite={isFavorite(selected.id)}
          onToggleFavorite={toggleFavorite}
        />
      )}
    </div>
  )
}
