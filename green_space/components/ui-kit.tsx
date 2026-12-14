import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, R, STATUS_COLOR, ReportStatus, shadow } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";

export type IconName = React.ComponentProps<typeof MaterialIcons>["name"];

/* ---------------- Header ---------------- */
export function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  right,
}: {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  right?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/(tabs)"));
  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.headerRow}>
        {showBack ? (
          <Pressable onPress={goBack} style={styles.headerBtn} hitSlop={8} accessibilityRole="button" accessibilityLabel="Back">
            <MaterialIcons name="arrow-back" size={22} color={C.white} />
          </Pressable>
        ) : (
          <View style={styles.headerBtnPlaceholder} />
        )}
        <View style={{ flex: 1, alignItems: "center" }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.headerSubtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        {right ?? <View style={styles.headerBtnPlaceholder} />}
      </View>
    </View>
  );
}

/* ---------------- Button ---------------- */
export function Button({
  title,
  onPress,
  icon,
  variant = "primary",
  loading,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  variant?: "primary" | "outline" | "danger" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const v = {
    primary: { bg: C.primary, fg: C.white, border: C.primary },
    outline: { bg: C.white, fg: C.primary, border: C.primary },
    danger: { bg: C.dangerSoft, fg: C.danger, border: C.dangerSoft },
    ghost: { bg: "transparent", fg: C.primary, border: "transparent" },
  }[variant];
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: v.bg, borderColor: v.border, opacity: off ? 0.6 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon ? <MaterialIcons name={icon} size={20} color={v.fg} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.btnText, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

/* ---------------- Input ---------------- */
export function Field({
  label,
  icon,
  secure,
  error,
  style,
  ...props
}: TextInputProps & { label?: string; icon?: IconName; secure?: boolean; error?: string | null }) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrap, focused && { borderColor: C.primary }, !!error && { borderColor: C.danger }]}>
        {icon ? <MaterialIcons name={icon} size={20} color={focused ? C.primary : C.textFaint} /> : null}
        <TextInput
          placeholderTextColor={C.textFaint}
          secureTextEntry={secure && hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          aria-invalid={!!error}
          style={[styles.input, props.multiline && { minHeight: 90, textAlignVertical: "top", paddingTop: 12 }, style]}
          {...props}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <MaterialIcons name={hidden ? "visibility-off" : "visibility"} size={20} color={C.textFaint} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={styles.fieldError} accessibilityLiveRegion="polite">
          <MaterialIcons name="error-outline" size={14} color={C.danger} />
          <Text style={styles.fieldErrorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

/* ---------------- Misc ---------------- */
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const { t } = useLanguage();
  const c = STATUS_COLOR[status];
  return (
    <View style={[styles.badge, { backgroundColor: c.bg }]}>
      <View style={[styles.dot, { backgroundColor: c.fg }]} />
      <Text style={[styles.badgeText, { color: c.fg }]}>{t(status)}</Text>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  hint,
  action,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <MaterialIcons name={icon} size={40} color={C.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
      {action ? <Button title={action.label} onPress={action.onPress} style={{ marginTop: 16, alignSelf: "stretch" }} /> : null}
    </View>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <View style={styles.errorBox}>
      <MaterialIcons name="error-outline" size={18} color={C.danger} />
      <Text style={styles.errorText}>{children}</Text>
    </View>
  );
}

export function MenuRow({
  icon,
  label,
  onPress,
  danger,
  right,
  last,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  right?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.menuRow, !last && styles.menuDivider, pressed && { backgroundColor: C.bg }]}
    >
      <View style={[styles.menuIcon, danger && { backgroundColor: C.dangerSoft }]}>
        <MaterialIcons name={icon} size={20} color={danger ? C.danger : C.primary} />
      </View>
      <Text style={[styles.menuLabel, danger && { color: C.danger }]}>{label}</Text>
      {right ?? <MaterialIcons name="chevron-right" size={22} color={C.textFaint} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: C.primary,
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: R.xl,
    borderBottomRightRadius: R.xl,
  },
  headerRow: { flexDirection: "row", alignItems: "center" },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerBtnPlaceholder: { width: 40 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: C.white },
  headerSubtitle: { fontSize: 12, color: "rgba(255,255,255,0.85)", marginTop: 2 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    paddingHorizontal: 18,
    borderRadius: R.md,
    borderWidth: 1.5,
  },
  btnText: { fontSize: 15, fontWeight: "700" },
  label: { fontSize: 13, fontWeight: "600", color: C.text, marginBottom: 6 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAF9",
    borderRadius: R.md,
    borderWidth: 1.5,
    borderColor: C.border,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: { flex: 1, minHeight: 48, fontSize: 15, color: C.text, outlineStyle: "none" } as any,
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, ...shadow },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  badgeText: { fontSize: 12, fontWeight: "700" },
  empty: { alignItems: "center", padding: 32 },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: C.text, textAlign: "center" },
  emptyHint: { fontSize: 13, color: C.textMuted, textAlign: "center", marginTop: 6, lineHeight: 19 },
  fieldError: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 6 },
  fieldErrorText: { color: C.danger, fontSize: 12, flex: 1 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.dangerSoft,
    padding: 10,
    borderRadius: R.sm,
    marginBottom: 14,
  },
  errorText: { color: C.danger, fontSize: 13, flex: 1 },
  menuRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: 16 },
  menuDivider: { borderBottomWidth: 1, borderBottomColor: C.border },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  menuLabel: { flex: 1, fontSize: 15, color: C.text, fontWeight: "500" },
});
