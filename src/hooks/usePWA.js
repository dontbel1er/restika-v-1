import { useEffect, useState } from 'react'

/**
 * Portable Web Application:
 *  — регистрация service worker (только в production-сборке)
 *  — предложение установки приложения на домашний экран
 *  — уведомление о доступном обновлении
 *  — индикатор офлайн-режима
 */
export function usePWA() {
  const [installPrompt, setInstallPrompt] = useState(null)
  const [installed, setInstalled] = useState(
    () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true,
  )
  const [updateReady, setUpdateReady] = useState(false)
  const [offline, setOffline] = useState(!window.navigator.onLine)

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const onInstalled = () => {
      setInstalled(true)
      setInstallPrompt(null)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => {
    const online = () => setOffline(false)
    const off = () => setOffline(true)
    window.addEventListener('online', online)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', online)
      window.removeEventListener('offline', off)
    }
  }, [])

  // navigator.onLine ненадёжен (в 4G без интернета бывает true) — проверяем реальным запросом
  useEffect(() => {
    let cancelled = false
    const ping = async () => {
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 4000)
        await fetch(`/ping?ts=${Date.now()}`, { cache: 'no-store', signal: controller.signal })
        clearTimeout(timer)
        if (!cancelled) setOffline(false)
      } catch {
        if (!cancelled) setOffline(true)
      }
    }
    ping()
    const id = setInterval(ping, 20000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    const onUpdate = (reg) => {
      reg.waiting?.postMessage('SKIP_WAITING')
      setUpdateReady(true)
    }
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        if (reg.waiting) setUpdateReady(true)
        reg.addEventListener('updatefound', () => onUpdate(reg))
        // при возврате на вкладку проверяем, не появилась ли новая сборка
        const check = () => reg.update().catch(() => {})
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') check()
        })
        setInterval(check, 60 * 60 * 1000)
      })
      .catch(() => {
        /* SW недоступен (например, http без localhost) — работаем без офлайна */
      })
    let refreshing = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return
      refreshing = true
      window.location.reload()
    })
  }, [])

  const install = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const applyUpdate = () => {
    navigator.serviceWorker?.getRegistration().then((reg) => {
      reg?.waiting?.postMessage('SKIP_WAITING')
    })
  }

  return { installPrompt, installed, updateReady, offline, install, applyUpdate }
}
