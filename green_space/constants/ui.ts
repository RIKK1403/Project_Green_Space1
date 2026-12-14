import { Platform } from "react-native";

/** Palet warna utama Green Space */
export const C = {
  primary: "#15803D",
  primaryDark: "#166534",
  primarySoft: "#E6F4EA",
  accent: "#86C99A",
  bg: "#F4F7F5",
  card: "#FFFFFF",
  text: "#1B2A22",
  textMuted: "#4F5F56",
  textFaint: "#6B7A72",
  border: "#E3E9E5",
  danger: "#C62828",
  dangerSoft: "#FDECEC",
  warning: "#9A6200",
  warningSoft: "#FFF5DF",
  white: "#FFFFFF",
};

/** Lebar maksimum konten agar nyaman dibaca di tablet / web */
export const MAX_W = 720;

export const R = { sm: 8, md: 12, lg: 16, xl: 24 };

export const shadow = Platform.select({
  web: { boxShadow: "0 2px 10px rgba(16, 60, 35, 0.08)" } as object,
  default: {
    shadowColor: "#0B3D20",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
});

export type ReportStatus = "pending" | "approved" | "rejected";

export const STATUS_COLOR: Record<ReportStatus, { fg: string; bg: string }> = {
  pending: { fg: C.warning, bg: C.warningSoft },
  approved: { fg: C.primary, bg: C.primarySoft },
  rejected: { fg: C.danger, bg: C.dangerSoft },
};
