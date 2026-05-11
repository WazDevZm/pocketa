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
import { getCurrentSession, signUp } from '../services/supabaseService';

const { height } = Dimensions.get('window');

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  dob: string;
  agreed: boolean;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  dob?: string;
  agreed?: string;
}

const Checkbox: React.FC<{ checked: boolean; onToggle: () => void }> = ({
  checked,
  onToggle,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1,    duration: 80, useNativeDriver: true }),
    ]).start();
    onToggle();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
      <Animated.View
        style={[
          styles.checkbox,
          checked && styles.checkboxChecked,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        {checked && (
          <Ionicons name="checkmark" size={14} color={Colors.textOnPrimary} />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function SignUpScreen() {
  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    dob: '',
    agreed: false,
  });
  const [errors, setErrors]   = useState<FormErrors>({});
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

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

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required';
    if (!form.lastName.trim())  e.lastName  = 'Last name is required';
    if (!form.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Enter a valid email address';
    }
    if (!form.password.trim()) {
      e.password = 'Password is required';
    } else if (form.password.length < 8) {
      e.password = 'Use at least 8 characters';
    }
    if (!form.confirmPassword.trim()) {
      e.confirmPassword = 'Please confirm your password';
    } else if (form.password !== form.confirmPassword) {
      e.confirmPassword = 'Passwords do not match';
    }
    if (!form.dob.trim())   e.dob    = 'Date of birth is required';
    if (!form.agreed)       e.agreed = 'You must agree to continue';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignUp = () => {
    if (!validate()) return;
    setLoading(true);
    setAuthError('');

    void (async () => {
      const { data, error } = await signUp(
        form.email.trim().toLowerCase(),
        form.password,
        {
          name: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
          first_name: form.firstName.trim(),
          last_name: form.lastName.trim(),
          date_of_birth: form.dob.trim(),
        }
      );

      setLoading(false);

      if (error) {
        setAuthError(error);
        return;
      }

      if (data?.session) {
        router.replace('/dashboard');
        return;
      }

      Alert.alert(
        'Verify your email',
        'Your account is ready. Check your inbox to verify your email, then sign in.'
      );
      router.replace('/login');
    })();
  };

  const formatDOB = (text: string) => {
    const c = text.replace(/\D/g, '');
    if (c.length >= 4) return c.slice(0, 2) + '/' + c.slice(2, 4) + '/' + c.slice(4, 8);
    if (c.length >= 2) return c.slice(0, 2) + '/' + c.slice(2);
    return c;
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
          <View style={styles.bgShape1} />
          <View style={styles.bgShape2} />

          <Animated.View
            style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.logoWordmark}>pocketa</Text>
            </View>

            <AuthCard style={styles.card}>
              <Text style={styles.title}>Finish signing up</Text>
              <Text style={styles.subtitle}>Just a few more details to get started</Text>

              {/* Name row */}
              <View style={styles.nameRow}>
                <InputField
                  label="First Name"
                  placeholder="John"
                  value={form.firstName}
                  onChangeText={(v) => updateField('firstName', v)}
                  error={errors.firstName}
                  autoCapitalize="words"
                  autoComplete="given-name"
                  containerStyle={styles.halfInput}
                  leftElement={
                    <Ionicons name="person-outline" size={16} color={Colors.textMuted} />
                  }
                />
                <InputField
                  label="Last Name"
                  placeholder="Doe"
                  value={form.lastName}
                  onChangeText={(v) => updateField('lastName', v)}
                  error={errors.lastName}
                  autoCapitalize="words"
                  autoComplete="family-name"
                  containerStyle={styles.halfInput}
                />
              </View>

              {/* Email */}
              <InputField
                label="Email Address"
                placeholder="you@example.com"
                value={form.email}
                onChangeText={(v) => updateField('email', v)}
                error={errors.email}
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
                leftElement={
                  <Ionicons name="mail-outline" size={18} color={Colors.textMuted} />
                }
              />

              <InputField
                label="Password"
                placeholder="Create a password"
                value={form.password}
                onChangeText={(v) => updateField('password', v)}
                error={errors.password}
                isPassword
                autoComplete="new-password"
                returnKeyType="next"
                leftElement={
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} />
                }
              />

              <InputField
                label="Confirm Password"
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChangeText={(v) => updateField('confirmPassword', v)}
                error={errors.confirmPassword}
                isPassword
                autoComplete="new-password"
                returnKeyType="next"
                leftElement={
                  <Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} />
                }
              />

              {/* Date of birth */}
              <InputField
                label="Date of Birth"
                placeholder="MM/DD/YYYY"
                value={form.dob}
                onChangeText={(v) => updateField('dob', formatDOB(v))}
                error={errors.dob}
                keyboardType="numeric"
                maxLength={10}
                leftElement={
                  <Ionicons name="calendar-outline" size={18} color={Colors.textMuted} />
                }
              />

              {/* Terms checkbox */}
              <View style={styles.checkboxRow}>
                <Checkbox
                  checked={form.agreed}
                  onToggle={() => updateField('agreed', !form.agreed)}
                />
                <View style={styles.checkboxTextWrapper}>
                  <Text style={styles.checkboxText}>
                    I agree to the{' '}
                    <Text style={styles.checkboxLink}>Terms of Service</Text>
                    {' '}and{' '}
                    <Text style={styles.checkboxLink}>Privacy Policy</Text>
                  </Text>
                  {errors.agreed && (
                    <Text style={styles.checkboxError}>{errors.agreed}</Text>
                  )}
                </View>
              </View>

              {/* Create account */}
              <Button
                label="Create Account"
                onPress={handleSignUp}
                variant="primary"
                loading={loading}
                style={styles.signUpBtn}
              />

              {authError ? <Text style={styles.authError}>{authError}</Text> : null}

              <Divider label="OR" />

              <View style={styles.socialButtons}>
                <Button
                  label="Continue with Google"
                  onPress={() => Alert.alert('Coming soon', 'Google sign-up is not connected yet.')}
                  variant="google"
                />
                <Button
                  label="Continue with Apple"
                  onPress={() => Alert.alert('Coming soon', 'Apple sign-up is not connected yet.')}
                  variant="apple"
                />
              </View>
            </AuthCard>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
                <Text style={styles.footerLink}>Sign in</Text>
              </TouchableOpacity>
            </View>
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
    top: -40,
    left: -80,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#EDFFD8',
    opacity: 0.5,
  },
  bgShape2: {
    position: 'absolute',
    bottom: height * 0.15,
    right: -60,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#F0FFF0',
    opacity: 0.4,
  },
  content: {
    flex: 1,
    paddingTop: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  logoWordmark: {
    fontSize: 20,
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
  nameRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  halfInput: {
    flex: 1,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
    marginTop: Spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxTextWrapper: {
    flex: 1,
  },
  checkboxText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
  },
  checkboxLink: {
    color: Colors.textPrimary,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  checkboxError: {
    fontSize: FontSize.xs,
    color: Colors.error,
    marginTop: 2,
    fontFamily: 'Inter_400Regular',
  },
  signUpBtn: {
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
});
