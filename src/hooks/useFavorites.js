import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'mood-ott:favorites'

/** localStorage에서 찜 목록(작품 id 배열)을 안전하게 읽어옴 */
function loadFavorites() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'number') : []
  } catch {
    return []
  }
}

/**
 * 찜하기 상태를 관리하고 localStorage에 동기화하는 훅
 * @returns {{ favoriteIds: number[], isFavorite: (id: number) => boolean, toggleFavorite: (id: number) => void }}
 */
export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState(loadFavorites)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds))
    } catch {
      // 저장소를 쓸 수 없는 환경(시크릿 모드 등)에서는 메모리 상태만 유지
    }
  }, [favoriteIds])

  const isFavorite = useCallback((id) => favoriteIds.includes(id), [favoriteIds])

  const toggleFavorite = useCallback((id) => {
    setFavoriteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }, [])

  return { favoriteIds, isFavorite, toggleFavorite }
}
