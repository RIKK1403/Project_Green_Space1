import React, { useState } from "react";
import { Text, View } from "react-native";
import { Link } from "expo-router";
import { AuthShell, authStyles as s } from "@/components/AuthShell";
import { Button, ErrorText, Field } from "@/components/ui-kit";
import { useAuth } from "@/contexts/AuthContext";
import { TKey, useLanguage } from "@/contexts/LanguageContext";

const FIELD_ERR: TKey[] = ["errEmail", "errEmailUsed", "errPasswordShort", "errPasswordMatch"];

export default function RegisterScreen() {
  const { t } = useLanguage();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState<TKey | null>(null);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleRegister = async () => {
    setError(null);
    if (form.password !== form.confirm) return setError("errPasswordMatch");
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (!res.ok) setError(res.error);
  };

  return (
    <AuthShell title={t("signUpTitle")}>
      <ErrorText>{error && !FIELD_ERR.includes(error) ? t(error) : null}</ErrorText>
      <Field label={t("fullName")} icon="person-outline" value={form.name} onChangeText={set("name")} autoComplete="name" />
      <Field
        label={t("email")}
        icon="mail-outline"
        placeholder="nama@email.com"
        value={form.email}
        onChangeText={set("email")}
        autoCapitalize="none"
        keyboardType="email-address"
        error={error === "errEmail" || error === "errEmailUsed" ? t(error) : null}
      />
      <Field label={t("phone")} icon="phone" placeholder="08xxxxxxxxxx" value={form.phone} onChangeText={set("phone")} keyboardType="phone-pad" />
      <Field label={t("password")} icon="lock-outline" value={form.password} onChangeText={set("password")} secure error={error === "errPasswordShort" ? t(error) : null} />
      <Field
        label={t("confirmPassword")}
        icon="lock-outline"
        value={form.confirm}
        onChangeText={set("confirm")}
        secure
        error={error === "errPasswordMatch" ? t(error) : null}
        onSubmitEditing={handleRegister}
      />
      <Button title={t("signUp")} icon="person-add" onPress={handleRegister} loading={loading} style={{ marginTop: 6 }} />
      <View style={s.footer}>
        <Text style={s.footerText}>{t("haveAccount")}</Text>
        <Link href="/login" replace>
          <Text style={s.link}>{t("signIn")}</Text>
        </Link>
      </View>
    </AuthShell>
  );
}
