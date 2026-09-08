import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Platform,
  Dimensions,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTranslation } from "react-i18next";
import { Asset } from "expo-asset";
import * as tf from "@tensorflow/tfjs";
import { fetch, bundleResourceIO } from "@tensorflow/tfjs-react-native";
import * as jpeg from "jpeg-js";
import axios from "axios";

type PredictionResult = {
  class: string;
  confidence: number;
  condition: string;
  cause: string;
  treatment: string;
};

const { width } = Dimensions.get("window");
const isTablet = width > 768;

const API_BASE_URL =
  Platform.OS === "web"
    ? "http://10.47.107.229:5000"
    : "http://10.47.107.229:5000";

// Your exact class names from training
const CLASS_NAMES = [
  "BBTV__Infected",
  "BBTV__Virus__detected",
  "Bacterial__Soft__Rot",
  "Banan__Fruit__Scarring__Beetle",
  "Banan__overriped",
  "Banana__unripe",
  "Black__Sigakota",
  "Bnana__Aphids",
  "Healthy__Banana__Leaf",
  "Panama__Disease",
  "Potassium__Defeciency",
  "Pseudostem__Weevil",
  "Riped__Banana",
  "Rotten__Banana",
  "Yellow__Sigakota"
];

// Your exact disease information
const DISEASE_INFO: { [key: string]: { condition: string; cause: string; treatment: string } } = {
  "BBTV__Infected": {
    "condition": "Banana Bunchy Top Virus (Infected)",
    "cause": "Viral infection caused by the Banana Bunchy Top Virus (BBTV), transmitted by banana aphids (Pentalonia nigronervosa).",
    "treatment": "There is no cure; remove and destroy infected plants. Control aphid populations and use virus-free planting materials."
  },
  "BBTV__Virus__detected": {
    "condition": "Banana Bunchy Top Virus (Virus detected)",
    "cause": "Viral disease detected at early stages caused by BBTV.",
    "treatment": "Remove infected plants immediately, apply vector control (insecticides for aphids), and adopt clean planting materials."
  },
  "Bacterial__Soft__Rot": {
    "condition": "Bacterial Soft Rot",
    "cause": "Bacterial infection caused by Erwinia spp., often due to injuries and high humidity.",
    "treatment": "Improve field drainage, avoid mechanical injuries, remove rotting parts, and use bactericides if available."
  },
  "Banan__Fruit__Scarring__Beetle": {
    "condition": "Banana Fruit Scarring Beetle Damage",
    "cause": "Insect damage by the Banana Scarring Beetle (Basilepta subcostata).",
    "treatment": "Use pheromone traps, insecticide sprays, and proper field sanitation."
  },
  "Banan__overriped": {
    "condition": "Overripe Banana",
    "cause": "Physiological condition caused by excessive ripening beyond consumption stage.",
    "treatment": "Harvest bananas at the correct maturity stage, and store in cool, dry places to extend shelf-life."
  },
  "Banana__unripe": {
    "condition": "Unripe Banana",
    "cause": "Harvested prematurely or natural ripening process incomplete.",
    "treatment": "Allow bananas to ripen naturally or use ethylene treatment to accelerate ripening."
  },
  "Black__Sigakota": {
    "condition": "Black Sigatoka (Black Leaf Streak)",
    "cause": "Fungal infection caused by Pseudocercospora fijiensis.",
    "treatment": "Apply systemic fungicides, improve air circulation, and grow resistant cultivars."
  },
  "Bnana__Aphids": {
    "condition": "Banana Aphid Infestation",
    "cause": "Infestation by banana aphids (Pentalonia nigronervosa), which also transmit BBTV.",
    "treatment": "Use insecticidal soaps, neem oil, or systemic insecticides. Encourage natural predators like lady beetles."
  },
  "Healthy__Banana__Leaf": {
    "condition": "Healthy Banana Leaf",
    "cause": "No disease or pest present.",
    "treatment": "Maintain good agronomic practices and continuous monitoring to ensure plant health."
  },
  "Panama__Disease": {
    "condition": "Panama Disease (Fusarium Wilt)",
    "cause": "Fungal infection caused by Fusarium oxysporum f. sp. cubense.",
    "treatment": "No chemical cure; use resistant varieties, improve drainage, rotate crops, and avoid contaminated soil."
  },
  "Potassium__Defeciency": {
    "condition": "Potassium Deficiency",
    "cause": "Nutrient deficiency due to low potassium levels in the soil.",
    "treatment": "Apply potassium-rich fertilizers (e.g., muriate of potash), maintain balanced soil fertility."
  },
  "Pseudostem__Weevil": {
    "condition": "Banana Pseudostem Weevil Infestation",
    "cause": "Insect damage caused by the banana pseudostem weevil (Odoiporus longicollis).",
    "treatment": "Remove and destroy infested stems, use pheromone traps, and apply insecticides to control adult weevils."
  },
  "Riped__Banana": {
    "condition": "Ripe Banana",
    "cause": "Natural fruit maturation and sugar accumulation.",
    "treatment": "Store in cool conditions to maintain shelf life; consume promptly."
  },
  "Rotten__Banana": {
    "condition": "Rotten Banana",
    "cause": "Post-harvest fungal/bacterial infections or over-ripening.",
    "treatment": "Improve storage conditions, use proper ventilation, and avoid mechanical damage during handling."
  },
  "Yellow__Sigakota": {
    "condition": "Yellow Sigatoka",
    "cause": "Fungal infection caused by Pseudocercospora musae.",
    "treatment": "Apply protective fungicides, prune infected leaves, and improve air circulation in the plantation."
  }
};

export default function PredictPage() {
  const { t } = useTranslation();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [model, setModel] = useState<tf.LayersModel | null>(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [tfReady, setTfReady] = useState(false);

  // Initialize TensorFlow and load model
  useEffect(() => {
    const initTensorFlow = async () => {
      try {
        // Wait for TensorFlow to be ready
        await tf.ready();
        console.log("✅ TensorFlow.js initialized");
        console.log("Backend:", tf.getBackend());
        setTfReady(true);
        
        // Load the model
        await loadModel();
      } catch (error) {
        console.error("❌ Failed to initialize TensorFlow:", error);
        Alert.alert(
          "Initialization Error",
          "Failed to load the AI model. The app will use online predictions only.",
          [{ text: "OK" }]
        );
        setModelLoading(false);
        setIsOfflineMode(false);
      }
    };

    initTensorFlow();

    // Cleanup
    return () => {
      if (model) {
        model.dispose();
      }
    };
  }, []);

  // Load TensorFlow.js model
  const loadModel = async () => {
    try {
      setModelLoading(true);
      console.log("📦 Loading model...");
      
      // Load model from assets
      // Make sure you have model.json and weight files in assets/model/
      const modelJson = require("./assets/model/model.json");
      const modelWeights = require("./assets/model/group1-shard1of1.bin");
      
      const loadedModel = await tf.loadLayersModel(
        bundleResourceIO(modelJson, modelWeights)
      );
      
      console.log("✅ Model loaded successfully");
      console.log("Input shape:", loadedModel.inputs[0].shape);
      console.log("Output shape:", loadedModel.outputs[0].shape);
      
      // Warm up the model with a dummy prediction
      const dummyInput = tf.zeros([1, 128, 128, 3]);
      const warmupResult = loadedModel.predict(dummyInput) as tf.Tensor;
      await warmupResult.data();
      dummyInput.dispose();
      warmupResult.dispose();
      console.log("✅ Model warmed up");
      
      setModel(loadedModel);
      setIsOfflineMode(true);
      setModelLoading(false);
    } catch (error) {
      console.error("❌ Error loading model:", error);
      setIsOfflineMode(false);
      setModelLoading(false);
      
      Alert.alert(
        "Offline Mode Unavailable",
        "Could not load the offline model. The app will use online predictions instead. Make sure model files are in assets/model/ directory.",
        [{ text: "OK" }]
      );
    }
  };

  // Preprocess image exactly like your Flask backend (no normalization, 0-255 range)
  const preprocessImage = async (imageUri: string): Promise<tf.Tensor4D> => {
    try {
      console.log("🖼️ Preprocessing image...");
      
      // Read image file as base64
      const imgB64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Decode base64 to buffer
      const imgBuffer = tf.util.encodeString(imgB64, "base64").buffer;
      const raw = new Uint8Array(imgBuffer);
      
      // Decode JPEG
      const imageTensor = jpeg.decode(raw, { useTArray: true });
      
      // Convert to tensor (keeping 0-255 range, NOT normalizing)
      const tensor = tf.tensor3d(imageTensor.data, [
        imageTensor.height,
        imageTensor.width,
        3,
      ]);
      
      // Resize to 128x128 (matching your model's input)
      const resized = tf.image.resizeBilinear(tensor, [128, 128]);
      
      // Add batch dimension [1, 128, 128, 3]
      const batched = resized.expandDims(0) as tf.Tensor4D;
      
      // Clean up intermediate tensors
      tensor.dispose();
      resized.dispose();
      
      console.log("✅ Image preprocessed:", batched.shape);
      return batched;
    } catch (error) {
      console.error("❌ Error preprocessing image:", error);
      throw error;
    }
  };

  // Offline prediction using TensorFlow.js
  const predictOffline = async (imageUri: string): Promise<PredictionResult> => {
    if (!model) {
      throw new Error("Model not loaded");
    }

    try {
      console.log("🔮 Running offline prediction...");
      
      // Preprocess image (keeping 0-255 range like Flask backend)
      const inputTensor = await preprocessImage(imageUri);
      
      // Run prediction
      const predictions = model.predict(inputTensor) as tf.Tensor;
      
      // Get prediction data as array
      const predArray = await predictions.data();
      
      console.log("Prediction output shape:", predictions.shape);
      console.log("Number of predictions:", predArray.length);
      
      // Find class with highest confidence
      let maxConfidence = 0;
      let predictedClassIndex = 0;
      
      for (let i = 0; i < predArray.length; i++) {
        if (predArray[i] > maxConfidence) {
          maxConfidence = predArray[i];
          predictedClassIndex = i;
        }
      }
      
      // Get top 3 predictions for debugging
      const top3Indices = Array.from(predArray)
        .map((conf, idx) => ({ conf, idx }))
        .sort((a, b) => b.conf - a.conf)
        .slice(0, 3);
      
      console.log("Top 3 predictions:");
      top3Indices.forEach((item, i) => {
        console.log(`  ${i + 1}. ${CLASS_NAMES[item.idx]}: ${item.conf.toFixed(4)}`);
      });
      
      const predictedClass = CLASS_NAMES[predictedClassIndex];
      const diseaseInfo = DISEASE_INFO[predictedClass];
      
      console.log(`✅ Prediction: ${predictedClass} (${maxConfidence.toFixed(4)})`);
      
      // Clean up tensors
      inputTensor.dispose();
      predictions.dispose();
      
      return {
        class: predictedClass.replace(/__/g, " "),
        confidence: maxConfidence,
        condition: diseaseInfo.condition,
        cause: diseaseInfo.cause,
        treatment: diseaseInfo.treatment,
      };
    } catch (error) {
      console.error("❌ Offline prediction error:", error);
      throw error;
    }
  };

  // Online prediction using Flask API (fallback)
  const predictOnline = async (imageUri: string): Promise<PredictionResult> => {
    try {
      console.log("🌐 Running online prediction...");
      
      const formData = new FormData();
      formData.append("image", {
        uri: imageUri,
        type: "image/jpeg",
        name: "photo.jpg",
      } as any);

      const apiResponse = await axios.post(`${API_BASE_URL}/predict`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 10000, // 10 second timeout
      });

      console.log("✅ Online prediction successful");
      return apiResponse.data;
    } catch (error: any) {
      console.error("❌ Online prediction failed:", error.message);
      throw error;
    }
  };

  // Validate file type
  const validateFile = (uri: string, mimeType?: string) => {
    // On web, check mime type if available
    if (Platform.OS === "web" && mimeType) {
      const validMimeTypes = ["image/png", "image/jpg", "image/jpeg"];
      if (validMimeTypes.includes(mimeType.toLowerCase())) {
        setWarning(null);
        return true;
      }
    }
    
    // Check file extension as fallback
    const allowed = ["png", "jpg", "jpeg"];
    const parts = uri.toLowerCase().split(".");
    const ext = parts[parts.length - 1];
    
    // Extract extension from query parameters if present (web URIs)
    const extFromQuery = uri.match(/\.(png|jpg|jpeg)(\?|$)/i);
    const finalExt = extFromQuery ? extFromQuery[1] : ext;
    
    if (finalExt && allowed.includes(finalExt)) {
      setWarning(null);
      return true;
    }
    
    // For web blob URIs or data URIs, assume valid
    if (Platform.OS === "web" && (uri.startsWith("blob:") || uri.startsWith("data:image/"))) {
      setWarning(null);
      return true;
    }
    
    setWarning("❌ Unsupported file type. Please upload a PNG or JPEG image.");
    return false;
  };

  // Pick from Gallery
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      const mimeType = result.assets[0].mimeType;
      if (validateFile(uri, mimeType)) {
        setImageUri(uri);
        setResult(null);
        setWarning(null);
      }
    }
  };

  // Capture with Camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Camera permission is required to take a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false,
    });
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      const mimeType = result.assets[0].mimeType;
      if (validateFile(uri, mimeType)) {
        setImageUri(uri);
        setResult(null);
        setWarning(null);
      }
    }
  };

  // Main prediction function
  const predictImage = async () => {
    if (!imageUri) return;

    setLoading(true);
    setWarning(null);

    try {
      let predictionData: PredictionResult;
      
      // Try offline first if available
      if (isOfflineMode && model && tfReady) {
        try {
          predictionData = await predictOffline(imageUri);
          console.log("✅ Used offline prediction");
        } catch (offlineError) {
          console.warn("⚠️ Offline prediction failed, trying online...", offlineError);
          predictionData = await predictOnline(imageUri);
          console.log("✅ Fallback to online prediction");
        }
      } else {
        // Use online prediction
        predictionData = await predictOnline(imageUri);
        console.log("✅ Used online prediction");
      }

      setResult(predictionData);

      const confidencePercent = predictionData.confidence * 100;
      if (confidencePercent < 70) {
        setWarning(
          `⚠️ Low confidence: ${confidencePercent.toFixed(
            1
          )}%. Try retaking the photo with better lighting and focus on the banana leaf/fruit.`
        );
      }

      // Save to history
      const historyEntry = {
        id: Date.now(),
        fruit: "Banana",
        disease: predictionData.condition,
        confidence: Math.round(confidencePercent),
        severity: predictionData.condition.includes("Healthy") ? "None" : "Moderate",
        date: new Date().toLocaleString(),
        status: predictionData.condition.includes("Healthy") ? "healthy" : "diseased",
        imageUri,
        cause: predictionData.cause,
        treatment: predictionData.treatment,
        mode: (isOfflineMode && model) ? "offline" : "online",
      };

      const existingHistory = await AsyncStorage.getItem("predictionHistory");
      const parsed = existingHistory ? JSON.parse(existingHistory) : [];
      parsed.unshift(historyEntry);
      // Keep only last 50 entries
      if (parsed.length > 50) parsed.length = 50;
      await AsyncStorage.setItem("predictionHistory", JSON.stringify(parsed));
      
      console.log("💾 Saved to history");
    } catch (error: any) {
      console.error("❌ Prediction failed:", error);
      setWarning("❌ Prediction failed. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetPrediction = () => {
    setImageUri(null);
    setResult(null);
    setWarning(null);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return "#10b981";
    if (confidence >= 70) return "#f59e0b";
    return "#ef4444";
  };

  const getStatusColor = (condition: string) =>
    condition.toLowerCase().includes("healthy") ? "#10b981" : "#ef4444";

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t("welcome")}</Text>
          <Text style={styles.subtitle}>{t("subtitle")}</Text>
          
          {/* Mode Indicator */}
          <View style={styles.modeIndicator}>
            <View style={[
              styles.modeBadge,
              { backgroundColor: modelLoading ? "#94a3b8" : isOfflineMode ? "#10b981" : "#3b82f6" }
            ]}>
              <Text style={styles.modeBadgeText}>
                {modelLoading ? "⏳ Loading Model..." : 
                 isOfflineMode ? "📱 Offline Mode Ready" : "🌐 Online Mode"}
              </Text>
            </View>
          </View>
        </View>

        {/* Warning */}
        {warning && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>{warning}</Text>
          </View>
        )}

        {/* Main Content */}
        <View style={[styles.mainContent, isTablet && styles.mainContentTablet]}>
          {/* Upload Section */}
          <View style={[styles.uploadSection, isTablet && styles.uploadSectionTablet]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Start Detection</Text>
            </View>

            <View style={styles.uploadCard}>
              {!imageUri ? (
                <View style={styles.uploadArea}>
                  <View style={styles.uploadIcon}>
                    <Text style={styles.uploadIconText}>📤</Text>
                  </View>
                  <Text style={styles.uploadTitle}>Quick Disease Detection</Text>
                  <Text style={styles.uploadSubtitle}>
                    Upload or capture a photo of banana leaf or fruit for instant analysis
                  </Text>

                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.selectButton, modelLoading && styles.buttonDisabled]}
                      onPress={pickImage}
                      disabled={modelLoading}
                    >
                      <Text style={styles.selectButtonIcon}>🖼️</Text>
                      <Text style={styles.selectButtonText}>Gallery</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.selectButton, styles.cameraButton, modelLoading && styles.buttonDisabled]}
                      onPress={takePhoto}
                      disabled={modelLoading}
                    >
                      <Text style={styles.selectButtonIcon}>📷</Text>
                      <Text style={styles.selectButtonText}>Camera</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.imagePreview}>
                  <Image source={{ uri: imageUri }} style={styles.previewImage} />
                  <View style={styles.imageActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={pickImage}
                      disabled={loading}
                    >
                      <Text style={styles.actionButtonText}>Change Image</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.analyzeButton, loading && styles.buttonDisabled]}
                      onPress={predictImage}
                      disabled={loading || modelLoading}
                    >
                      {loading ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <Text style={[styles.actionButtonText, styles.analyzeButtonText]}>
                          🔍 Analyze Now
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Results Section */}
          <View style={[styles.resultsSection, isTablet && styles.resultsSectionTablet]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Analysis Results</Text>
            </View>

            <View style={styles.resultsCard}>
              {!result && !loading ? (
                <View style={styles.emptyResults}>
                  <View style={styles.emptyIcon}>
                    <Text style={styles.emptyIconText}>
                      {modelLoading ? "⏳" : "📊"}
                    </Text>
                  </View>
                  <Text style={styles.emptyText}>
                    {modelLoading 
                      ? "Loading AI model for offline predictions..."
                      : "Upload an image to get started with disease detection"}
                  </Text>
                  {isOfflineMode && !modelLoading && (
                    <Text style={styles.emptySubtext}>
                      ✅ Offline mode ready - works without internet!
                    </Text>
                  )}
                </View>
              ) : loading ? (
                <View style={styles.loadingResults}>
                  <ActivityIndicator size="large" color="#3b82f6" />
                  <Text style={styles.loadingText}>
                    {isOfflineMode ? "Analyzing image offline..." : "Analyzing image..."}
                  </Text>
                </View>
              ) : result ? (
                <View style={styles.resultContent}>
                  <View style={styles.resultHeader}>
                    <Text style={styles.resultTitle}>Detection Complete</Text>
                    <TouchableOpacity
                      style={styles.resetButton}
                      onPress={resetPrediction}
                    >
                      <Text style={styles.resetButtonText}>🔄 New Scan</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Prediction results */}
                  <View style={styles.resultStats}>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Detected Class</Text>
                      <Text style={styles.statValue}>{result.class}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Confidence</Text>
                      <Text
                        style={[
                          styles.statValue,
                          { color: getConfidenceColor(result.confidence * 100) },
                        ]}
                      >
                        {(result.confidence * 100).toFixed(1)}%
                      </Text>
                    </View>
                  </View>

                  <View style={styles.conditionCard}>
                    <View style={styles.conditionHeader}>
                      <Text style={styles.conditionLabel}>Condition</Text>
                      <View
                        style={[
                          styles.conditionBadge,
                          { backgroundColor: getStatusColor(result.condition) },
                        ]}
                      >
                        <Text style={styles.conditionBadgeText}>
                          {result.condition.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {result.cause && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailTitle}>🦠 Cause</Text>
                      <Text style={styles.detailText}>{result.cause}</Text>
                    </View>
                  )}

                  {result.treatment && (
                    <View style={styles.detailSection}>
                      <Text style={styles.detailTitle}>💊 Treatment</Text>
                      <Text style={styles.detailText}>{result.treatment}</Text>
                    </View>
                  )}

                  <View style={styles.saveNotice}>
                    <Text style={styles.saveNoticeText}>
                      ✅ Saved to history • {isOfflineMode && model ? "Offline" : "Online"} mode
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  container: { paddingBottom: 40, paddingHorizontal: 20, paddingTop: 20, flexGrow: 1 },
  header: { marginBottom: 32, alignItems: "center" },
  title: { fontSize: 32, fontWeight: "bold", color: "#1e293b", marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 16, color: "#64748b", textAlign: "center", lineHeight: 24, maxWidth: 600 },
  modeIndicator: { marginTop: 12 },
  modeBadge: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  modeBadgeText: { color: "#ffffff", fontSize: 12, fontWeight: "600" },
  mainContent: { flex: 1 },
  mainContentTablet: { flexDirection: "row", gap: 24 },
  uploadSection: { marginBottom: 24 },
  uploadSectionTablet: { flex: 1, marginBottom: 0 },
  sectionHeader: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: "#374151" },
  warningBox: {
    backgroundColor: "#fef3c7",
    borderColor: "#f59e0b",
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  warningText: { color: "#92400e", fontSize: 14, fontWeight: "600", textAlign: "center" },
  uploadCard: { backgroundColor: "#ffffff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0", overflow: "hidden" },
  uploadArea: { padding: 48, alignItems: "center", borderWidth: 2, borderColor: "#e2e8f0", borderStyle: "dashed", margin: 16, borderRadius: 12 },
  uploadIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#f1f5f9", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  uploadIconText: { fontSize: 24 },
  uploadTitle: { fontSize: 18, fontWeight: "600", color: "#1e293b", marginBottom: 8 },
  uploadSubtitle: { fontSize: 14, color: "#64748b", marginBottom: 24, textAlign: "center" },
  buttonRow: { flexDirection: "row", gap: 12, marginTop: 16 },
  selectButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#3b82f6", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 8, gap: 8 },
  cameraButton: { backgroundColor: "#f97316" },
  buttonDisabled: { opacity: 0.5 },
  selectButtonIcon: { fontSize: 16 },
  selectButtonText: { color: "#ffffff", fontWeight: "600", fontSize: 14 },
  imagePreview: { padding: 16 },
  previewImage: { width: "100%", height: 300, borderRadius: 12, marginBottom: 16 },
  imageActions: { flexDirection: "row", gap: 12 },
  actionButton: { flex: 1, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: "center", borderWidth: 1, borderColor: "#d1d5db" },
  analyzeButton: { backgroundColor: "#10b981", borderColor: "#10b981" },
  actionButtonText: { fontSize: 14, fontWeight: "600", color: "#374151" },
  analyzeButtonText: { color: "#ffffff" },
  resultsSection: { flex: 1 },
  resultsSectionTablet: { flex: 1 },
  resultsCard: { backgroundColor: "#ffffff", borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0", minHeight: 400 },
  emptyResults: { padding: 48, alignItems: "center", justifyContent: "center", height: 300 },
  emptyIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: "#fef3c7", alignItems: "center", justifyContent: "center", marginBottom: 16 },
  emptyIconText: { fontSize: 24 },
  emptyText: { fontSize: 16, color: "#64748b", textAlign: "center", marginBottom: 8 },
  emptySubtext: { fontSize: 14, color: "#10b981", textAlign: "center", fontWeight: "500" },
  loadingResults: { padding: 48, alignItems: "center", justifyContent: "center", height: 300 },
  loadingText: { fontSize: 16, color: "#64748b", marginTop: 16 },
  resultContent: { padding: 24 },
  resultHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 },
  resultTitle: { fontSize: 20, fontWeight: "600", color: "#1e293b" },
  resetButton: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: "#f1f5f9", borderRadius: 6 },
  resetButtonText: { fontSize: 14, color: "#64748b", fontWeight: "500" },
  resultStats: { flexDirection: "row", marginBottom: 24, gap: 16 },
  statItem: { flex: 1, backgroundColor: "#f8fafc", padding: 16, borderRadius: 8 },
  statLabel: { fontSize: 12, color: "#64748b", fontWeight: "500", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 },
  statValue: { fontSize: 18, fontWeight: "600", color: "#1e293b" },
  conditionCard: { backgroundColor: "#f8fafc", padding: 16, borderRadius: 8, marginBottom: 24 },
  conditionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  conditionLabel: { fontSize: 14, fontWeight: "600", color: "#374151" },
  conditionBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  conditionBadgeText: { fontSize: 12, fontWeight: "600", color: "#ffffff" },
  detailSection: { marginBottom: 20 },
  detailTitle: { fontSize: 16, fontWeight: "600", color: "#374151", marginBottom: 8 },
  detailText: { fontSize: 14, color: "#4b5563", lineHeight: 20 },
  saveNotice: { backgroundColor: "#ecfdf5", padding: 12, borderRadius: 8, borderWidth: 1, borderColor: "#d1fae5", marginTop: 16 },
  saveNoticeText: { fontSize: 14, color: "#065f46", textAlign: "center", fontWeight: "500" },
});