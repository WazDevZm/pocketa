import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button, InputField, AuthCard, Divider } from '../components';
import { Colors, Spacing, FontSize, Radius } from '../constants';

const { height } = Dimensions.get('window');

// SVG-style Google "G" icon using pure View/Text — no emoji
const GoogleIcon = () => (
  <View style={googleIconStyles.container}>
    <Text style={googleIconStyles.letter}>G</Text>
  </View>
);

// Apple icon using a simple geometric shape — no emoji
const AppleIcon = () => (
  <View style={appleIconStyles.container}>
    <Text style={appleIconStyles.letter}></Text>
  </View>
);

const googleIconStyles = StyleSheet.create({
  container: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#4285F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4285F4',
    fontFamily: 'Inter_700Bold',
    lineHeight: 14,
  },
});

const appleIconStyles = StyleSheet.create({
  container: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  letter: {
    fontSize: 16,
    color: Colors.white,
    fontFamily: 'Inter_700Bold',
    lineHeight: 20,
  },
});

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }),
    ]).start();
  }, []);

  const validateEmail = (value: string) => {
    if (!value.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
    return '';
  };

  const handleContinue = () => {
    const error = validateEmail(email);
    if (error) {
      setEmailError(error);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push('/signup');
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Decorative background blobs */}
          <View style={styles.bgShape1} />
          <View style={styles.bgShape2} />

          <Animated.View
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Wordmark header */}
            <View style={styles.header}>
              <Text style={styles.logoWordmark}>pocketa</Text>
            </View>

            {/* Auth Card */}
            <AuthCard style={styles.card}>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Sign in to continue</Text>

              {/* Email input */}
              <InputField
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (emailError) setEmailError('');
                }}
                error={emailError}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleContinue}
              />

              {/* Continue button */}
              <Button
                label="Continue with Email"
                onPress={handleContinue}
                variant="primary"
                loading={loading}
                disabled={!email.trim()}
                style={styles.continueBtn}
              />

              {/* Divider */}
              <Divider label="OR" />

              {/* Social buttons */}
              <View style={styles.socialButtons}>
                <Button
                  label="Continue with Google"
                  onPress={() => {}}
                  variant="google"
                  icon={<GoogleIcon />}
                />
                <Button
                  label="Continue with Apple"
                  onPress={() => {}}
                  variant="apple"
                  icon={<AppleIcon />}
                />
              </View>
            </AuthCard>

            {/* Sign up link */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/signup')} activeOpacity={0.7}>
                <Text style={styles.footerLink}>Create one</Text>
              </TouchableOpacity>
            </View>

            {/* Terms */}
            <Text style={styles.terms}>
              By continuing, you agree to our{' '}
              <Text style={styles.termsLink}>Terms of Service</Text>
              {' '}and{' '}
              <Text style={styles.termsLink}>Privacy Policy</Text>
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  bgShape1: {
    position: 'absolute',
    top: -60,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#EDFFD8',
    opacity: 0.6,
  },
  bgShape2: {
    position: 'absolute',
    bottom: height * 0.1,
    left: -60,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#F0FFF0',
    opacity: 0.5,
  },
  content: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
  },
  // Minimalist wordmark — light weight, spaced letters
  logoWordmark: {
    fontSize: 26,
    fontWeight: '300',
    color: Colors.textPrimary,
    letterSpacing: 5,
    fontFamily: 'Inter_400Regular',
  },
  card: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
  },
  continueBtn: {
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  socialButtons: {
    gap: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  footerText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  footerLink: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    textDecorationLine: 'underline',
  },
  terms: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
    paddingHorizontal: Spacing.md,
  },
  termsLink: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});
