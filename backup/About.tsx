import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

export default function AboutPage() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>📊 About Dataset</Text>

      <Text style={styles.paragraph}>
        This dataset is recreated using offline augmentation from multiple datasets collected from online sources.
        The original dataset can be found on a public GitHub repository.
      </Text>

      <Text style={styles.paragraph}>
        It consists of over 80,000 images of healthy and diseased fruits and fruit leaves, categorized into 83 different classes.
        The dataset is split into training and validation sets using an 80/20 ratio while preserving the directory structure.
        Additionally, a separate directory containing 33 test images is created for prediction purposes.
      </Text>

      <Text style={styles.header}>📂 Content</Text>

      <View style={styles.list}>
        <Text style={styles.listItem}>1. <Text style={styles.bold}>train</Text> (81,451 images)</Text>
        <Text style={styles.listItem}>2. <Text style={styles.bold}>test</Text> (337 images)</Text>
        <Text style={styles.listItem}>3. <Text style={styles.bold}>validation</Text> (81,451 images)</Text>
      </View>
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
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#047857',
  },
  paragraph: {
    fontSize: 16,
    color: '#065f46',
    marginBottom: 15,
    lineHeight: 22,
  },
  list: {
    marginTop: 10,
  },
  listItem: {
    fontSize: 16,
    marginBottom: 8,
    color: '#064e3b',
  },
  bold: {
    fontWeight: 'bold',
  },
});
