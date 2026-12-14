import React from "react";
import { ScrollView, View } from "react-native";
import { C } from "@/constants/ui";
import { useLanguage } from "@/contexts/LanguageContext";
import { ScreenHeader } from "@/components/ui-kit";
import { Accordion, AccordionItem } from "@/components/Accordion";

const CONTENT: Record<"id" | "en", AccordionItem[]> = {
  id: [
    {
      icon: "eco",
      title: "Apa itu Green Space?",
      body: "Green Space adalah aplikasi edukasi dan pelaporan lingkungan. Aplikasi ini menyediakan berita lingkungan, jurnal ilmiah, panduan perilaku ramah lingkungan, serta fitur pelaporan kondisi lingkungan melalui foto.",
    },
    {
      icon: "article",
      title: "Berita Lingkungan",
      body: "Di Beranda, Anda dapat membaca berita lingkungan terbaru dari Mongabay Indonesia. Tarik layar ke bawah untuk memuat ulang, dan ketuk berita untuk membaca artikel lengkap.",
    },
    {
      icon: "menu-book",
      title: "Cara Menggunakan E-Jurnal",
      body: "Buka menu E-Jurnal, ketik topik (misalnya “climate change”) lalu tekan tombol cari, atau pilih salah satu topik cepat. Gulir ke bawah untuk memuat lebih banyak hasil. Ketuk jurnal untuk membuka halaman aslinya (DOI).",
    },
    {
      icon: "photo-camera",
      title: "Cara Membuat Laporan",
      body: "1. Buka tab Kamera di tengah bawah.\n2. Ambil foto atau pilih dari galeri.\n3. Isi judul, pilih kategori, dan tulis deskripsi.\n4. Lokasi diambil otomatis (izinkan akses lokasi).\n5. Tekan “Kirim Laporan”.",
    },
    {
      icon: "verified",
      title: "Status & Ringkasan Laporan",
      body: "Menu Status menampilkan setiap laporan beserta status verifikasinya (Menunggu, Disetujui, Ditolak). Menu Laporan menampilkan statistik per status dan per kategori. Ketuk laporan untuk melihat detail, membuka lokasi di peta, atau menghapusnya.",
    },
    {
      icon: "recycling",
      title: "Perilaku Ramah Lingkungan",
      body: "• Kurangi plastik sekali pakai: bawa tas, botol, dan wadah sendiri.\n• Pilah sampah organik dan anorganik.\n• Hemat listrik dan air.\n• Gunakan transportasi umum, sepeda, atau berjalan kaki.\n• Tanam pohon dan rawat ruang hijau di sekitar Anda.",
    },
  ],
  en: [
    {
      icon: "eco",
      title: "What is Green Space?",
      body: "Green Space is an environmental education and reporting app. It provides environmental news, scientific journals, eco-friendly behaviour guides, and lets you report environmental conditions with photos.",
    },
    {
      icon: "article",
      title: "Environmental News",
      body: "On Home you can read the latest environmental news from Mongabay Indonesia. Pull down to refresh, and tap a story to read the full article.",
    },
    {
      icon: "menu-book",
      title: "Using the E-Journal",
      body: "Open E-Journal, type a topic (e.g. “climate change”) and press search, or tap a quick topic. Scroll down to load more results. Tap a journal to open its original page (DOI).",
    },
    {
      icon: "photo-camera",
      title: "Creating a Report",
      body: "1. Open the Camera tab in the bottom centre.\n2. Take a photo or choose one from the gallery.\n3. Fill in the title, pick a category and write a description.\n4. Location is captured automatically (allow location access).\n5. Press “Submit Report”.",
    },
    {
      icon: "verified",
      title: "Status & Report Summary",
      body: "Status lists each report with its verification state (Pending, Approved, Rejected). Reports shows statistics by status and category. Tap a report to see details, open its location in maps, or delete it.",
    },
    {
      icon: "recycling",
      title: "Eco-friendly Habits",
      body: "• Cut single-use plastic: bring your own bag, bottle and container.\n• Separate organic and inorganic waste.\n• Save electricity and water.\n• Use public transport, cycle or walk.\n• Plant trees and care for green spaces near you.",
    },
  ],
};

export default function GuidebookScreen() {
  const { t, language } = useLanguage();
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <ScreenHeader title={t("guidebook")} subtitle={t("guidebookSubtitle")} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Accordion items={CONTENT[language]} />
      </ScrollView>
    </View>
  );
}
