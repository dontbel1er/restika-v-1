import { useEffect } from "react";

const VERSION_URL = "/version.json";
const INTERVAL = 60000;

/**
 * Тихое обновление прототипа.
 *
 * Уведомление «Доступна новая сборка» убрано по просьбе клиента, поэтому
 * страница не показывает никаких плашек: если на сервере появилась новая
 * сборка, вкладка просто перезагружается сама.
 *
 * В dev-режиме проверка выключена - там работает HMR.
 */
export function useAutoUpdate() {
  useEffect(() => {
    if (!import.meta.env.PROD) return;

    // id сборки, с которой загружена эта страница
    const pageId = document
      .querySelector('meta[name="build-id"]')
      ?.content?.trim();
    if (!pageId || pageId.startsWith("<!--")) return;

    let reloading = false;

    const check = async () => {
      if (reloading) return;
      try {
        const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!data?.id || data.id === pageId) return;
        reloading = true;
        window.location.reload();
      } catch {
        /* офлайн или сервер недоступен - молча игнорируем */
      }
    };

    const id = setInterval(check, INTERVAL);
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
