import { usePWA } from '../hooks/usePWA'
import { useBuildCheck } from '../hooks/useBuildCheck'

/** Панель PWA: установка на домашний экран, статус офлайна, обновление приложения. */
export default function PwaBar({ variant = 'mobile' }) {
  const { installPrompt, installed, updateReady, offline, install, applyUpdate } = usePWA()
  const { update, apply: applyBuild } = useBuildCheck()

  if (variant === 'desktop') {
    if (!installPrompt) return null
    return (
      <div className="pwa-install pwa-install--desktop">
        <div>
          <b>Установите Restika</b>
          <span>Работает как приложение: открывается без браузера и доступна офлайн-версия каталога.</span>
        </div>
        <div className="pwa-install__actions">
          <button className="btn btn--sm" onClick={install}>Установить</button>
          <button className="pwa-install__close" onClick={() => window.dispatchEvent(new Event('pwa-dismiss'))}>
            Не сейчас
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {installPrompt && !installed && (
        <div className="pwa-install">
          <img src="/icons/icon.svg" alt="" width="44" height="44" />
          <div className="pwa-install__text">
            <b>Restika в приложении</b>
            <span>Каталог и корзина работают без интернета</span>
          </div>
          <button className="btn btn--sm" onClick={install}>Установить</button>
        </div>
      )}

      {updateReady && (
        <div className="pwa-update">
          <span>Доступна новая версия приложения</span>
          <button className="btn btn--sm" onClick={applyUpdate}>Обновить</button>
        </div>
      )}

      {update && !updateReady && (
        <div className="pwa-update">
          <span>Сайт обновился — перезагрузить страницу?</span>
          <button className="btn btn--sm" onClick={applyBuild}>Обновить</button>
        </div>
      )}

      {offline && (
        <div className="pwa-offline">
          <span>Офлайн-режим — показываем сохранённые страницы</span>
        </div>
      )}
    </>
  )
}
