import React, { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { C } from "@/constants/ui";
import { useAuth } from "@/contexts/AuthContext";
import { TKey, useLanguage } from "@/contexts/LanguageContext";
import { Button, Card, ErrorText, Field, ScreenHeader } from "@/components/ui-kit";
import { notify } from "@/lib/dialog";

export default function ChangePasswordScreen() {
  const { t } = useLanguage();
  const { changePassword } = useAuth();
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<TKey | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    setError(null);
    if (newPw !== confirm) return setError("errPasswordMatch");
    setSaving(true);
    const res = await changePassword(oldPw, newPw);
    setSaving(false);
    if (!res.ok) return setError(res.error);
    notify(t("success"), t("passwordChanged"));
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("changePassword")} subtitle={t("accountSecurity")} />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Card>
          <ErrorText>{error && error !== "errPasswordMatch" && error !== "errWrongPassword" && error !== "errPasswordShort" ? t(error) : null}</ErrorText>
          <Field label={t("oldPassword")} icon="lock-outline" value={oldPw} onChangeText={setOldPw} secure error={error === "errWrongPassword" ? t(error) : null} />
          <Field label={t("newPassword")} icon="lock-reset" value={newPw} onChangeText={setNewPw} secure error={error === "errPasswordShort" ? t(error) : null} />
          <Field label={t("confirmPassword")} icon="lock-reset" value={confirm} onChangeText={setConfirm} secure error={error === "errPasswordMatch" ? t(error) : null} onSubmitEditing={submit} />
          <Button title={t("save")} icon="check" onPress={submit} loading={saving} style={{ marginTop: 6 }} />
        </Card>
      </ScrollView>
    </View>
  );
}
