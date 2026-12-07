import { useEffect } from "react";

/**
 * Регистрация service worker (офлайн-работа и очистка кэшей при обновлении).
 *
 * Намерения устанавливать приложение больше нет: браузер не должен
 * предлагать установку сам, поэтому событие beforeinstallprompt
 * подавляется (иначе Chrome показывает своё всплывающее окно).
 */
export function useServiceWorker() {
  useEffect(() => {
    // Chrome не должен предлагать установку приложения сам
    const onBeforeInstall = (e) => e.preventDefault();
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) {
      return () =>
        window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    }

    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      /* SW недоступен (например, http без localhost) - работаем без офлайна */
    });

    return () =>
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);
}
