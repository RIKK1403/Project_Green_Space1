import React, { useState } from "react";
import { LayoutAnimation, Platform, Pressable, StyleSheet, Text, UIManager, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { C, R, shadow } from "@/constants/ui";
import type { IconName } from "./ui-kit";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export type AccordionItem = { icon: IconName; title: string; body: string };

export function Accordion({ items, initialOpen = 0 }: { items: AccordionItem[]; initialOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(initialOpen);
  return (
    <View style={{ gap: 12 }}>
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <View key={i} style={styles.card}>
            <Pressable
              style={styles.head}
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setOpen(isOpen ? null : i);
              }}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
            >
              <View style={styles.icon}>
                <MaterialIcons name={it.icon} size={20} color={C.primary} />
              </View>
              <Text style={styles.title}>{it.title}</Text>
              <MaterialIcons name={isOpen ? "expand-less" : "expand-more"} size={24} color={C.textFaint} />
            </Pressable>
            {isOpen ? <Text style={styles.body}>{it.body}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, overflow: "hidden", ...shadow },
  head: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1, fontSize: 15, fontWeight: "700", color: C.text },
  body: { paddingHorizontal: 16, paddingBottom: 16, fontSize: 14, color: C.textMuted, lineHeight: 21 },
});
