import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { C, R, shadow } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button, EmptyState, ScreenHeader } from "@/components/ui-kit";

type Journal = {
  id: string;
  title: string;
  authors: string;
  year?: number;
  venue?: string;
  abstract?: string;
  url: string;
  cited: number;
  oa: boolean;
};

const TOPICS = ["climate change", "deforestation Indonesia", "plastic waste", "renewable energy", "urban green space", "biodiversity"];
const PER_PAGE = 20;

/** OpenAlex menyimpan abstrak sebagai inverted index: { kata: [posisi, ...] } */
function rebuildAbstract(inv?: Record<string, number[]> | null) {
  if (!inv) return undefined;
  const words: string[] = [];
  for (const [w, positions] of Object.entries(inv)) for (const p of positions) words[p] = w;
  return words.filter(Boolean).join(" ");
}

function mapWork(w: any): Journal {
  const authors: string[] = (w.authorships || []).map((a: any) => a.author?.display_name).filter(Boolean);
  return {
    id: w.id,
    title: w.display_name || w.title || "-",
    authors: authors.length > 3 ? `${authors.slice(0, 3).join(", ")} et al.` : authors.join(", "),
    year: w.publication_year,
    venue: w.primary_location?.source?.display_name,
    abstract: rebuildAbstract(w.abstract_inverted_index),
    url: w.doi || w.primary_location?.landing_page_url || w.open_access?.oa_url || w.id,
    cited: w.cited_by_count || 0,
    oa: !!w.open_access?.is_oa,
  };
}

export default function EJournalScreen() {
  const { t } = useLanguage();
  const [query, setQuery] = useState("climate change");
  const [items, setItems] = useState<Journal[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const activeQuery = useRef(query);

  const fetchPage = useCallback(async (q: string, p: number) => {
    const url =
      `https://api.openalex.org/works?search=${encodeURIComponent(q)}` +
      `&per-page=${PER_PAGE}&page=${p}&sort=relevance_score:desc`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    const list: Journal[] = (data.results || []).map(mapWork);
    return { list, total: data.meta?.count ?? 0 };
  }, []);

  const search = useCallback(
    async (q: string) => {
      const term = q.trim();
      if (!term) return;
      activeQuery.current = term;
      setLoading(true);
      setError(false);
      try {
        const { list, total } = await fetchPage(term, 1);
        if (activeQuery.current !== term) return;
        setItems(list);
        setPage(1);
        setHasMore(list.length < total);
      } catch {
        setError(true);
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [fetchPage]
  );

  const loadMore = async () => {
    if (loading || loadingMore || !hasMore || error) return;
    setLoadingMore(true);
    try {
      const next = page + 1;
      const { list, total } = await fetchPage(activeQuery.current, next);
      setItems((prev) => {
        const seen = new Set(prev.map((i) => i.id));
        const merged = [...prev, ...list.filter((i) => !seen.has(i.id))];
        setHasMore(list.length > 0 && merged.length < total);
        return merged;
      });
      setPage(next);
    } catch {
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    search(query);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("ejournal")} subtitle={t("ejournalSubtitle")} />

      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={22} color={C.textFaint} />
        <TextInput
          style={styles.searchInput}
          placeholder={t("searchJournalPh")}
          placeholderTextColor={C.textFaint}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => search(query)}
          returnKeyType="search"
        />
        {query ? (
          <Pressable onPress={() => setQuery("")} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
            <MaterialIcons name="close" size={20} color={C.textFaint} />
          </Pressable>
        ) : null}
        <Pressable style={styles.searchBtn} onPress={() => search(query)} accessibilityLabel="Search">
          <MaterialIcons name="arrow-forward" size={20} color={C.white} />
        </Pressable>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.topics}>
          {TOPICS.map((tp) => (
            <Pressable
              key={tp}
              style={({ pressed }) => [styles.topic, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              onPress={() => {
                setQuery(tp);
                search(tp);
              }}
            >
              <Text style={styles.topicText}>{tp}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={loading ? [] : items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 40, flexGrow: 1 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          loading ? (
            <View style={{ alignItems: "center", padding: 32 }}>
              <ActivityIndicator size="large" color={C.primary} />
              <Text style={{ color: C.textMuted, marginTop: 12 }}>{t("searching")}</Text>
            </View>
          ) : error ? (
            <View>
              <EmptyState icon="wifi-off" title={t("journalError")} />
              <Button title={t("retry")} icon="refresh" variant="outline" onPress={() => search(query)} />
            </View>
          ) : (
            <EmptyState icon="search-off" title={t("journalEmpty")} />
          )
        }
        ListFooterComponent={loadingMore ? <ActivityIndicator color={C.primary} style={{ margin: 16 }} /> : null}
        renderItem={({ item }) => (
          <Pressable style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]} onPress={() => Linking.openURL(item.url)}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.author} numberOfLines={1}>{item.authors || t("unknownAuthor")}</Text>
            <Text style={styles.meta} numberOfLines={1}>
              {item.year ?? "-"} • {item.venue || t("unknownJournal")}
            </Text>
            <Text style={styles.desc} numberOfLines={4}>{item.abstract || t("noAbstract")}</Text>
            <View style={styles.footer}>
              <View style={styles.pill}>
                <MaterialIcons name="format-quote" size={14} color={C.textMuted} />
                <Text style={styles.pillText}>{item.cited} {t("citations")}</Text>
              </View>
              {item.oa ? (
                <View style={[styles.pill, { backgroundColor: C.primarySoft }]}>
                  <MaterialIcons name="lock-open" size={14} color={C.primaryDark} />
                  <Text style={[styles.pillText, { color: C.primaryDark }]}>{t("openAccess")}</Text>
                </View>
              ) : null}
              <MaterialIcons name="open-in-new" size={18} color={C.primary} style={{ marginLeft: "auto" }} />
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: C.card,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: R.lg,
    paddingLeft: 12,
    paddingRight: 6,
    height: 54,
    ...shadow,
  },
  searchInput: { flex: 1, fontSize: 15, color: C.text, height: "100%", outlineStyle: "none" } as any,
  searchBtn: {
    width: 42,
    height: 42,
    borderRadius: R.md,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  topics: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  topic: {
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: C.primarySoft,
  },
  topicText: { fontSize: 13, color: C.primaryDark, fontWeight: "600" },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 16, marginBottom: 12, ...shadow },
  title: { fontSize: 15, fontWeight: "700", color: C.text, lineHeight: 21 },
  author: { fontSize: 12, color: C.primary, fontStyle: "italic", marginTop: 6 },
  meta: { fontSize: 12, color: C.textFaint, marginTop: 2 },
  desc: { fontSize: 13, color: C.textMuted, lineHeight: 19, marginTop: 8 },
  footer: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 12 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.bg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillText: { fontSize: 12, color: C.textMuted, fontWeight: "600" },
});
