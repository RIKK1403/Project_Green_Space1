import React, { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View } from "react-native";
import { C, R, shadow } from "@/constants/ui";

/** Placeholder berdenyut untuk kartu berita selama memuat. Diam bila "kurangi gerakan" aktif. */
export function NewsSkeleton({ count = 4 }: { count?: number }) {
  const pulse = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 0.55, duration: 700, useNativeDriver: true }),
        ])
      );
      loop.start();
    });
    return () => loop?.stop();
  }, [pulse]);

  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <Animated.View key={i} style={[styles.card, { opacity: pulse }]}>
          <View style={styles.img} />
          <View style={{ flex: 1, gap: 8 }}>
            <View style={[styles.line, { width: "90%" }]} />
            <View style={[styles.line, { width: "70%" }]} />
            <View style={[styles.line, { width: "40%", height: 10 }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: C.card,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: R.lg,
    padding: 12,
    ...shadow,
  },
  img: { width: 92, height: 92, borderRadius: R.md, backgroundColor: C.border },
  line: { height: 14, borderRadius: 7, backgroundColor: C.border },
});
