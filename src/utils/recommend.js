import { CONTENTS, MOODS, OTT_SERVICES } from '../data/contents.js';

const MOOD_WEIGHT = 40;
const GENRE_WEIGHT = 30;
const OTT_WEIGHT = 30;
const RELATED_LIMIT = 6;
const EXTRA_ALTERNATIVES = 6;

/**
 * Returns the value as an array with falsy entries removed, or [] if it is not an array.
 * @param {unknown} value
 * @returns {any[]}
 */
function toArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : [];
}

/**
 * Normalizes a selection object so every field has a predictable shape.
 * @param {{mood?: string|null, genres?: string[], otts?: string[]}|null|undefined} criteria
 * @returns {{mood: string|null, genres: string[], otts: string[]}}
 */
function normalizeCriteria(criteria) {
  const c = criteria || {};
  return {
    mood: c.mood || null,
    genres: toArray(c.genres),
    otts: toArray(c.otts),
  };
}

/**
 * @param {object} content
 * @returns {number} rating, or 0 when missing
 */
function getRating(content) {
  return Number(content && content.rating) || 0;
}

/**
 * Evaluates how well one content item matches the selection.
 * A dimension is active only when the user selected something for it.
 * A flag is null when its dimension is inactive, true/false otherwise.
 * @param {object} content
 * @param {{mood: string|null, genres: string[], otts: string[]}} sel
 * @returns {{score: number, moodMatch: boolean|null, genreMatch: boolean|null, ottMatch: boolean|null}}
 */
function evaluate(content, sel) {
  const moods = toArray(content && content.moods);
  const genres = toArray(content && content.genres);
  const otts = toArray(content && content.ott);

  let points = 0;
  let weight = 0;

  let moodMatch = null;
  if (sel.mood) {
    weight += MOOD_WEIGHT;
    moodMatch = moods.includes(sel.mood);
    if (moodMatch) points += MOOD_WEIGHT;
  }

  let genreMatch = null;
  if (sel.genres.length) {
    const hits = sel.genres.filter((g) => genres.includes(g)).length;
    weight += GENRE_WEIGHT;
    genreMatch = hits > 0;
    points += (hits / sel.genres.length) * GENRE_WEIGHT;
  }

  let ottMatch = null;
  if (sel.otts.length) {
    weight += OTT_WEIGHT;
    ottMatch = sel.otts.some((o) => otts.includes(o));
    if (ottMatch) points += OTT_WEIGHT;
  }

  const score = weight === 0 ? 100 : Math.round((points / weight) * 100);
  return { score, moodMatch, genreMatch, ottMatch };
}

/**
 * True when every active criterion is satisfied (inactive ones are null and ignored).
 * @param {{moodMatch: boolean|null, genreMatch: boolean|null, ottMatch: boolean|null}} m
 * @returns {boolean}
 */
function isExact(m) {
  return m.moodMatch !== false && m.genreMatch !== false && m.ottMatch !== false;
}

/**
 * Builds a Korean reason sentence for an alternative item.
 * @param {{moodMatch: boolean|null, genreMatch: boolean|null, ottMatch: boolean|null}} m
 * @returns {string}
 */
function buildReason(m) {
  const matched = [];
  if (m.genreMatch) matched.push('장르');
  if (m.ottMatch) matched.push('OTT');
  if (m.moodMatch) matched.push('기분');

  const tail = matched.length
    ? `${matched.join('·')} 조건이 잘 맞아요`
    : '평점이 높은 작품이에요';

  if (m.moodMatch === false) return `기분은 일치하지 않지만 ${tail}`;
  if (m.genreMatch === false) return `장르는 다르지만 ${tail}`;
  if (m.ottMatch === false) {
    return m.moodMatch
      ? '선택한 OTT에서는 볼 수 없지만 같은 기분의 작품이에요'
      : `선택한 OTT에서는 볼 수 없지만 ${tail}`;
  }
  return tail;
}

/**
 * Computes a 0..100 match score for one content item.
 * Mood is worth 40, genres 30 (fraction of selected genres present), OTT 30.
 * Inactive dimensions are dropped and the rest are normalized. With nothing selected, returns 100.
 * @param {object} content
 * @param {{mood?: string|null, genres?: string[], otts?: string[]}} [criteria]
 * @returns {number} integer 0..100
 */
export function scoreContent(content, criteria = {}) {
  return evaluate(content, normalizeCriteria(criteria)).score;
}

/**
 * Recommends contents for the selection.
 * `exact` holds items satisfying every active criterion. `alternatives` is filled only when
 * exact is empty (up to limit) or has 1-2 items (up to 6 extra), and each carries a Korean `reason`.
 * @param {{mood?: string|null, genres?: string[], otts?: string[]}} [criteria]
 * @param {object[]} [contents=CONTENTS]
 * @param {number} [limit=12]
 * @returns {{exact: object[], alternatives: object[], isExactMatch: boolean}}
 */
export function recommend(criteria = {}, contents = CONTENTS, limit = 12) {
  const sel = normalizeCriteria(criteria);
  const scored = toArray(contents).map((content) => ({
    content,
    ...evaluate(content, sel),
  }));

  const byScoreThenRating = (a, b) =>
    b.score - a.score || getRating(b.content) - getRating(a.content);

  const exact = scored
    .filter(isExact)
    .sort(byScoreThenRating)
    .slice(0, limit)
    .map((r) => ({ ...r.content, matchScore: r.score }));

  let alternatives = [];
  if (exact.length < 3) {
    const cap = exact.length === 0 ? limit : EXTRA_ALTERNATIVES;
    alternatives = scored
      .filter((r) => !isExact(r))
      .sort(byScoreThenRating)
      .slice(0, cap)
      .map((r) => ({
        ...r.content,
        matchScore: r.score,
        reason: buildReason(r),
      }));
  }

  return {
    exact,
    alternatives,
    isExactMatch: exact.length > 0,
  };
}

/**
 * Finds related contents: same-cast items and items sharing moods.
 * @param {object} content
 * @param {object[]} [contents=CONTENTS]
 * @returns {{sameActor: object[], similarMood: object[], ost: {title: string, artist: string}|null}}
 */
export function getRelatedContents(content, contents = CONTENTS) {
  if (!content) return { sameActor: [], similarMood: [], ost: null };

  const others = toArray(contents).filter(
    (c) => c !== content && c.id !== content.id,
  );

  const castNames = new Set(
    toArray(content.cast).map((p) => p && p.name).filter(Boolean),
  );
  const sameActor = others
    .filter((c) => toArray(c.cast).some((p) => p && castNames.has(p.name)))
    .sort((a, b) => getRating(b) - getRating(a))
    .slice(0, RELATED_LIMIT);

  const myMoods = toArray(content.moods);
  const similarMood = others
    .filter((c) => !sameActor.includes(c))
    .map((c) => ({
      c,
      shared: toArray(c.moods).filter((m) => myMoods.includes(m)).length,
    }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || getRating(b.c) - getRating(a.c))
    .slice(0, RELATED_LIMIT)
    .map((x) => x.c);

  return {
    sameActor,
    similarMood,
    ost: content.ost || null,
  };
}

/**
 * @param {string} key mood key
 * @returns {string} mood label, or '' if not found
 */
export function getMoodLabel(key) {
  const mood = toArray(MOODS).find((m) => m.key === key);
  return mood ? mood.label : '';
}

/**
 * @param {string} key OTT service key
 * @returns {string} OTT label, or the key itself if not found
 */
export function getOttLabel(key) {
  const ott = toArray(OTT_SERVICES).find((o) => o.key === key);
  return ott ? ott.label : key;
}
