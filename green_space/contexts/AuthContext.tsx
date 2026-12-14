import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as Crypto from "expo-crypto";
import { KEYS, isValidEmail, loadJSON, saveJSON, uid } from "@/lib/storage";
import type { TKey } from "./LanguageContext";

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  createdAt: number;
  isGuest?: boolean;
};

type StoredUser = User & { passwordHash: string };

type Result = { ok: true } | { ok: false, error: TKey };

type Ctx = {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string, keep: boolean) => Promise<Result>;
  register: (data: { name: string; email: string; phone: string; password: string }) => Promise<Result>;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Pick<User, "name" | "phone" | "avatar">>) => Promise<Result>;
  changePassword: (oldPw: string, newPw: string) => Promise<Result>;
};

const AuthContext = createContext<Ctx | undefined>(undefined);

const hash = (pw: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, "green-space:" + pw);

const strip = ({ passwordHash: _ph, ...u }: StoredUser): User => u;

const GUEST: User = { id: "guest", name: "Tamu", email: "", phone: "", createdAt: 0, isGuest: true };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      const session = await loadJSON<{ userId: string } | null>(KEYS.session, null);
      if (session?.userId === "guest") {
        setUser(GUEST);
      } else if (session?.userId) {
        const users = await loadJSON<StoredUser[]>(KEYS.users, []);
        const found = users.find((u) => u.id === session.userId);
        if (found) setUser(strip(found));
      }
      setReady(true);
    })();
  }, []);

  const login = useCallback(async (email: string, password: string, keep: boolean): Promise<Result> => {
    if (!email.trim() || !password) return { ok: false, error: "errRequired" };
    if (!isValidEmail(email)) return { ok: false, error: "errEmail" };
    const users = await loadJSON<StoredUser[]>(KEYS.users, []);
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found || found.passwordHash !== (await hash(password))) return { ok: false, error: "errLogin" };
    setUser(strip(found));
    await saveJSON(KEYS.session, keep ? { userId: found.id } : null);
    return { ok: true };
  }, []);

  const register: Ctx["register"] = useCallback(async ({ name, email, phone, password }) => {
    if (!name.trim() || !email.trim() || !password) return { ok: false, error: "errRequired" };
    if (!isValidEmail(email)) return { ok: false, error: "errEmail" };
    if (password.length < 6) return { ok: false, error: "errPasswordShort" };
    const users = await loadJSON<StoredUser[]>(KEYS.users, []);
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: "errEmailUsed" };
    }
    const newUser: StoredUser = {
      id: uid(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      createdAt: Date.now(),
      passwordHash: await hash(password),
    };
    await saveJSON(KEYS.users, [...users, newUser]);
    await saveJSON(KEYS.session, { userId: newUser.id });
    setUser(strip(newUser));
    return { ok: true };
  }, []);

  const loginAsGuest = useCallback(async () => {
    setUser(GUEST);
    await saveJSON(KEYS.session, { userId: "guest" });
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await saveJSON(KEYS.session, null);
  }, []);

  const updateProfile: Ctx["updateProfile"] = useCallback(
    async (data) => {
      if (!user || user.isGuest) return { ok: false, error: "guestCannot" };
      if (data.name !== undefined && !data.name.trim()) return { ok: false, error: "errRequired" };
      const users = await loadJSON<StoredUser[]>(KEYS.users, []);
      const next = users.map((u) => (u.id === user.id ? { ...u, ...data } : u));
      await saveJSON(KEYS.users, next);
      const updated = next.find((u) => u.id === user.id);
      if (updated) setUser(strip(updated));
      return { ok: true };
    },
    [user]
  );

  const changePassword: Ctx["changePassword"] = useCallback(
    async (oldPw, newPw) => {
      if (!user || user.isGuest) return { ok: false, error: "guestCannot" };
      if (!oldPw || !newPw) return { ok: false, error: "errRequired" };
      if (newPw.length < 6) return { ok: false, error: "errPasswordShort" };
      const users = await loadJSON<StoredUser[]>(KEYS.users, []);
      const me = users.find((u) => u.id === user.id);
      if (!me || me.passwordHash !== (await hash(oldPw))) return { ok: false, error: "errWrongPassword" };
      const newHash = await hash(newPw);
      await saveJSON(
        KEYS.users,
        users.map((u) => (u.id === user.id ? { ...u, passwordHash: newHash } : u))
      );
      return { ok: true };
    },
    [user]
  );

  const value = useMemo(
    () => ({ user, ready, login, register, loginAsGuest, logout, updateProfile, changePassword }),
    [user, ready, login, register, loginAsGuest, logout, updateProfile, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
