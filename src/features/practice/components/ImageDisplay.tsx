import React from 'react';
import { Image, View, StyleSheet } from 'react-native';

interface ImageDisplayProps {
  imageUrl: string;
}

export default function ImageDisplay({ imageUrl }: ImageDisplayProps) {
  return (
    <View style={styles.container}>
      <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', borderRadius: 12, overflow: 'hidden', marginBottom: 16 },
  image: { width: '100%', height: 200, borderRadius: 12 },
});
