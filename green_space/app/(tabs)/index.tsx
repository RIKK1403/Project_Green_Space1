import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { router, Href } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, R, shadow } from "@/constants/ui";
import { useAuth } from "@/contexts/AuthContext";
import { TKey, useLanguage } from "@/contexts/LanguageContext";
import { useReports } from "@/contexts/ReportsContext";
import { Button, EmptyState, IconName } from "@/components/ui-kit";
import { NewsSkeleton } from "@/components/Skeleton";

type News = { title: string; link: string; pubDate: string; thumbnail?: string; image?: string; description: string };

const FEED = "https://api.rss2json.com/v1/api.json?rss_url=" + encodeURIComponent("https://www.mongabay.co.id/feed/");

const MENU: { label: TKey; icon: IconName; href: Href; color: string }[] = [
  { label: "ejournal", icon: "menu-book", href: "/ejournal", color: C.primary },
  { label: "guidebook", icon: "auto-stories", href: "/guidebook", color: "#2E86DE" },
  { label: "status", icon: "verified", href: "/report-status", color: "#B26B00" },
  { label: "reports", icon: "insert-chart", href: "/reports", color: "#8E44AD" },
];

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;|&#039;|&#39;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&hellip;|&#8230;/g, "…")
    .replace(/\s+/g, " ")
    .trim();

const firstImg = (html: string) => html.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { reports } = useReports();
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(false);

  const fetchNews = useCallback(async () => {
    try {
      setError(false);
      const res = await fetch(FEED);
      const data = await res.json();
      if (data.status !== "ok") throw new Error(data.message);
      setNews(
        (data.items || []).map((it: any) => ({
          title: decode(it.title || ""),
          link: it.link,
          pubDate: it.pubDate,
          image: it.thumbnail || it.enclosure?.link || firstImg(it.content || it.description || ""),
          description: decode(it.description || ""),
        }))
      );
    } catch (e) {
      console.warn("Gagal ambil berita:", e);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const pending = reports.filter((r) => r.status === "pending").length;
  const approved = reports.filter((r) => r.status === "approved").length;
  const name = user?.isGuest ? t("guestName") : user?.name?.split(" ")[0];

  const header = (
    <View>
      <View style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <View style={styles.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello} numberOfLines={1}>{t("hello")}, {name}</Text>
            <Text style={styles.brand}>{t("appName")}</Text>
          </View>
          <Pressable style={styles.avatar} onPress={() => router.push("/explore")} accessibilityRole="button" accessibilityLabel={t("settings")}>
            {user?.avatar ? (
              <Image source={{ uri: user.avatar }} style={styles.avatarImg} />
            ) : (
              <MaterialIcons name="person" size={26} color={C.primary} />
            )}
          </Pressable>
        </View>

        <Pressable style={({ pressed }) => [styles.impact, pressed && { opacity: 0.85 }]} onPress={() => router.push("/reports")} accessibilityRole="button">
          <MaterialIcons name="eco" size={28} color={C.white} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.impactLabel}>{t("myImpact")}</Text>
            <Text style={styles.impactValue}>
              {reports.length} {t("reportsSent")}
            </Text>
          </View>
          <View style={styles.impactPill}>
            <MaterialIcons name="check-circle" size={14} color={C.primaryDark} />
            <Text style={styles.impactPillText}>{approved}</Text>
            <MaterialIcons name="schedule" size={14} color={C.warning} style={{ marginLeft: 6 }} />
            <Text style={styles.impactPillText}>{pending}</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.menu}>
        {MENU.map((m) => (
          <Pressable
            key={m.label}
            style={({ pressed }) => [styles.menuItem, pressed && { opacity: 0.7 }]}
            onPress={() => router.push(m.href)}
            accessibilityRole="button"
          >
            <View style={[styles.menuIcon, { backgroundColor: m.color + "1A" }]}>
              <MaterialIcons name={m.icon} size={26} color={m.color} />
            </View>
            <Text style={styles.menuLabel} numberOfLines={1}>{t(m.label)}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionTitle}>{t("newsTitle")}</Text>
        <Text style={styles.sectionSub}>{t("newsSource")}</Text>
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: C.bg }}
      data={loading || error ? [] : news}
      keyExtractor={(it, i) => it.link || String(i)}
      ListHeaderComponent={header}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchNews();
          }}
          colors={[C.primary]}
          tintColor={C.primary}
        />
      }
      ListEmptyComponent={
        loading ? (
          <NewsSkeleton />
        ) : error ? (
          <View style={{ paddingHorizontal: 16 }}>
            <EmptyState icon="wifi-off" title={t("newsError")} />
            <Button title={t("retry")} icon="refresh" variant="outline" onPress={() => { setLoading(true); fetchNews(); }} />
          </View>
        ) : (
          <EmptyState icon="article" title={t("newsEmpty")} />
        )
      }
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.news, pressed && { opacity: 0.85 }]}
          onPress={() => item.link && Linking.openURL(item.link)}
        >
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.newsImg} />
          ) : (
            <View style={[styles.newsImg, styles.newsImgFallback]}>
              <MaterialIcons name="eco" size={30} color={C.primary} />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.newsTitle} numberOfLines={3}>{item.title}</Text>
            <Text style={styles.newsDesc} numberOfLines={2}>{item.description}</Text>
            {item.pubDate ? (
              <Text style={styles.newsDate}>
                {new Date(item.pubDate.replace(" ", "T")).toLocaleDateString(language === "id" ? "id-ID" : "en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </Text>
            ) : null}
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingBottom: 56,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroRow: { flexDirection: "row", alignItems: "center" },
  hello: { color: "rgba(255,255,255,0.9)", fontSize: 14 },
  brand: { color: C.white, fontSize: 24, fontWeight: "800", letterSpacing: 2, marginTop: 2 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.white,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: { width: 46, height: 46 },
  impact: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: R.lg,
    padding: 14,
    marginTop: 18,
  },
  impactLabel: { color: "rgba(255,255,255,0.85)", fontSize: 12 },
  impactValue: { color: C.white, fontSize: 17, fontWeight: "700", marginTop: 2 },
  impactPill: { flexDirection: "row", alignItems: "center", gap: 3, backgroundColor: C.white, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  impactPillText: { color: C.primaryDark, fontSize: 12, fontWeight: "700" },
  menu: {
    flexDirection: "row",
    backgroundColor: C.card,
    marginHorizontal: 16,
    marginTop: -36,
    borderRadius: R.lg,
    paddingVertical: 16,
    ...shadow,
  },
  menuItem: { flex: 1, alignItems: "center", minHeight: 44 },
  menuIcon: { width: 54, height: 54, borderRadius: 16, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  menuLabel: { fontSize: 13, color: C.text, fontWeight: "600" },
  sectionHead: { paddingHorizontal: 20, marginTop: 24, marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: C.text },
  sectionSub: { fontSize: 12, color: C.textMuted, marginTop: 2 },
  muted: { color: C.textMuted, marginTop: 12 },
  news: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: C.card,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: R.lg,
    padding: 12,
    ...shadow,
  },
  newsImg: { width: 92, height: 92, borderRadius: R.md, backgroundColor: C.primarySoft },
  newsImgFallback: { alignItems: "center", justifyContent: "center" },
  newsTitle: { fontSize: 14, fontWeight: "700", color: C.text, lineHeight: 19 },
  newsDesc: { fontSize: 12, color: C.textMuted, marginTop: 4, lineHeight: 17 },
  newsDate: { fontSize: 12, color: C.textFaint, marginTop: 6 },
});
