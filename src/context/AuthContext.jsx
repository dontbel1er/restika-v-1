import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthCtx = createContext(null);
const STORAGE_KEY = "restika_user_v1";

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Условная (макетная) авторизация: пароль не проверяется, принимается любой
 * ввод. Пользователь хранится в localStorage, поэтому вход сохраняется между
 * страницами и перезагрузкой. При подключении реального API достаточно
 * заменить тело login() на запрос к бэкенду.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStorage);

  useEffect(() => {
    try {
      if (user) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      else window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* приватный режим - просто не сохраняем */
    }
  }, [user]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setUser(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuth: !!user,
      login: (data) => {
        const email = (data.email || "").trim();
        const phone = (data.phone || "").trim();
        // если имя не введено (вход по логину) - берём его из e-mail
        const raw =
          (data.name || "").trim() || (email ? email.split("@")[0] : "");
        const name = raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "Гость";
        const next = {
          id: "mock-" + Date.now().toString(36),
          name,
          phone,
          email,
          company: (data.company || "").trim(),
          remember: !!data.remember,
          since: new Date().toISOString(),
        };
        setUser(next);
        return next;
      },
      logout: () => setUser(null),
    }),
    [user],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth должен вызываться внутри AuthProvider");
  return ctx;
}
