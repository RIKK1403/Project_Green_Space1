import React from "react";
import { ScrollView, View } from "react-native";
import { C } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { ScreenHeader } from "@/components/ui-kit";
import { Accordion, AccordionItem } from "@/components/Accordion";

const FAQ: Record<"id" | "en", AccordionItem[]> = {
  id: [
    {
      icon: "photo-camera",
      title: "Kamera tidak bisa dibuka",
      body: "Pastikan Anda telah memberi izin kamera untuk aplikasi di Pengaturan perangkat. Anda juga dapat memilih foto dari galeri.",
    },
    {
      icon: "location-off",
      title: "Lokasi tidak terdeteksi",
      body: "Aktifkan GPS dan izinkan akses lokasi. Ketuk kotak lokasi pada formulir laporan untuk mencoba lagi. Laporan tetap bisa dikirim tanpa lokasi.",
    },
    {
      icon: "hourglass-empty",
      title: "Kenapa laporan saya masih “Menunggu”?",
      body: "Setiap laporan perlu diverifikasi oleh tim sebelum disetujui atau ditolak. Status akan berubah setelah proses verifikasi selesai.",
    },
    {
      icon: "wifi-off",
      title: "Berita atau jurnal tidak muncul",
      body: "Fitur berita dan e-jurnal membutuhkan koneksi internet. Periksa koneksi Anda lalu tarik layar ke bawah atau tekan “Coba lagi”.",
    },
    {
      icon: "lock-outline",
      title: "Lupa kata sandi",
      body: "Akun disimpan secara lokal di perangkat ini, sehingga kata sandi belum dapat dipulihkan. Silakan buat akun baru bila lupa kata sandi.",
    },
  ],
  en: [
    {
      icon: "photo-camera",
      title: "The camera won't open",
      body: "Make sure the app has camera permission in your device settings. You can also pick a photo from the gallery.",
    },
    {
      icon: "location-off",
      title: "Location is not detected",
      body: "Turn on GPS and allow location access. Tap the location box on the report form to try again. Reports can still be sent without a location.",
    },
    {
      icon: "hourglass-empty",
      title: "Why is my report still “Pending”?",
      body: "Each report must be verified by the team before it is approved or rejected. The status changes once verification is done.",
    },
    {
      icon: "wifi-off",
      title: "News or journals don't show up",
      body: "News and e-journal need an internet connection. Check your connection, then pull down to refresh or press “Try again”.",
    },
    {
      icon: "lock-outline",
      title: "Forgot password",
      body: "Accounts are stored locally on this device, so passwords cannot be recovered yet. Please create a new account if you forget it.",
    },
  ],
};

export default function HelpScreen() {
  const { t, language } = useLanguage();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("helpCenter")} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Accordion items={FAQ[language]} initialOpen={null} />
      </ScrollView>
    </View>
  );
}
