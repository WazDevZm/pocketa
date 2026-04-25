import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Colors } from '../constants';

const { width, height } = Dimensions.get('window');

export default function SplashScreenPage() {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const dot1Opacity = useRef(new Animated.Value(0.3)).current;
  const dot2Opacity = useRef(new Animated.Value(0.3)).current;
  const dot3Opacity = useRef(new Animated.Value(0.3)).current;

  const shape1Scale = useRef(new Animated.Value(0.8)).current;
  const shape2Scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    // Subtle background pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(shape1Scale, { toValue: 1.05, duration: 3000, useNativeDriver: true }),
        Animated.timing(shape1Scale, { toValue: 0.8, duration: 3000, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shape2Scale, { toValue: 1.1, duration: 4000, useNativeDriver: true }),
        Animated.timing(shape2Scale, { toValue: 0.9, duration: 4000, useNativeDriver: true }),
      ])
    ).start();

    // Logo entrance: fade + scale spring
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 55,
          friction: 9,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Sequential dot loader
    const dotAnimation = () => {
      Animated.sequence([
        Animated.timing(dot1Opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.timing(dot2Opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.timing(dot3Opacity, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.delay(220),
        Animated.parallel([
          Animated.timing(dot1Opacity, { toValue: 0.3, duration: 280, useNativeDriver: true }),
          Animated.timing(dot2Opacity, { toValue: 0.3, duration: 280, useNativeDriver: true }),
          Animated.timing(dot3Opacity, { toValue: 0.3, duration: 280, useNativeDriver: true }),
        ]),
      ]).start(() => dotAnimation());
    };

    setTimeout(dotAnimation, 900);

    const timer = setTimeout(() => {
      router.replace('/login');
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {/* Soft abstract background blobs */}
      <Animated.View style={[styles.bgShape1, { transform: [{ scale: shape1Scale }] }]} />
      <Animated.View style={[styles.bgShape2, { transform: [{ scale: shape2Scale }] }]} />
      <Animated.View style={[styles.bgShape3, { transform: [{ scale: shape1Scale }] }]} />

      {/* Center content */}
      <View style={styles.centerContent}>
        {/* Wordmark logo — no icon box, just the name */}
        <Animated.View
          style={[
            styles.logoContainer,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          <Text style={styles.logoWordmark}>pocketa</Text>
          <View style={styles.logoDot} />
        </Animated.View>

        {/* Tagline */}
        <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
          Your money, simplified.
        </Animated.Text>

        {/* Dot loader */}
        <View style={styles.dotsContainer}>
          <Animated.View style={[styles.dot, { opacity: dot1Opacity }]} />
          <Animated.View style={[styles.dot, { opacity: dot2Opacity }]} />
          <Animated.View style={[styles.dot, { opacity: dot3Opacity }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgShape1: {
    position: 'absolute',
    top: -height * 0.15,
    right: -width * 0.25,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: '#F0FFF0',
    opacity: 0.7,
  },
  bgShape2: {
    position: 'absolute',
    bottom: -height * 0.1,
    left: -width * 0.2,
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
    backgroundColor: '#F5FFF0',
    opacity: 0.5,
  },
  bgShape3: {
    position: 'absolute',
    top: height * 0.3,
    left: -width * 0.3,
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: '#EDFFD8',
    opacity: 0.4,
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  // Pure wordmark — thin weight, wide tracking, minimal
  logoWordmark: {
    fontSize: 42,
    fontWeight: '300',
    color: Colors.textPrimary,
    letterSpacing: 6,
    fontFamily: 'Inter_400Regular',
    textTransform: 'lowercase',
  },
  // Small green accent dot under the wordmark
  logoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 8,
  },
  tagline: {
    fontSize: 14,
    color: Colors.textMuted,
    marginTop: 20,
    letterSpacing: 0.4,
    fontFamily: 'Inter_400Regular',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 52,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: Colors.primary,
  },
});
