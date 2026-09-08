import React from 'react';
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';

export default function HomePage() {
  return (
  
               
    <ScrollView contentContainerStyle={styles.container}>
      <Image
              source={require('../assets/images/bg.png')}
              style={{
                
              }}
            />
      <Text style={styles.title}>About Dataset</Text>

      <Text style={styles.paragraph}>
        This dataset is recreated using offline augmentation from maltiple datasets collected from online sources.
                This dataset consists of eight thousand images of healthy and diseased fruits and fruit leaves which is categorized into 83 different classes.The total dataset is divided into 80/20 ratio of training and validation set preserving the directory structure.
                A new directory containing 33 test images is created later for prediction purpose.
      </Text>

      <Text style={styles.listItem}>1. <Text style={styles.bold}>train</Text>(81451 images)</Text>
      <Text style={styles.listItem}>2. <Text style={styles.bold}>test</Text>(337 images)</Text>
      <Text style={styles.listItem}>3. <Text style={styles.bold}>validation</Text>(81451 images)</Text>
      <Text style={styles.paragraph}>
        The proposed system will leverage deep learning techniques to analyze
fruit images and provide real-time insights into disease presence, ultimately aiding in
better decision-making and reducing food waste
      </Text>

    </ScrollView>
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
    color: '#047857',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 20,
    color: '#065f46',
  },
  paragraph: {
    fontSize: 16,
    color: '#065f46',
    marginBottom: 15,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#064e3b',
    marginTop: 20,
    marginBottom: 10,
  },
  listItem: {
    fontSize: 16,
    marginBottom: 10,
    color: '#064e3b',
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