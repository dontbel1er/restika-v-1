import { useState } from 'react'

/** Web Share API: отправка ссылки на прайс/каталог в мессенджер прямо с телефона. */
export default function ShareButton({ title, text, url, label = 'Поделиться' }) {
  const [done, setDone] = useState(false)

  const share = async () => {
    const data = { title, text, url: url || window.location.href }
    try {
      if (navigator.share) {
        await navigator.share(data)
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(data.url)
      } else {
        window.open(`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text + ' ' + data.url)}`)
      }
      setDone(true)
      setTimeout(() => setDone(false), 2000)
    } catch {
      /* пользователь отменил шеринг */
    }
  }

  return (
    <button className="btn btn--ghost" onClick={share}>
      {done ? 'Ссылка скопирована' : label}
    </button>
  )
}
