import React, { useEffect, useState } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Platform, 
  Alert,
  ActivityIndicator
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import * as Print from 'expo-print';

export default function History() {
  const [history, setHistory] = useState([]);
  const [expandedItems, setExpandedItems] = useState(new Set());
  const [isExporting, setIsExporting] = useState(false);
  const { t } = useTranslation();

  // Load history from AsyncStorage
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const storedHistory = await AsyncStorage.getItem("predictionHistory");
        if (storedHistory) {
          setHistory(JSON.parse(storedHistory));
        }
      } catch (err) {
        console.error("Error loading history:", err);
      }
    };
    loadHistory();
  }, []);

  // Save history to AsyncStorage
  const saveHistory = async (newHistory) => {
    try {
      await AsyncStorage.setItem("predictionHistory", JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (err) {
      console.error("Error saving history:", err);
    }
  };

  // Generate HTML content for PDF
  const generatePDFContent = (predictions) => {
    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    
    // Calculate stats for PDF
    const totalScans = predictions.length;
    const healthyFruits = predictions.filter(entry => 
      entry.status === "healthy" || 
      entry.disease?.toLowerCase() === "healthy" ||
      entry.disease?.toLowerCase().includes("healthy")
    ).length;
    const diseasesFound = predictions.filter(entry => 
      entry.status !== "healthy" && 
      entry.disease?.toLowerCase() !== "healthy" &&
      !entry.disease?.toLowerCase().includes("healthy")
    ).length;
    const avgConfidence = predictions.length > 0 
      ? Math.round(predictions.reduce((sum, entry) => sum + parseFloat(entry.confidence), 0) / predictions.length)
      : 0;
    
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>AgroVision - Prediction History Report</title>
      <style>
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.4;
          color: #333;
          margin: 0;
          padding: 20px;
          font-size: 12px;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #34d399;
          padding-bottom: 15px;
          margin-bottom: 25px;
        }
        .header h1 {
          color: #1e293b;
          margin: 0 0 5px 0;
          font-size: 24px;
        }
        .header p {
          color: #64748b;
          margin: 3px 0;
          font-size: 11px;
        }
        
        .summary {
          background: #f8fafc;
          padding: 15px;
          border-radius: 6px;
          margin-bottom: 25px;
          border: 1px solid #e2e8f0;
        }
        .summary h2 {
          color: #1e293b;
          margin: 0 0 15px 0;
          font-size: 16px;
        }
        .stats-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          border-radius: 6px;
        }
        .stats-table th, .stats-table td {
          padding: 10px;
          text-align: center;
          border: 1px solid #e2e8f0;
        }
        .stats-table th {
          background: #f1f5f9;
          font-weight: 600;
          font-size: 11px;
          color: #374151;
        }
        .stat-number {
          font-size: 18px;
          font-weight: bold;
          color: #34d399;
        }
        
        .history-section {
          margin-top: 25px;
        }
        .history-section h2 {
          color: #1e293b;
          font-size: 16px;
          margin-bottom: 15px;
        }
        
        .history-table {
          width: 100%;
          border-collapse: collapse;
          background: white;
          font-size: 11px;
        }
        .history-table th {
          background: #1e293b;
          color: white;
          padding: 12px 8px;
          text-align: left;
          font-weight: 600;
          border: 1px solid #374151;
        }
        .history-table td {
          padding: 10px 8px;
          border: 1px solid #e2e8f0;
          vertical-align: top;
        }
        .history-table tbody tr:nth-child(even) {
          background: #f8fafc;
        }
        .history-table tbody tr:hover {
          background: #f1f5f9;
        }
        
        .confidence-high { 
          color: #059669; 
          font-weight: 600;
        }
        .confidence-medium { 
          color: #d97706; 
          font-weight: 600;
        }
        .confidence-low { 
          color: #dc2626; 
          font-weight: 600;
        }
        
        .severity-badge {
          padding: 2px 6px;
          border-radius: 3px;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .severity-mild { 
          background: #dcfce7; 
          color: #166534; 
        }
        .severity-moderate { 
          background: #fef3c7; 
          color: #92400e; 
        }
        .severity-severe { 
          background: #fee2e2; 
          color: #991b1b; 
        }
        
        .status-healthy {
          color: #059669;
          font-weight: 600;
        }
        .status-diseased {
          color: #dc2626;
          font-weight: 600;
        }
        
        .date-cell {
          white-space: nowrap;
          font-size: 10px;
        }
        
        .treatment-cell {
          max-width: 200px;
          font-size: 10px;
          line-height: 1.3;
        }
        
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 15px;
          border-top: 1px solid #e2e8f0;
          color: #64748b;
          font-size: 10px;
        }
        
        @media print {
          body { font-size: 11px; }
          .history-table { page-break-inside: avoid; }
          .history-table tbody tr { page-break-inside: avoid; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>AgroVision</h1>
        <p>Plant Disease Detection History Report</p>
        <p>Generated on ${currentDate} at ${currentTime}</p>
      </div>

      <div class="summary">
        <h2>Summary Statistics</h2>
        <table class="stats-table">
          <thead>
            <tr>
              <th>Total Scans</th>
              <th>Healthy Plants</th>
              <th>Diseases Found</th>
              <th>Avg Confidence</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><div class="stat-number">${totalScans}</div></td>
              <td><div class="stat-number">${healthyFruits}</div></td>
              <td><div class="stat-number">${diseasesFound}</div></td>
              <td><div class="stat-number">${avgConfidence}%</div></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="history-section">
        <h2>Detailed Prediction History</h2>
        <table class="history-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date & Time</th>
              <th>Plant Type</th>
              <th>Detection Result</th>
              <th>Status</th>
              <th>Confidence</th>
              <th>Severity</th>
              <th>Treatment/Recommendations</th>
            </tr>
          </thead>
          <tbody>
            ${predictions.map((prediction, index) => {
              const date = new Date(prediction.date).toLocaleDateString();
              const time = new Date(prediction.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
              const confidence = parseFloat(prediction.confidence);
              const confidenceClass = confidence >= 80 ? 'confidence-high' : 
                                     confidence >= 60 ? 'confidence-medium' : 'confidence-low';
              
              const isHealthy = prediction.status === "healthy" || 
                               prediction.disease?.toLowerCase() === "healthy" ||
                               prediction.disease?.toLowerCase().includes("healthy");
              
              const statusClass = isHealthy ? 'status-healthy' : 'status-diseased';
              const statusText = isHealthy ? 'Healthy' : 'Diseased';
              
              const severityClass = prediction.severity?.toLowerCase() === 'mild' ? 'severity-mild' :
                                   prediction.severity?.toLowerCase() === 'moderate' ? 'severity-moderate' : 
                                   prediction.severity?.toLowerCase() === 'severe' ? 'severity-severe' : '';
              
              const treatment = [
                prediction.cause ? `Cause: ${prediction.cause}` : '',
                prediction.treatment ? `Treatment: ${prediction.treatment}` : '',
                prediction.recommendations ? `Notes: ${prediction.recommendations}` : ''
              ].filter(Boolean).join(' | ');
              
              return `
                <tr>
                  <td><strong>${predictions.length - index}</strong></td>
                  <td class="date-cell">${date}<br/><small>${time}</small></td>
                  <td>${prediction.fruit || 'Unknown'}</td>
                  <td>${prediction.disease || 'Unknown'}</td>
                  <td class="${statusClass}">${statusText}</td>
                  <td class="${confidenceClass}">${confidence}%</td>
                  <td>${prediction.severity ? `<span class="severity-badge ${severityClass}">${prediction.severity}</span>` : '-'}</td>
                  <td class="treatment-cell">${treatment || '-'}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <div class="footer">
        <p>This report was generated by AgroVision - AI-Powered Plant Disease Detection System</p>
        <p>For technical support and more information, please contact our support team</p>
      </div>
    </body>
    </html>
    `;
  };

  // Export predictions to PDF
  const exportToPDF = async () => {
    try {
      setIsExporting(true);
      
      if (history.length === 0) {
        Alert.alert(
          "No History Found",
          "You haven't made any predictions yet. Start using the app to detect plant diseases first.",
          [{ text: "OK" }]
        );
        return;
      }

      // Generate HTML content
      const htmlContent = generatePDFContent(history);

      // Create PDF
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false
      });

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 10);
      const filename = `AgroVision_History_${timestamp}.pdf`;

      if (Platform.OS === 'ios') {
        // On iOS, use Sharing API
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save AgroVision History Report',
        });
      } else {
        // On Android, save to downloads and share
        const permission = await MediaLibrary.requestPermissionsAsync();
        
        if (permission.granted) {
          // Copy to downloads directory
          const downloadDir = FileSystem.documentDirectory + 'Download/';
          await FileSystem.makeDirectoryAsync(downloadDir, { intermediates: true });
          const newUri = downloadDir + filename;
          await FileSystem.copyAsync({
            from: uri,
            to: newUri,
          });

          // Also share the file
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save AgroVision History Report',
          });

          Alert.alert(
            "Export Successful",
            `Your prediction history has been saved as ${filename}`,
            [{ text: "OK" }]
          );
        } else {
          // If no permission, just share
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save AgroVision History Report',
          });
        }
      }
      
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert(
        "Export Failed",
        "There was an error creating the PDF. Please try again.",
        [{ text: "OK" }]
      );
    } finally {
      setIsExporting(false);
    }
  };

  // Toggle expanded state
  const toggleExpanded = (itemId) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  // Delete item with confirmation
  const deleteItem = (itemId, itemName) => {
    if (Platform.OS === "web") {
      // Web confirmation
      const confirmDelete = window.confirm(
        `Delete "${itemName}"? This action cannot be undone.`
      );
      if (!confirmDelete) return;

      const newHistory = history.filter((item, idx) => {
        const id = item.id ?? idx;
        return id !== itemId;
      });
      saveHistory(newHistory);

      const newExpanded = new Set(expandedItems);
      newExpanded.delete(itemId);
      setExpandedItems(newExpanded);
    } else {
      // Native mobile confirmation
      Alert.alert(
        t("history.deleteConfirm.title"),
        t("history.deleteConfirm.message", { item: itemName }),
        [
          { text: t("history.deleteConfirm.cancel"), style: "cancel" },
          {
            text: t("history.deleteConfirm.delete"),
            style: "destructive",
            onPress: () => {
              const newHistory = history.filter((item, idx) => {
                const id = item.id ?? idx;
                return id !== itemId;
              });
              saveHistory(newHistory);

              const newExpanded = new Set(expandedItems);
              newExpanded.delete(itemId);
              setExpandedItems(newExpanded);
            },
          },
        ]
      );
    }
  };

  // Calculate statistics
  const totalScans = history.length;
  const healthyFruits = history.filter(entry => 
    entry.status === "healthy" || 
    entry.disease?.toLowerCase() === "healthy" ||
    entry.disease?.toLowerCase().includes("healthy")
  ).length;
  const diseasesFound = history.filter(entry => 
    entry.status !== "healthy" && 
    entry.disease?.toLowerCase() !== "healthy" &&
    !entry.disease?.toLowerCase().includes("healthy")
  ).length;
  const avgConfidence = history.length > 0 
    ? Math.round(history.reduce((sum, entry) => sum + parseFloat(entry.confidence), 0) / history.length)
    : 0;

  // Get severity color
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'mild': return '#10b981';
      case 'moderate': return '#f59e0b';
      case 'severe': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // Get confidence color
  const getConfidenceColor = (confidence) => {
    const conf = parseFloat(confidence);
    if (conf >= 90) return '#8b5cf6';
    if (conf >= 70) return '#06b6d4';
    if (conf >= 50) return '#f59e0b';
    return '#ef4444';
  };

  // Get fruit initial
  const getFruitInitial = (fruit) => {
    return fruit ? fruit.charAt(0).toUpperCase() : 'F';
  };

  // Format date
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) return 'Today';
      if (diffDays === 2) return 'Yesterday';
      if (diffDays <= 7) return `${diffDays - 1} days ago`;
      
      return date.toLocaleDateString('en-US', { 
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return dateString;
    }
  };

  // Format full date for expanded view
  const formatFullDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return dateString;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header */}
      <View style={styles.headerSection}>
        <View>
          <Text style={styles.title}>{t("history.title")}</Text>
          <Text style={styles.subtitle}>{t("history.subtitle")}</Text>
        </View>
        
        {/* Export Button */}
        {history.length > 0 && (
          <TouchableOpacity
            style={[styles.exportButton, isExporting && styles.exportButtonDisabled]}
            onPress={exportToPDF}
            disabled={isExporting}
          >
            {isExporting ? (
              <View style={styles.exportButtonContent}>
                <ActivityIndicator size="small" color="#ffffff" />
                <Text style={styles.exportButtonText}>Exporting...</Text>
              </View>
            ) : (
              <View style={styles.exportButtonContent}>
                <Text style={styles.exportButtonIcon}>📄</Text>
                <Text style={styles.exportButtonText}>Export PDF</Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#3b82f6' }]}>{totalScans}</Text>
          <Text style={styles.statLabel}>{t("history.stats.total")}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#10b981' }]}>{healthyFruits}</Text>
          <Text style={styles.statLabel}>{t("history.stats.healthy")}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#ef4444' }]}>{diseasesFound}</Text>
          <Text style={styles.statLabel}>{t("history.stats.diseases")}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#8b5cf6' }]}>{avgConfidence}%</Text>
          <Text style={styles.statLabel}>{t("history.stats.avgConfidence")}</Text>
        </View>
      </View>

      {/* Recent Predictions Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{t("history.recent")}</Text>
      </View>

      {/* Empty state */}
      {history.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>{t("history.emptyTitle")}</Text>
          <Text style={styles.emptySubtitle}>{t("history.emptySubtitle")}</Text>
        </View>
      ) : (
        history.slice().reverse().map((entry, index) => {
          const itemId = entry.id ?? index;
          const isExpanded = expandedItems.has(itemId);
          
          return (
            <View key={itemId} style={styles.predictionCard}>
              <TouchableOpacity 
                style={styles.cardTouchable}
                onPress={() => toggleExpanded(itemId)}
                activeOpacity={0.7}
              >
                {/* Left side - Fruit image or fallback initial */}
                <View style={styles.fruitIcon}>
                  {entry.imageUri ? (
                    <Image
                      source={{ uri: entry.imageUri }}
                      style={styles.fruitImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={styles.fruitInitial}>{getFruitInitial(entry.fruit)}</Text>
                  )}
                </View>

                {/* Main content */}
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.fruitName}>
                      {entry.disease || entry.fruit || 'Unknown'}
                    </Text>
                    <View style={[
                      styles.confidenceBadge,
                      { backgroundColor: getConfidenceColor(entry.confidence) }
                    ]}>
                      <Text style={styles.confidenceText}>{entry.confidence}%</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.fruitType}>
                    {entry.fruit || 'Unknown fruit'} • {formatDate(entry.date)}
                  </Text>
                  
                  {entry.severity && (
                    <View style={styles.severityContainer}>
                      <View style={[
                        styles.severityDot,
                        { backgroundColor: getSeverityColor(entry.severity) }
                      ]} />
                      <Text style={[
                        styles.severityText,
                        { color: getSeverityColor(entry.severity) }
                      ]}>
                        {entry.severity}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Right side - Action buttons */}
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={[styles.actionButton, isExpanded && styles.activeActionButton]}
                    onPress={() => toggleExpanded(itemId)}
                  >
                    <Text style={styles.actionIcon}>{isExpanded ? '👁‍🗨️' : '👁'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => deleteItem(itemId, entry.disease || entry.fruit || 'Unknown')}
                  >
                    <Text style={styles.deleteIcon}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>

              {/* Expanded Content */}
              {isExpanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.divider} />
                  
                  <Text style={styles.expandedTitle}>{t("history.expanded.title")}</Text>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t("history.expanded.fruit")}</Text>
                    <Text style={styles.detailValue}>{entry.fruit || 'Unknown'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t("history.expanded.detection")}</Text>
                    <Text style={styles.detailValue}>{entry.disease || 'Unknown'}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t("history.expanded.confidence")}</Text>
                    <Text style={[styles.detailValue, { color: getConfidenceColor(entry.confidence) }]}>
                      {entry.confidence}%
                    </Text>
                  </View>
                  
                  {entry.severity && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>{t("history.expanded.severity")}</Text>
                      <Text style={[styles.detailValue, { color: getSeverityColor(entry.severity) }]}>
                        {entry.severity}
                      </Text>
                    </View>
                  )}
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{t("history.expanded.scanDate")}</Text>
                    <Text style={styles.detailValue}>{formatFullDate(entry.date)}</Text>
                  </View>
                  
                  {entry.recommendations && (
                    <View style={styles.recommendationsContainer}>
                      <Text style={styles.detailLabel}>{t("history.expanded.recommendations")}</Text>
                      <Text style={styles.recommendationsText}>{entry.recommendations}</Text>
                    </View>
                  )}
                  
                  {entry.description && (
                    <View style={styles.recommendationsContainer}>
                      <Text style={styles.detailLabel}>{t("history.expanded.description")}</Text>
                      <Text style={styles.recommendationsText}>{entry.description}</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 20,
    backgroundColor: "#f8fafc",
    flexGrow: 1,
  },
  
  // Header Section with Export Button
  headerSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 32,
  },
  
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    lineHeight: 22,
  },
  
  // Export Button Styles
  exportButton: {
    backgroundColor: "#34d399",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginTop: 8,
  },
  exportButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  exportButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exportButtonIcon: {
    fontSize: 16,
  },
  exportButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: '600',
  },
  
  // Statistics Cards
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    fontWeight: "500",
  },

  // Section Header
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },

  // Empty State
  emptyState: {
    backgroundColor: "#ffffff",
    padding: 32,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
  },

  // Prediction Cards
  predictionCard: {
    backgroundColor: "#ffffff",
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    overflow: "hidden",
  },
  cardTouchable: {
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  fruitIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#dcfce7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    overflow: "hidden",
  },
  fruitImage: {
    width: "100%",
    height: "100%",
  },
  fruitInitial: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#16a34a",
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  fruitName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    flex: 1,
    marginRight: 12,
  },
  confidenceBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  confidenceText: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#ffffff",
  },
  fruitType: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 8,
  },
  severityContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  severityText: {
    fontSize: 13,
    fontWeight: "500",
    textTransform: "capitalize",
  },
  
  // Action Buttons
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  activeActionButton: {
    backgroundColor: "#dbeafe",
    borderColor: "#3b82f6",
  },
  deleteButton: {
    backgroundColor: "#fef2f2",
    borderColor: "#fecaca",
  },
  actionIcon: {
    fontSize: 16,
  },
  deleteIcon: {
    fontSize: 14,
  },

  // Expanded Content
  expandedContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#f1f5f9",
    marginBottom: 16,
  },
  expandedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#64748b",
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: "#1e293b",
    flex: 2,
    textAlign: "right",
    fontWeight: "500",
  },
  recommendationsContainer: {
    marginTop: 8,
  },
  recommendationsText: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
    marginTop: 4,
  },
});