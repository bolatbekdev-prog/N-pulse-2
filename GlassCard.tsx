import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Shadows } from '../lib/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'default' | 'gradient';
}

export default function GlassCard({ children, style, onPress, variant = 'default' }: GlassCardProps) {
  const cardStyle = variant === 'gradient' ? styles.gradientCard : styles.card;
  
  if (onPress) {
    if (variant === 'gradient') {
      return (
        <TouchableOpacity
          style={[cardStyle, style]}
          onPress={onPress}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[Colors.card, Colors.cardLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.content}>{children}</View>
        </TouchableOpacity>
      );
    }
    return (
      <TouchableOpacity
        style={[cardStyle, style]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={styles.content}>{children}</View>
      </TouchableOpacity>
    );
  }

  if (variant === 'gradient') {
    return (
      <View style={[cardStyle, style]}>
        <LinearGradient
          colors={[Colors.card, Colors.cardLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.content}>{children}</View>
      </View>
    );
  }

  return (
    <View style={[cardStyle, style]}>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    ...Shadows.medium,
  },
  gradientCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    ...Shadows.medium,
  },
  content: {
    padding: 20,
  },
});
