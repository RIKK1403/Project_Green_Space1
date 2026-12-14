import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, router, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ReportsProvider } from "@/contexts/ReportsContext";
import { C, MAX_W } from "@/constants/ui";

const PUBLIC_ROUTES = ["login", "register"];

function AuthGate() {
  const { user, ready } = useAuth();
  const segments = useSegments();

  useEffect(() => {
    if (!ready) return;
    const first = segments[0] as string | undefined;
    const inPublic = !!first && PUBLIC_ROUTES.includes(first);
    if (!user && !inPublic) router.replace("/login");
    else if (user && (inPublic || !first)) router.replace("/(tabs)");
  }, [user, ready, segments]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: C.bg }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#E4ECE7" }}>
      <View style={{ flex: 1, width: "100%", maxWidth: MAX_W, alignSelf: "center", backgroundColor: C.bg }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: "slide_from_right" }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login/index" options={{ animation: "fade" }} />
          <Stack.Screen name="register" />
          <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
        </Stack>
      </View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ReportsProvider>
          <StatusBar style="light" />
          <AuthGate />
        </ReportsProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
