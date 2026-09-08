import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, useWindowDimensions, Modal } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

export default function HomePage() {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const router = useRouter();
  const { t, i18n } = useTranslation();

  const [tip, setTip] = useState(null);
  const [showTip, setShowTip] = useState(false);

  const getLocalizedTips = () => [
    t("tips.blackSigatoka"),
    t("tips.bbTV"),
    t("tips.softRot"),
    t("tips.cleanPlanting"),
    t("tips.weevils"),
    t("tips.potassium"),
  ].filter(Boolean);

  useEffect(() => {
    const checkAndShowTip = async () => {
      const today = new Date().toDateString();
      const lastShown = await AsyncStorage.getItem("lastTipDate");

      if (lastShown !== today) {
        const tips = getLocalizedTips();
        const randomTip = tips[Math.floor(Math.random() * tips.length)] || t("tips.blackSigatoka");
        setTip(randomTip);
        setShowTip(true);
        await AsyncStorage.setItem("lastTipDate", today);
      }
    };

    checkAndShowTip();
  }, [i18n.language]); // re-run when language changes

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Modal visible={showTip} transparent={true} animationType="fade" onRequestClose={() => setShowTip(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>🌿 {t("dailyTip.title")}</Text>
            <Text style={styles.modalText}>{tip}</Text>
            <TouchableOpacity style={styles.closeButton} onPress={() => setShowTip(false)}>
              <Text style={styles.closeButtonText}>{t("dailyTip.close")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

     
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons
  name="leaf-outline" 
  size={28}
  color="#2563eb"
  style={styles.featureIcon}
/>
        </View>
        <Text style={styles.heroTitle}>{t("welcome")}</Text>
        <Text style={styles.heroSubtitle}>{t("subtitle")}</Text>
        <TouchableOpacity style={styles.startButton} onPress={() => router.push("/predict")}>
          <Text style={styles.startButtonText}>{t("startDetection")}</Text>
        </TouchableOpacity>
      </View>

      {/* Features */}
      <View style={[styles.features, isDesktop && styles.featuresDesktop]}>
        <View style={styles.featureCard}>
          <Feather name="camera" size={28} color="#2563eb" style={styles.featureIcon} />
          <Text style={styles.featureTitle}>{t("features.quick")}</Text>
          <Text style={styles.featureText}>{t("features.quickText")}</Text>
        </View>

        <View style={styles.featureCard}>
          <Feather name="clock" size={28} color="#7c3aed" style={styles.featureIcon} />
          <Text style={styles.featureTitle}>{t("features.history")}</Text>
          <Text style={styles.featureText}>{t("features.historyText")}</Text>
        </View>

        <View style={styles.featureCard}>
          <Feather name="book" size={28} color="#f59e0b" style={styles.featureIcon} />
          <Text style={styles.featureTitle}>{t("features.learn")}</Text>
          <Text style={styles.featureText}>{t("features.learnText")}</Text>
        </View>
      </View>

      {/* Impact */}
      <View style={styles.impactSection}>
        <Text style={styles.impactHeading}>{t("impact.heading")}</Text>
        <View style={styles.impactStats}>
          <View style={styles.impactItem}>
            <Text style={styles.impactValueGreen}>95%</Text>
            <Text style={styles.impactLabel}>{t("impact.accuracy")}</Text>
          </View>

          <View style={styles.impactItem}>
            <Text style={styles.impactValuePurple}>15</Text>
            <Text style={styles.impactLabel}>{t("impact.diseases")}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// (keep your styles as-is — same as you already have)
const styles = StyleSheet.create({
  container: { paddingVertical: 40, paddingHorizontal: 20, backgroundColor: "white", flexGrow: 1 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  modalContent: { backgroundColor: "white", padding: 20, borderRadius: 12, width: "80%", alignItems: "center" },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, color: "#065f46" },
  modalText: { fontSize: 16, color: "#374151", textAlign: "center", marginBottom: 20 },
  closeButton: { backgroundColor: "#065f46", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  closeButtonText: { color: "white", fontWeight: "600" },

  hero: { alignItems: "center", marginBottom: 40 },
  heroIcon: { backgroundColor: "#d1fae5", padding: 20, borderRadius: 50, marginBottom: 20 },
  heroTitle: { fontSize: 26, fontWeight: "bold", color: "#065f46", marginBottom: 10, textAlign: "center" },
  heroSubtitle: { fontSize: 16, color: "#4b5563", textAlign: "center", marginBottom: 20, lineHeight: 22, maxWidth: 600 },
  startButton: { backgroundColor: "#111827", paddingVertical: 12, paddingHorizontal: 25, borderRadius: 8 },
  startButtonText: { color: "white", fontWeight: "bold", fontSize: 16 },

  features: { marginBottom: 40 },
  featuresDesktop: { flexDirection: "row", justifyContent: "space-between" },
  featureCard: { backgroundColor: "#f9fafb", padding: 20, borderRadius: 12, marginBottom: 20, alignItems: "center", flex: 1, marginHorizontal: 5 },
  featureIcon: { marginBottom: 10 },
  featureTitle: { fontSize: 18, fontWeight: "600", marginBottom: 8, color: "#111827" },
  featureText: { fontSize: 14, color: "#4b5563", textAlign: "center" },

  impactSection: { backgroundColor: "#f3f4f6", padding: 30, borderRadius: 12, alignItems: "center" },
  impactHeading: { fontSize: 20, fontWeight: "bold", marginBottom: 20, color: "#111827" },
  impactStats: { flexDirection: "row", justifyContent: "space-around", width: "100%" },
  impactItem: { alignItems: "center", flex: 1 },
  impactValueGreen: { fontSize: 22, fontWeight: "bold", color: "#059669" },
  impactValuePurple: { fontSize: 22, fontWeight: "bold", color: "#7c3aed" },
  impactLabel: { fontSize: 14, color: "#4b5563", marginTop: 4, textAlign: "center" }
});
