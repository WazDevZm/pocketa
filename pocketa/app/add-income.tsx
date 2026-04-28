import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../constants';
import { saveIncome, type Income } from '../utils/storage';

const INCOME_SOURCES = [
  { id: 'allowance', label: 'Allowance', icon: 'wallet' },
  { id: 'salary', label: 'Salary', icon: 'briefcase' },
  { id: 'gift', label: 'Gift', icon: 'gift' },
  { id: 'other', label: 'Other', icon: 'cash' },
];

export default function AddIncomeScreen() {
  const [selectedSource, setSelectedSource] = useState('allowance');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
    ]).start();
  }, []);

  const handleSave = async () => {
    if (!amount || isNaN(parseFloat(amount))) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount');
      return;
    }

    if (parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Amount must be greater than 0');
      return;
    }

    setSaving(true);

    const sourceLabel = INCOME_SOURCES.find((s) => s.id === selectedSource)?.label || 'Income';

    const newIncome: Income = {
      id: Date.now().toString(),
      source: sourceLabel,
      amount: parseFloat(amount),
      date: new Date().toISOString(),
      description: description || sourceLabel,
    };

    try {
      await saveIncome(newIncome);
      Alert.alert('Success', 'Income added!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save income');
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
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
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add Income</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Amount Input */}
          <View style={styles.amountSection}>
            <Text style={styles.currencySymbol}>K</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor={Colors.textMuted}
              keyboardType="decimal-pad"
              autoFocus
              maxLength={10}
            />
          </View>

          {/* Source Selection */}
          <View style={styles.sourceSection}>
            <Text style={styles.sectionLabel}>Source</Text>
            <View style={styles.sourceGrid}>
              {INCOME_SOURCES.map((source) => {
                const isSelected = selectedSource === source.id;
                return (
                  <TouchableOpacity
                    key={source.id}
                    style={[
                      styles.sourceCard,
                      isSelected && styles.sourceCardSelected,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedSource(source.id)}
                  >
                    <View style={[
                      styles.sourceIconCircle,
                      isSelected && styles.sourceIconCircleSelected
                    ]}>
                      <Ionicons
                        name={source.icon as any}
                        size={24}
                        color={isSelected ? '#FFFFFF' : '#7FD430'}
                      />
                    </View>
                    <Text
                      style={[
                        styles.sourceLabel,
                        isSelected && styles.sourceLabelSelected,
                      ]}
                    >
                      {source.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Description Input */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionLabel}>Description (Optional)</Text>
            <TextInput
              style={styles.descriptionInput}
              value={description}
              onChangeText={setDescription}
              placeholder={`e.g., Monthly allowance, Part-time job...`}
              placeholderTextColor={Colors.textMuted}
              maxLength={50}
              returnKeyType="done"
            />
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              (!amount || saving) && styles.saveButtonDisabled,
            ]}
            activeOpacity={0.8}
            onPress={handleSave}
            disabled={!amount || saving}
          >
            <Text style={styles.saveButtonText}>
              {saving ? 'Saving...' : 'Add Income'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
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
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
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
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  placeholder: {
    width: 40,
  },
  amountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxxl,
    paddingVertical: Spacing.xl,
  },
  currencySymbol: {
    fontSize: 48,
    fontWeight: '700',
    color: '#7FD430',
    fontFamily: 'Inter_700Bold',
    marginRight: Spacing.xs,
  },
  amountInput: {
    fontSize: 56,
    fontWeight: '700',
    color: '#7FD430',
    fontFamily: 'Inter_700Bold',
    minWidth: 150,
    textAlign: 'left',
  },
  sourceSection: {
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.md,
  },
  sourceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sourceCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    minHeight: 110,
  },
  sourceCardSelected: {
    backgroundColor: '#E8F9D7',
    borderColor: '#7FD430',
    borderWidth: 2,
  },
  sourceIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F9D7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  sourceIconCircleSelected: {
    backgroundColor: '#7FD430',
  },
  sourceLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  sourceLabelSelected: {
    color: '#7FD430',
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  descriptionSection: {
    marginBottom: Spacing.xl,
  },
  descriptionInput: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  saveButton: {
    backgroundColor: '#7FD430',
    borderRadius: 16,
    padding: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  saveButtonDisabled: {
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  saveButtonText: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
});
