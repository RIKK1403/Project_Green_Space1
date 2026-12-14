import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import { KEYS, loadJSON, saveJSON, uid } from "@/lib/storage";
import type { ReportStatus } from "@/constants/ui";
import type { TKey } from "./LanguageContext";
import { useAuth } from "./AuthContext";

export const CATEGORIES: { key: string; label: TKey; icon: string }[] = [
  { key: "waste", label: "catWaste", icon: "delete" },
  { key: "water", label: "catWater", icon: "water-drop" },
  { key: "air", label: "catAir", icon: "air" },
  { key: "forest", label: "catForest", icon: "park" },
  { key: "green", label: "catGreen", icon: "grass" },
  { key: "other", label: "catOther", icon: "more-horiz" },
];

export type Report = {
  id: string;
  userId: string;
  imageUri: string;
  title: string;
  category: string;
  description: string;
  location?: { latitude: number; longitude: number; address?: string };
  status: ReportStatus;
  createdAt: number;
};

export type NewReport = Omit<Report, "id" | "userId" | "status" | "createdAt">;

type Ctx = {
  reports: Report[];
  addReport: (data: NewReport) => Promise<Report>;
  deleteReport: (id: string) => Promise<void>;
  clearMyReports: () => Promise<void>;
  getReport: (id: string) => Report | undefined;
};

const ReportsContext = createContext<Ctx | undefined>(undefined);

/** Salin foto ke folder permanen aplikasi agar tidak hilang saat cache dibersihkan. */
async function persistImage(uri: string) {
  if (Platform.OS === "web" || !FileSystem.documentDirectory) return uri;
  try {
    const dir = FileSystem.documentDirectory + "reports/";
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true }).catch(() => {});
    const ext = uri.split(".").pop()?.split("?")[0] || "jpg";
    const dest = `${dir}${uid()}.${ext}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    return dest;
  } catch {
    return uri;
  }
}

async function removeImage(uri: string) {
  if (Platform.OS === "web" || !FileSystem.documentDirectory) return;
  if (uri.startsWith(FileSystem.documentDirectory)) {
    await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
  }
}

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [all, setAll] = useState<Report[]>([]);

  useEffect(() => {
    loadJSON<Report[]>(KEYS.reports, []).then(setAll);
  }, []);

  const persist = useCallback((next: Report[]) => {
    setAll(next);
    saveJSON(KEYS.reports, next);
  }, []);

  const reports = useMemo(
    () =>
      user
        ? all.filter((r) => r.userId === user.id).sort((a, b) => b.createdAt - a.createdAt)
        : [],
    [all, user]
  );

  const addReport = useCallback(
    async (data: NewReport) => {
      const imageUri = await persistImage(data.imageUri);
      const report: Report = {
        ...data,
        imageUri,
        id: uid(),
        userId: user?.id ?? "guest",
        status: "pending",
        createdAt: Date.now(),
      };
      const current = await loadJSON<Report[]>(KEYS.reports, []);
      persist([report, ...current]);
      return report;
    },
    [user, persist]
  );

  const deleteReport = useCallback(
    async (id: string) => {
      const target = all.find((r) => r.id === id);
      if (target) await removeImage(target.imageUri);
      persist(all.filter((r) => r.id !== id));
    },
    [all, persist]
  );

  const clearMyReports = useCallback(async () => {
    if (!user) return;
    await Promise.all(all.filter((r) => r.userId === user.id).map((r) => removeImage(r.imageUri)));
    persist(all.filter((r) => r.userId !== user.id));
  }, [all, user, persist]);

  const getReport = useCallback((id: string) => reports.find((r) => r.id === id), [reports]);

  const value = useMemo(
    () => ({ reports, addReport, deleteReport, clearMyReports, getReport }),
    [reports, addReport, deleteReport, clearMyReports, getReport]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error("useReports must be used within ReportsProvider");
  return ctx;
}

export function formatDate(ts: number, lang: "id" | "en") {
  return new Date(ts).toLocaleString(lang === "id" ? "id-ID" : "en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
