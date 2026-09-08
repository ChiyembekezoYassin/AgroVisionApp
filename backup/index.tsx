import React, { useState } from 'react';
import Header from '@/components/Header';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';

type PredictionResult = {
  class: string;
  confidence: number;
  condition: string;
  cause: string;
  treatment: string;
};

export default function App() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const predictImage = async () => {
    if (!imageUri) return;

    setLoading(true);
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append('image', blob, 'image.jpg');

      const apiResponse = await axios.post('http://192.168.170.229:5000/predict', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult(apiResponse.data);
    } catch (error: any) {
      console.error("Prediction failed", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Welcome to AgroVision" icon="home" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>🌿 AgroVision</Text>

        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <Text style={styles.buttonText}>📸 Pick Image</Text>
        </TouchableOpacity>

        {imageUri && (
          <>
            <Image source={{ uri: imageUri }} style={styles.image} />

            <TouchableOpacity style={styles.button} onPress={predictImage}>
              <Text style={styles.buttonText}>🔍 Predict</Text>
            </TouchableOpacity>
          </>
        )}

        {loading && <ActivityIndicator size="large" color="#10b981" style={{ marginTop: 20 }} />}

        {result && (
          <View style={styles.resultBox}>
            <Text style={styles.resultTitle}>
              🧪 Prediction: <Text style={styles.resultHighlight}>{result.class}</Text>
            </Text>
            <Text style={styles.resultText}>Confidence: {(result.confidence * 100).toFixed(2)}%</Text>
            <Text style={styles.resultText}>🦠 Condition: {result.condition}</Text>
            <Text style={styles.resultText}>🌱 Cause: {result.cause}</Text>
            <Text style={styles.resultText}>💊 Treatment: {result.treatment}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0fdf4',
  },
  container: {
    paddingBottom: 100, // Enough space above footer
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#065f46',
  },
  button: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  image: {
    width: 250,
    height: 250,
    marginVertical: 20,
    borderRadius: 16,
    borderColor: '#10b981',
    borderWidth: 2,
  },
  resultBox: {
    marginTop: 20,
    backgroundColor: '#ecfdf5',
    padding: 20,
    borderRadius: 15,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#047857',
  },
  resultText: {
    fontSize: 16,
    marginBottom: 8,
    color: '#064e3b',
  },
  resultHighlight: {
    color: '#065f46',
    fontWeight: 'bold',
  },
});
