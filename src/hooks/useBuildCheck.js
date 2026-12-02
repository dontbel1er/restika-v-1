import { useEffect, useState } from 'react'

const VERSION_URL = '/version.json'
const KEY = 'restika_build_id'

/**
 * Следит за версией сборки: если на сервере появилась новая, показываем
 * плашку «Доступна новая версия» (или молча перезагружаем — silent).
 */
export function useBuildCheck({ silent = false } = {}) {
  const [update, setUpdate] = useState(null)

  useEffect(() => {
    let cancelled = false

    const check = async () => {
      try {
        const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        const known = window.localStorage.getItem(KEY)
        if (!known) {
          window.localStorage.setItem(KEY, data.id)
          return
        }
        if (known !== data.id && !cancelled) {
          window.localStorage.setItem(KEY, data.id)
          if (silent) {
            window.location.reload()
          } else {
            setUpdate(data)
          }
        }
      } catch {
        /* офлайн или сервер недоступен — молча игнорируем */
      }
    }

    check()
    const id = setInterval(check, 60000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [silent])

  const apply = () => window.location.reload()
  return { update, apply }
}
