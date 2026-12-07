import { createContext, useContext, useEffect, useMemo, useState } from "react";

const WishCtx = createContext(null);
const STORAGE_KEY = "restika_wishlist_v1";

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Избранное (wishlist): список id товаров, живёт в localStorage,
 * поэтому не сбрасывается между страницами и перезагрузкой.
 */
export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(readStorage);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      /* приватный режим - просто не сохраняем */
    }
  }, [ids]);

  // синхронизация между вкладками
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setIds(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({
      ids,
      count: ids.length,
      has: (id) => ids.includes(id),
      toggle: (id) =>
        setIds((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        ),
      remove: (id) => setIds((prev) => prev.filter((x) => x !== id)),
      clear: () => setIds([]),
    }),
    [ids],
  );

  return <WishCtx.Provider value={value}>{children}</WishCtx.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishCtx);
  if (!ctx)
    throw new Error("useWishlist должен вызываться внутри WishlistProvider");
  return ctx;
}
