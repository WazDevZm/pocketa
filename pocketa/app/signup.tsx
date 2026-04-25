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

// Google icon — circle with "G" letter, no emoji
const GoogleIcon = () => (
  <View style={googleIconStyles.container}>
    <Text style={googleIconStyles.letter}>G</Text>
  </View>
);

// Apple icon — plain text mark, no emoji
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

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  dob: string;
  agreed: boolean;
}

interface FormErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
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
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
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
        {checked && <Text style={styles.checkmark}>✓</Text>}
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function SignUpScreen() {
  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    email: '',
    dob: '',
    agreed: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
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

  const updateField = (field: keyof FormData, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!form.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!form.dob.trim()) newErrors.dob = 'Date of birth is required';
    if (!form.agreed) newErrors.agreed = 'You must agree to continue';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignUp = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.replace('/login');
    }, 1500);
  };

  const formatDOB = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 4) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4) + '/' + cleaned.slice(4, 8);
    }
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2);
    }
    return cleaned;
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
            style={[
              styles.content,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            {/* Back button + wordmark */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Text style={styles.backArrow}>←</Text>
              </TouchableOpacity>
              <Text style={styles.logoWordmark}>pocketa</Text>
            </View>

            {/* Auth Card */}
            <AuthCard style={styles.card}>
              <Text style={styles.title}>Finish signing up</Text>
              <Text style={styles.subtitle}>
                Just a few more details to get started
              </Text>

              {/* Name row */}
              <View style={styles.nameRow}>
                <InputField
                  label="First Name"
                  placeholder="John"
                  value={form.firstName}
                  onChangeText={(v) => updateField('firstName', v)}
                  error={errors.firstName}
                  autoCapitalize="words"
                  containerStyle={styles.halfInput}
                />
                <InputField
                  label="Last Name"
                  placeholder="Doe"
                  value={form.lastName}
                  onChangeText={(v) => updateField('lastName', v)}
                  error={errors.lastName}
                  autoCapitalize="words"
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
                autoCapitalize="none"
                autoCorrect={false}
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

              {/* Create account button */}
              <Button
                label="Create Account"
                onPress={handleSignUp}
                variant="primary"
                loading={loading}
                style={styles.signUpBtn}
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

            {/* Sign in link */}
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
  backArrow: {
    fontSize: 20,
    color: Colors.textPrimary,
    fontWeight: '400',
  },
  // Minimalist wordmark
  logoWordmark: {
    fontSize: 22,
    fontWeight: '300',
    color: Colors.textPrimary,
    letterSpacing: 4,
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
  checkmark: {
    fontSize: 13,
    color: Colors.textOnPrimary,
    fontWeight: '800',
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
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    textDecorationLine: 'underline',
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
});
