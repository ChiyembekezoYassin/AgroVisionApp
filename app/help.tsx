import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useTranslation } from "react-i18next";

const { width } = Dimensions.get("window");
const isTablet = width > 768;

export default function Help() {
  const [expandedFAQ, setExpandedFAQ] = useState(null);
  const { t } = useTranslation();

  const toggleFAQ = (index) => {
    setExpandedFAQ(expandedFAQ === index ? null : index);
  };

  const faqData = [
    { question: t("help.faq.q1"), answer: t("help.faq.a1") },
    { question: t("help.faq.q2"), answer: t("help.faq.a2") },
    { question: t("help.faq.q3"), answer: t("help.faq.a3") },
    { question: t("help.faq.q4"), answer: t("help.faq.a4") },
    { question: t("help.faq.q5"), answer: t("help.faq.a5") },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t("help.title")}</Text>
          <Text style={styles.subtitle}>{t("help.subtitle")}</Text>
        </View>

        {/* Photography Tips Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>📸</Text>
            </View>
            <Text style={styles.sectionTitle}>{t("help.tips.title")}</Text>
          </View>

          <View style={styles.tipsGrid}>
            {/* Good Lighting */}
            <View style={[styles.tipCard, isTablet && styles.tipCardTablet]}>
              <View style={styles.tipHeader}>
                <View style={[styles.tipIcon, { backgroundColor: "#dbeafe" }]}>
                  <Text style={styles.tipIconText}>📷</Text>
                </View>
                <Text style={styles.tipTitle}>{t("help.tips.goodLighting.title")}</Text>
              </View>
              <Text style={styles.tipDescription}>
                {t("help.tips.goodLighting.desc")}
              </Text>
            </View>

            {/* Clear Focus */}
            <View style={[styles.tipCard, isTablet && styles.tipCardTablet]}>
              <View style={styles.tipHeader}>
                <View style={[styles.tipIcon, { backgroundColor: "#dcfce7" }]}>
                  <Text style={styles.tipIconText}>🔍</Text>
                </View>
                <Text style={styles.tipTitle}>{t("help.tips.clearFocus.title")}</Text>
              </View>
              <Text style={styles.tipDescription}>
                {t("help.tips.clearFocus.desc")}
              </Text>
            </View>

            {/* Show Symptoms */}
            <View style={[styles.tipCard, isTablet && styles.tipCardTablet]}>
              <View style={styles.tipHeader}>
                <View style={[styles.tipIcon, { backgroundColor: "#fef3c7" }]}>
                  <Text style={styles.tipIconText}>✓</Text>
                </View>
                <Text style={styles.tipTitle}>{t("help.tips.showSymptoms.title")}</Text>
              </View>
              <Text style={styles.tipDescription}>
                {t("help.tips.showSymptoms.desc")}
              </Text>
            </View>

            {/* Avoid Shadows */}
            <View style={[styles.tipCard, isTablet && styles.tipCardTablet]}>
              <View style={styles.tipHeader}>
                <View style={[styles.tipIcon, { backgroundColor: "#fce7f3" }]}>
                  <Text style={styles.tipIconText}>⚠️</Text>
                </View>
                <Text style={styles.tipTitle}>{t("help.tips.avoidShadows.title")}</Text>
              </View>
              <Text style={styles.tipDescription}>
                {t("help.tips.avoidShadows.desc")}
              </Text>
            </View>
          </View>
        </View>

        {/* Understanding Results Section */}
        <View style={styles.section}>
          <Text style={styles.resultsHeader}>{t("help.results.title")}</Text>

          {/* Confidence Scores */}
          <View style={styles.subsection}>
            <View style={styles.subsectionHeader}>
              <Text style={styles.subsectionTitle}>
                {t("help.results.confidence.title")}
              </Text>
              <View style={styles.importantBadge}>
                <Text style={styles.importantText}>{t("help.results.confidence.title")}</Text>
              </View>
            </View>

            <View style={styles.confidenceList}>
              <View style={styles.confidenceItem}>
                <Text style={styles.confidenceRange}>90-100%:</Text>
                <Text style={styles.confidenceLabel}>{t("help.results.confidence.veryHigh")}</Text>
              </View>
              <View style={styles.confidenceItem}>
                <Text style={styles.confidenceRange}>80-89%:</Text>
                <Text style={styles.confidenceLabel}>{t("help.results.confidence.high")}</Text>
              </View>
              <View style={styles.confidenceItem}>
                <Text style={styles.confidenceRange}>70-79%:</Text>
                <Text style={styles.confidenceLabel}>{t("help.results.confidence.moderate")}</Text>
              </View>
              <View style={styles.confidenceItem}>
                <Text style={styles.confidenceRange}>Below 70%:</Text>
                <Text style={styles.confidenceLabel}>{t("help.results.confidence.low")}</Text>
              </View>
            </View>
          </View>

          {/* Severity Levels */}
          <View style={styles.subsection}>
            <Text style={styles.subsectionTitle}>{t("help.results.severity.title")}</Text>

            <View style={styles.severityList}>
              <View style={styles.severityItem}>
                <View style={[styles.severityBadge, { backgroundColor: "#1e293b" }]}>
                  <Text style={styles.severityBadgeText}>{t("help.results.severity.mild")}</Text>
                </View>
                <Text style={styles.severityDescription}>
                  {t("help.results.severity.mild.desc")}
                </Text>
              </View>

              <View style={styles.severityItem}>
                <View style={[styles.severityBadge, { backgroundColor: "#64748b" }]}>
                  <Text style={styles.severityBadgeText}>{t("help.results.severity.moderate")}</Text>
                </View>
                <Text style={styles.severityDescription}>
                  {t("help.results.severity.moderate.desc")}
                </Text>
              </View>

              <View style={styles.severityItem}>
                <View style={[styles.severityBadge, { backgroundColor: "#ef4444" }]}>
                  <Text style={styles.severityBadgeText}>{t("help.results.severity.severe")}</Text>
                </View>
                <Text style={styles.severityDescription}>
                  {t("help.results.severity.severe.desc")}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>❓</Text>
            </View>
            <Text style={styles.sectionTitle}>{t("help.faqTitle")}</Text>
          </View>

          <View style={styles.faqContainer}>
            {faqData.map((faq, index) => (
              <View key={index} style={styles.faqItem}>
                <TouchableOpacity
                  style={styles.faqQuestion}
                  onPress={() => toggleFAQ(index)}
                >
                  <Text style={styles.faqQuestionText}>{faq.question}</Text>
                  <Text
                    style={[
                      styles.faqChevron,
                      expandedFAQ === index && styles.faqChevronExpanded,
                    ]}
                  >
                    ⌄
                  </Text>
                </TouchableOpacity>

                {expandedFAQ === index && (
                  <View style={styles.faqAnswer}>
                    <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>

        {/* Contact Section */}
        {/* You can also add t("help.contact.*") here if you define them in your translations */}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  container: {
    paddingBottom: 40,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  container: {
    paddingBottom: 40,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
contactSection: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    marginTop: 20,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 8,
  },
  contactDescription: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  contactButtons: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  contactButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 140,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#ffffff",
  },
  secondaryButtonText: {
    color: "#374151",
  },
  // Header
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: 'center',
    lineHeight: 24,
  },

  // Section
  section: {
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: "#1e293b",
  },

  // Tips Grid
  tipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  tipCard: {
    width: '100%',
    backgroundColor: "#ffffff",
    padding: 16,
    marginHorizontal: 6,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  tipCardTablet: {
    width: 'calc(50% - 12px)',
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  tipIconText: {
    fontSize: 16,
  },
  tipTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: "#1e293b",
  },
  tipDescription: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },

  // Understanding Results
  resultsHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: "#1e293b",
    marginBottom: 24,
  },
  subsection: {
    marginBottom: 32,
  },
  subsectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: "#374151",
    marginRight: 12,
  },
  importantBadge: {
    backgroundColor: "#dc2626",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  importantText: {
    fontSize: 10,
    fontWeight: '600',
    color: "#ffffff",
    textTransform: 'uppercase',
  },

  // Confidence Scores
  confidenceList: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  confidenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  confidenceRange: {
    fontSize: 14,
    fontWeight: '500',
    color: "#374151",
  },
  confidenceLabel: {
    fontSize: 14,
    color: "#64748b",
    flex: 1,
    textAlign: 'right',
  },

  // Severity Levels
  severityList: {
    gap: 12,
  },
  severityItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  severityBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: "#ffffff",
  },
  severityDescription: {
    fontSize: 14,
    color: "#64748b",
    flex: 1,
  },

  // FAQ
  faqContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    overflow: 'hidden',
  },
  faqItem: {
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: "#ffffff",
  },
  faqQuestionText: {
    fontSize: 16,
    fontWeight: '500',
    color: "#374151",
    flex: 1,
    paddingRight: 12,
  },
  faqChevron: {
    fontSize: 16,
    color: "#9ca3af",
    transform: [{ rotate: '0deg' }],
  },
  faqChevronExpanded: {
    transform: [{ rotate: '180deg' }],
  },
  faqAnswer: {
    padding: 16,
    paddingTop: 0,
    backgroundColor: "#f8fafc",
  },
  faqAnswerText: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
  },

  // Contact Section
  contactSection: {
    backgroundColor: "#ffffff",
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: "#f1f5f9",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: "#1e293b",
    marginBottom: 8,
  },
  contactDescription: {
    fontSize: 14,
    color: "#64748b",
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  contactButtons: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  contactButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 140,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: "#ffffff",
  },
  secondaryButtonText: {
    color: "#374151",
  },
});