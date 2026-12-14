import React, { useState } from "react";
import { Text, View } from "react-native";
import { Checkbox } from "expo-checkbox";
import { Link } from "expo-router";
import { AuthShell, authStyles as s } from "@/components/AuthShell";
import { Button, ErrorText, Field } from "@/components/ui-kit";
import { useAuth } from "@/contexts/AuthContext";
import { TKey, useLanguage } from "@/contexts/LanguageContext";
import { C } from "@/constants/ui";

export default function LoginScreen() {
  const { t } = useLanguage();
  const { login, loginAsGuest } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState<TKey | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError(null);
    setLoading(true);
    const res = await login(email, password, keep);
    setLoading(false);
    if (!res.ok) setError(res.error);
    // Navigasi ke beranda ditangani otomatis oleh AuthGate di _layout.tsx
  };

  return (
    <AuthShell title={t("signInTitle")}>
      <ErrorText>{error && error !== "errEmail" ? t(error) : null}</ErrorText>
      <Field
        label={t("email")}
        icon="mail-outline"
        placeholder="nama@email.com"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        error={error === "errEmail" ? t("errEmail") : null}
      />
      <Field
        label={t("password")}
        icon="lock-outline"
        placeholder="••••••"
        value={password}
        onChangeText={setPassword}
        secure
        onSubmitEditing={handleLogin}
        returnKeyType="go"
      />
      <View style={s.row}>
        <Checkbox value={keep} onValueChange={setKeep} color={keep ? C.primary : undefined} />
        <Text style={s.rowText} onPress={() => setKeep(!keep)}>{t("keepSignedIn")}</Text>
      </View>

      <Button title={t("signIn")} icon="login" onPress={handleLogin} loading={loading} />

      <View style={s.divider}>
        <View style={s.line} />
        <Text style={s.or}>{t("or")}</Text>
        <View style={s.line} />
      </View>

      <Button title={t("continueGuest")} icon="person-outline" variant="outline" onPress={loginAsGuest} />

      <View style={s.footer}>
        <Text style={s.footerText}>{t("noAccount")}</Text>
        <Link href="/register" replace>
          <Text style={s.link}>{t("signUp")}</Text>
        </Link>
      </View>
    </AuthShell>
  );
}
