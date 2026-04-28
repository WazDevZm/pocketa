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
import { saveExpense, type Expense } from '../utils/storage';
import { autoCategorize, getCategorizationSuggestion } from '../utils/autoCategorize';

const CATEGORY_COLORS = {
  Food: '#7FD430',
  Transport: '#4FA8D5',
  Airtime: '#E5537A',
  School: '#F59E0B',
};

const CATEGORY_ICONS = {
  Food: 'restaurant',
  Transport: 'car',
  Airtime: 'phone-portrait',
  School: 'school',
};

export default function AddExpenseScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Food');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
    ]).start();
  }, []);

  const handleDescriptionChange = (text: string) => {
    setDescription(text);
    
    // Auto-categorize based on description
    if (text.length > 2) {
      const suggestedCategory = autoCategorize(text);
      const suggestionText = getCategorizationSuggestion(text);
      
      if (suggestionText && suggestedCategory !== selectedCategory) {
        setSuggestion(suggestionText);
        // Auto-select the suggested category
        setSelectedCategory(suggestedCategory);
        setShowCustomInput(false);
      } else {
        setSuggestion(null);
      }
    } else {
      setSuggestion(null);
    }
  };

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

    const newExpense: Expense = {
      id: Date.now().toString(),
      category: showCustomInput && customCategory ? customCategory : selectedCategory,
      amount: parseFloat(amount),
      date: new Date().toISOString(),
      description: description || selectedCategory,
      type: 'expense',
    };

    try {
      await saveExpense(newExpense);
      Alert.alert('Success', 'Expense added!', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save expense');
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
            <Text style={styles.headerTitle}>Add Expense</Text>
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

          {/* Category Selection */}
          <View style={styles.categorySection}>
            <Text style={styles.sectionLabel}>Category</Text>
            <View style={styles.categoryGrid}>
              {Object.entries(CATEGORY_ICONS).map(([category, icon]) => {
                const isSelected = selectedCategory === category && !showCustomInput;
                return (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryCard,
                      isSelected && styles.categoryCardSelected,
                      isSelected && { borderColor: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] },
                    ]}
                    activeOpacity={0.7}
                    onPress={() => {
                      setSelectedCategory(category);
                      setShowCustomInput(false);
                    }}
                  >
                    <View style={[
                      styles.categoryIconCircle,
                      { backgroundColor: isSelected ? CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] : '#E8F9D7' }
                    ]}>
                      <Ionicons
                        name={icon as any}
                        size={24}
                        color={isSelected ? '#FFFFFF' : CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS]}
                      />
                    </View>
                    <Text
                      style={[
                        styles.categoryLabel,
                        isSelected && { color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS], fontWeight: '700' },
                      ]}
                    >
                      {category}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              
              {/* Custom Category Option */}
              <TouchableOpacity
                style={[
                  styles.categoryCard,
                  showCustomInput && styles.categoryCardSelected,
                  showCustomInput && { borderColor: '#6B7280' },
                ]}
                activeOpacity={0.7}
                onPress={() => setShowCustomInput(true)}
              >
                <View style={[
                  styles.categoryIconCircle,
                  { backgroundColor: showCustomInput ? '#6B7280' : '#E5E7EB' }
                ]}>
                  <Ionicons
                    name="add"
                    size={24}
                    color={showCustomInput ? '#FFFFFF' : '#6B7280'}
                  />
                </View>
                <Text
                  style={[
                    styles.categoryLabel,
                    showCustomInput && { color: '#6B7280', fontWeight: '700' },
                  ]}
                >
                  Other
                </Text>
              </TouchableOpacity>
            </View>
            
            {/* Custom Category Input */}
            {showCustomInput && (
              <TextInput
                style={styles.customCategoryInput}
                value={customCategory}
                onChangeText={setCustomCategory}
                placeholder="Enter category name..."
                placeholderTextColor={Colors.textMuted}
                autoFocus
                maxLength={20}
              />
            )}
          </View>

          {/* Description Input */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionLabel}>Description (Optional)</Text>
            <TextInput
              style={styles.descriptionInput}
              value={description}
              onChangeText={handleDescriptionChange}
              placeholder={`e.g., Chicken Inn, Bus fare, Airtime...`}
              placeholderTextColor={Colors.textMuted}
              maxLength={50}
              returnKeyType="done"
            />
            {suggestion && (
              <View style={styles.suggestionBadge}>
                <Ionicons name="sparkles" size={14} color="#7FD430" />
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </View>
            )}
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
              {saving ? 'Saving...' : 'Add Expense'}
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
    color: Colors.textSecondary,
    fontFamily: 'Inter_700Bold',
    marginRight: Spacing.xs,
  },
  amountInput: {
    fontSize: 56,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    minWidth: 150,
    textAlign: 'left',
  },
  categorySection: {
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '31%',
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.border,
    padding: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    aspectRatio: 1,
  },
  categoryCardSelected: {
    backgroundColor: '#E8F9D7',
    borderWidth: 2,
  },
  categoryIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  categoryLabel: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    textAlign: 'center',
  },
  customCategoryInput: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_500Medium',
    borderWidth: 2,
    borderColor: '#6B7280',
    marginTop: Spacing.sm,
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
    backgroundColor: Colors.primary,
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
    color: Colors.textOnPrimary,
    fontFamily: 'Inter_700Bold',
  },
  suggestionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: '#E8F9D7',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
    marginTop: Spacing.xs,
    alignSelf: 'flex-start',
  },
  suggestionText: {
    fontSize: FontSize.xs,
    color: '#7FD430',
    fontFamily: 'Inter_600SemiBold',
  },
});
