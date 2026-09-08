import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from "react-native";

import { useTranslation } from "react-i18next";

const { width } = Dimensions.get('window');
const isTablet = width > 768;


export default function About() {
  const { t } = useTranslation();
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>{t("about.title")}</Text>
          <Text style={styles.subtitle}>{t("about.subtitle")}</Text>
        </View>

        {/* Mission Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>🎯</Text>
            </View>
            <Text style={styles.sectionTitle}>{t("about.mission.title")}</Text>
          </View>
          
          <Text style={styles.missionText}>{t("about.mission.text")}</Text>
        </View>

        {/* Features Grid */}
        <View style={styles.featuresGrid}>
          {/* AI-Powered Detection */}
          <View style={[styles.featureCard, isTablet && styles.featureCardTablet]}>
            <View style={styles.featureHeader}>
              <View style={[styles.featureIcon, { backgroundColor: '#dbeafe' }]}>
                <Text style={styles.featureIconText}>🧠</Text>
              </View>
              <Text style={styles.featureTitle}>{t("about.features.ai.title")}</Text>
            </View>
            <Text style={styles.featureDescription}>{t("about.features.ai.description")}</Text>
          </View>

          {/* Instant Results */}
          <View style={[styles.featureCard, isTablet && styles.featureCardTablet]}>
            <View style={styles.featureHeader}>
              <View style={[styles.featureIcon, { backgroundColor: '#fef3c7' }]}>
                <Text style={styles.featureIconText}>⚡</Text>
              </View>
              <Text style={styles.featureTitle}>{t("about.features.instant.title")}</Text>
            </View>
            <Text style={styles.featureDescription}>{t("about.features.instant.description")}</Text>
          </View>

          {/* Reliable Accuracy */}
          <View style={[styles.featureCard, isTablet && styles.featureCardTablet]}>
            <View style={styles.featureHeader}>
              <View style={[styles.featureIcon, { backgroundColor: '#dcfce7' }]}>
                <Text style={styles.featureIconText}>✓</Text>
              </View>
              <Text style={styles.featureTitle}>{t("about.features.accuracy.title")}</Text>
            </View>
            <Text style={styles.featureDescription}>{t("about.features.accuracy.description")}</Text>
          </View>

          {/* Treatment Guidance */}
          <View style={[styles.featureCard, isTablet && styles.featureCardTablet]}>
            <View style={styles.featureHeader}>
              <View style={[styles.featureIcon, { backgroundColor: '#fce7f3' }]}>
                <Text style={styles.featureIconText}>💊</Text>
              </View>
              <Text style={styles.featureTitle}>{t("about.features.treatment.title")}</Text>
            </View>
            <Text style={styles.featureDescription}>{t("about.features.treatment.description")}</Text>
          </View>
        </View>

        {/* How It Works Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>⚙️</Text>
            </View>
            <Text style={styles.sectionTitle}>{t("about.howItWorks.title")}</Text>
          </View>

          <View style={styles.stepsContainer}>
            {/* Step 1 */}
            <View style={styles.step}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{t("about.howItWorks.steps.upload.title")}</Text>
                <Text style={styles.stepDescription}>{t("about.howItWorks.steps.upload.description")}</Text>
              </View>
            </View>

            {/* Step 2 */}
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: '#10b981' }]}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{t("about.howItWorks.steps.analysis.title")}</Text>
                <Text style={styles.stepDescription}>{t("about.howItWorks.steps.analysis.description")}</Text>
              </View>
            </View>

            {/* Step 3 */}
            <View style={styles.step}>
              <View style={[styles.stepNumber, { backgroundColor: '#f59e0b' }]}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{t("about.howItWorks.steps.results.title")}</Text>
                <Text style={styles.stepDescription}>{t("about.howItWorks.steps.results.description")}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Technology Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>🔬</Text>
            </View>
            <Text style={styles.sectionTitle}>{t("about.technology.title")}</Text>
          </View>
          
          <Text style={styles.technologyText}>{t("about.technology.text")}</Text>
        </View>

        {/* Contact Section */}
        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>{t("about.contact.title")}</Text>
          
          <View style={styles.contactStats}>
            
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>95%</Text>
              <Text style={styles.statLabel}>{t("about.contact.stats.accuracy")}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>24/7</Text>
              <Text style={styles.statLabel}>{t("about.contact.stats.offline")}</Text>
            </View>
          </View>
        </View>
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

  // Header
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 600,
  },

  // Section
  section: {
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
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
    fontSize: 20,
    fontWeight: '600',
    color: "#1e293b",
  },

  // Mission Text
  missionText: {
    fontSize: 16,
    color: "#4b5563",
    lineHeight: 24,
    paddingLeft: 44, // Align with section title
  },

  // Features Grid
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 40,
  },
  featureCard: {
    width: '100%',
    backgroundColor: "#ffffff",
    padding: 20,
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
  featureCardTablet: {
    width: 'calc(50% - 12px)',
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  featureIconText: {
    fontSize: 18,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: "#1e293b",
  },
  featureDescription: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },

  // Steps
  stepsContainer: {
    paddingLeft: 44,
  },
  step: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#3b82f6",
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: "#ffffff",
  },
  stepContent: {
    flex: 1,
    paddingTop: 2,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: "#1e293b",
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },

  // Technology
  technologyText: {
    fontSize: 16,
    color: "#4b5563",
    lineHeight: 24,
    paddingLeft: 44,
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
    fontSize: 24,
    fontWeight: '600',
    color: "#1e293b",
    marginBottom: 8,
    textAlign: 'center',
  },
  contactDescription: {
    fontSize: 16,
    color: "#64748b",
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  contactStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: "#10b981",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
    textAlign: 'center',
    fontWeight: '500',
  },
});