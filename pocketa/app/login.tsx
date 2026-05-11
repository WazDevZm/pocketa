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
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, InputField, AuthCard, Divider } from '../components';
import { Colors, Spacing, FontSize } from '../constants';
import { getCurrentSession, resetPassword, signIn } from '../services/supabaseService';

const { height } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [emailError, setEmailError] = useState('');
  const [passError, setPassError]   = useState('');
  const [authError, setAuthError]   = useState('');
  const [loading, setLoading]       = useState(false);
  const [recovering, setRecovering] = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
    ]).start();

    void (async () => {
      const session = await getCurrentSession();
      if (session) {
        router.replace('/dashboard');
      }
    })();
  }, []);

  const validate = () => {
    let valid = true;
    if (!email.trim()) {
      setEmailError('Email is required'); valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Enter a valid email address'); valid = false;
    }
    if (!password.trim()) {
      setPassError('Password is required'); valid = false;
    }
    return valid;
  };

  const handleContinue = () => {
    if (!validate()) return;
    setLoading(true);
    setAuthError('');

    void (async () => {
      const { error } = await signIn(email.trim().toLowerCase(), password);
      setLoading(false);

      if (error) {
        setAuthError(error);
        return;
      }

      router.replace('/dashboard');
    })();
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      setEmailError('Enter the email address for your account');
      return;
    }

    setRecovering(true);
    setAuthError('');

    void (async () => {
      const { error } = await resetPassword(email.trim().toLowerCase());
      setRecovering(false);

      if (error) {
        setAuthError(error);
        return;
      }

      Alert.alert('Reset link sent', 'Check your email for password reset instructions.');
    })();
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
          {/* Background blobs */}
          <View style={styles.bgShape1} />
          <View style={styles.bgShape2} />

          <Animated.View
            style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            {/* Wordmark */}
            <View style={styles.header}>
              <Text style={styles.logoWordmark}>pocketa</Text>
            </View>

            <AuthCard style={styles.card}>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Sign in to continue</Text>

              {/* Email */}
              <InputField
                label="Email Address"
                placeholder="wazingwa@polariscloud.ai"
                value={email}
                onChangeText={(v) => { setEmail(v); if (emailError) setEmailError(''); }}
                error={emailError}
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                leftElement={
                  <Ionicons name="mail-outline" size={18} color={Colors.textMuted} />
                }
              />

              {/* Password */}
              <InputField
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={(v) => { setPassword(v); if (passError) setPassError(''); }}
                error={passError}
                isPassword
                autoComplete="password"
                returnKeyType="done"
                onSubmitEditing={handleContinue}
                leftElement={
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} />
                }
              />

              {/* Forgot password */}
              <TouchableOpacity
                style={styles.forgotRow}
                activeOpacity={0.7}
                onPress={handleForgotPassword}
                disabled={recovering || loading}
              >
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              {authError ? <Text style={styles.authError}>{authError}</Text> : null}

              {/* Sign in button */}
              <Button
                label="Sign In"
                onPress={handleContinue}
                variant="primary"
                loading={loading}
                disabled={!email.trim() || !password.trim()}
                style={styles.continueBtn}
              />

              <Divider label="OR" />

              {/* Social */}
              <View style={styles.socialButtons}>
                <Button
                  label="Continue with Google"
                  onPress={() => Alert.alert('Coming soon', 'Google sign-in is not connected yet.')}
                  variant="google"
                />
                <Button
                  label="Continue with Apple"
                  onPress={() => Alert.alert('Coming soon', 'Apple sign-in is not connected yet.')}
                  variant="apple"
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

            {/* Testing link */}
            <TouchableOpacity 
              onPress={() => router.push('/dashboard')} 
              activeOpacity={0.7}
              style={styles.testingLink}
            >
              <Text style={styles.terms}>🧪Skip to Dashboard (Testing)</Text>
              <Text style ={styles.terms}>This App is being built Wazingwa Mugala, Sofware Engineer @ Google</Text>
            </TouchableOpacity>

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
  flex: { flex: 1 },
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
  logoWordmark: {
    fontSize: 24,
    fontWeight: '300',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    fontFamily: 'Unbounded_300Light',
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
  forgotRow: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.xs,
    marginBottom: Spacing.md,
  },
  forgotText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
  },
  continueBtn: {
    marginBottom: Spacing.xs,
  },
  authError: {
    fontSize: FontSize.sm,
    color: Colors.error,
    marginBottom: Spacing.md,
    fontFamily: 'Inter_500Medium',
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
  testingLink: {
    alignSelf: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  testingText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
});
