import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import Header from '@/components/Header';

export default function HomePage() {
  return (
    <View>
        <Header title="Welcome to AgroVision" icon="home" />
    
    <ScrollView contentContainerStyle={styles.container}>
    
      <Text style={styles.title}>🌿 Welcome to AgroVision!</Text>
      <Text style={styles.subtitle}>The Fruit Disease Detection System</Text>

      <Text style={styles.paragraph}>
        Our mission is to help in identifying plant diseases efficiently. Upload an image of a fruit or fruit leaf, and our system will analyze it to detect any signs of diseases. 
        Together, let's protect our fruits and ensure a healthier harvest!
      </Text>

      <Text style={styles.sectionTitle}>🚀 How It Works</Text>
      <Text style={styles.listItem}>1. <Text style={styles.bold}>Upload Image:</Text> Go to the <Text style={styles.highlight}>Disease Recognition</Text> page and upload an image of a plant with suspected diseases.</Text>
      <Text style={styles.listItem}>2. <Text style={styles.bold}>Analysis:</Text> Our system will process the image using advanced algorithms to identify potential diseases.</Text>
      <Text style={styles.listItem}>3. <Text style={styles.bold}>Results:</Text> View the results and recommendations for further action.</Text>

      <Text style={styles.sectionTitle}>📸 Get Started</Text>
      <Text style={styles.paragraph}>
        Click on the <Text style={styles.highlight}>Disease Recognition</Text> page in the sidebar to upload an image and experience the power of our Plant Disease Recognition System!
      </Text>

      <Text style={styles.sectionTitle}>👩🏽‍💻 About Us</Text>
      <Text style={styles.paragraph}>
        Learn more about the project and its goals on the <Text style={styles.highlight}>About</Text> page.
      </Text>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    paddingBottom: 40,
    paddingHorizontal: 20,
    backgroundColor: '#f0fdf4',
    flexGrow: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 20,
    color: 'black',
  },
  paragraph: {
    fontSize: 16,
    color: 'black',
    marginBottom: 15,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
    marginTop: 20,
    marginBottom: 10,
  },
  listItem: {
    fontSize: 16,
    marginBottom: 10,
    color: 'black',
    lineHeight: 22,
  },
  bold: {
    fontWeight: 'bold',
  },
  highlight: {
    fontWeight: 'bold',
    color: '#059669',
  },
});
