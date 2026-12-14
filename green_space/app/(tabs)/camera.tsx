import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { C, R, shadow } from "@/constants/ui";
import { TKey, useLanguage } from "@/contexts/LanguageContext";
import { CATEGORIES, NewReport, useReports } from "@/contexts/ReportsContext";
import { Button, Card, ErrorText, Field, IconName, ScreenHeader } from "@/components/ui-kit";
import { notify } from "@/lib/dialog";

type Loc = NonNullable<NewReport["location"]>;

const PICK_OPTS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsEditing: Platform.OS !== "web",
  aspect: [4, 3],
  quality: 0.6,
  base64: Platform.OS === "web",
};

export default function CameraScreen() {
  const { t } = useLanguage();
  const { addReport } = useReports();
  const [image, setImage] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("waste");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState<Loc | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<TKey | null>(null);
  const [error, setError] = useState<TKey | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const getLocation = async () => {
    setLocError(null);
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocError("locationDenied");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      let address: string | undefined;
      try {
        const [geo] = await Location.reverseGeocodeAsync({ latitude, longitude });
        if (geo) {
          address = [geo.street ?? geo.name, geo.district, geo.city ?? geo.subregion, geo.region]
            .filter(Boolean)
            .join(", ");
        }
      } catch {
        // reverse geocode tidak tersedia di web — cukup pakai koordinat
      }
      setLocation({ latitude, longitude, address: address || undefined });
    } catch {
      setLocError("locationFailed");
    } finally {
      setLocating(false);
    }
  };

  const onPicked = (result: ImagePicker.ImagePickerResult) => {
    const asset = result.canceled ? undefined : result.assets?.[0];
    if (!asset) return;
    // Di web, uri berupa blob: sementara — simpan sebagai data URI agar tetap ada setelah reload.
    setImage(
      Platform.OS === "web" && asset.base64 && !asset.uri.startsWith("data:")
        ? `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}`
        : asset.uri
    );
    setError(null);
    if (!location) getLocation();
  };

  const openCamera = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") return notify(t("camera"), t("permCamera"));
    }
    onPicked(await ImagePicker.launchCameraAsync({ ...PICK_OPTS }));
  };

  const pickImage = async () => {
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") return notify(t("chooseGallery"), t("permGallery"));
    }
    onPicked(await ImagePicker.launchImageLibraryAsync({ ...PICK_OPTS }));
  };

  const reset = () => {
    setImage(null);
    setTitle("");
    setCategory("waste");
    setDescription("");
    setLocation(null);
    setError(null);
    setLocError(null);
  };

  const submit = async () => {
    if (!image) return setError("errPhoto");
    if (!title.trim()) return setError("errTitle");
    setSubmitting(true);
    try {
      const report = await addReport({
        imageUri: image,
        title: title.trim(),
        category,
        description: description.trim(),
        location: location ?? undefined,
      });
      reset();
      notify(t("success"), t("reportSent"));
      router.push({ pathname: "/report/[id]", params: { id: report.id } });
    } catch {
      setError("error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("newReport")} subtitle={t("captureGreenMoments")} showBack={false} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {/* FOTO */}
          {image ? (
            <View style={styles.photoWrap}>
              <Image source={{ uri: image }} style={styles.photo} />
              <Pressable style={styles.removeBtn} onPress={() => setImage(null)} accessibilityLabel="Remove photo">
                <MaterialIcons name="close" size={20} color={C.white} />
              </Pressable>
            </View>
          ) : (
            <Pressable style={({ pressed }) => [styles.placeholder, pressed && { opacity: 0.8 }]} onPress={openCamera} accessibilityRole="button" accessibilityLabel={t("takePhoto")}>
              <MaterialIcons name="add-a-photo" size={48} color={C.primary} />
              <Text style={styles.placeholderText}>{t("noImage")}</Text>
            </Pressable>
          )}

          {error === "errPhoto" ? (
            <Text style={styles.photoError} accessibilityLiveRegion="polite">{t("errPhoto")}</Text>
          ) : null}
          <View style={styles.row}>
            <Button title={t("takePhoto")} icon="photo-camera" onPress={openCamera} style={{ flex: 1 }} />
            <Button title={t("chooseGallery")} icon="photo-library" variant="outline" onPress={pickImage} style={{ flex: 1 }} />
          </View>

          <Card style={{ marginTop: 16 }}>
            <ErrorText>{error && error !== "errTitle" && error !== "errPhoto" ? t(error) : null}</ErrorText>
            <Field
              label={t("reportTitle")}
              placeholder={t("reportTitlePh")}
              value={title}
              onChangeText={(v) => {
                setTitle(v);
                if (error === "errTitle") setError(null);
              }}
              maxLength={80}
              error={error === "errTitle" ? t("errTitle") : null}
            />

            <Text style={styles.label}>{t("category")}</Text>
            <View style={styles.chips}>
              {CATEGORIES.map((c) => {
                const active = c.key === category;
                return (
                  <Pressable
                    key={c.key}
                    onPress={() => setCategory(c.key)}
                    style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && { opacity: 0.8 }]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                  >
                    <MaterialIcons name={c.icon as IconName} size={16} color={active ? C.white : C.primary} />
                    <Text style={[styles.chipText, active && { color: C.white }]}>{t(c.label)}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Field
              label={t("description")}
              placeholder={t("descriptionPh")}
              value={description}
              onChangeText={setDescription}
              multiline
              maxLength={500}
            />

            <Text style={styles.label}>{t("location")}</Text>
            <Pressable style={styles.locBox} onPress={getLocation} disabled={locating} accessibilityRole="button" accessibilityLabel={t("getLocation")}>
              {locating ? (
                <ActivityIndicator color={C.primary} />
              ) : (
                <MaterialIcons name={location ? "location-on" : "my-location"} size={22} color={C.primary} />
              )}
              <Text style={styles.locText} numberOfLines={2}>
                {locating
                  ? t("locating")
                  : location
                  ? location.address || `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`
                  : t("getLocation")}
              </Text>
              {location && !locating ? <MaterialIcons name="refresh" size={20} color={C.textFaint} /> : null}
            </Pressable>
            {locError ? <Text style={styles.locError}>{t(locError)}</Text> : null}

            <Button title={t("submitReport")} icon="send" onPress={submit} loading={submitting} style={{ marginTop: 18 }} />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16, paddingBottom: 40 },
  photoWrap: { borderRadius: R.lg, overflow: "hidden", ...shadow },
  photo: { width: "100%", height: 260, backgroundColor: C.border },
  removeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholder: {
    height: 260,
    borderRadius: R.lg,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: C.accent,
    backgroundColor: C.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: { color: C.primaryDark, marginTop: 8, fontWeight: "600" },
  row: { flexDirection: "row", gap: 10, marginTop: 12 },
  label: { fontSize: 13, fontWeight: "600", color: C.text, marginBottom: 8 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.accent,
    backgroundColor: C.white,
  },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: C.primaryDark },
  locBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: R.md,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: "#F8FAF9",
  },
  locText: { flex: 1, color: C.text, fontSize: 14 },
  photoError: { color: C.danger, fontSize: 13, marginTop: 8, fontWeight: "600" },
  locError: { color: C.danger, fontSize: 12, marginTop: 6 },
});
