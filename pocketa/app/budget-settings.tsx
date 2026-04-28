import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '../constants';
import {
  getBudget,
  getDailySpendingLimit,
  saveBudget,
  saveDailySpendingLimit,
} from '../utils/storage';

export default function BudgetSettingsScreen() {
  const [weeklyBudget, setWeeklyBudget] = useState('500');
  const [dailyLimit, setDailyLimit] = useState('50');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const [budget, limit] = await Promise.all([getBudget(), getDailySpendingLimit()]);
      setWeeklyBudget(budget.toString());
      setDailyLimit(limit.toString());
    };

    loadSettings();
  }, []);

  const handleSave = async () => {
    const budget = parseFloat(weeklyBudget);
    const limit = parseFloat(dailyLimit);

    if (Number.isNaN(budget) || budget <= 0) {
      Alert.alert('Invalid Weekly Budget', 'Please enter a valid weekly budget amount.');
      return;
    }

    if (Number.isNaN(limit) || limit <= 0) {
      Alert.alert('Invalid Daily Limit', 'Please enter a valid daily spending limit.');
      return;
    }

    setSaving(true);
    try {
      await Promise.all([saveBudget(budget), saveDailySpendingLimit(limit)]);
      Alert.alert('Saved', 'Budget settings updated successfully.');
      router.back();
    } catch {
      Alert.alert('Error', 'Unable to save budget settings right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Budget Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Weekly Budget</Text>
          <View style={styles.inputRow}>
            <Text style={styles.currency}>K</Text>
            <TextInput
              value={weeklyBudget}
              onChangeText={setWeeklyBudget}
              keyboardType="decimal-pad"
              style={styles.input}
              placeholder="500"
              placeholderTextColor={Colors.textMuted}
            />
          </View>
          <Text style={styles.hint}>Main weekly allocation used by dashboard and insights.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Daily Spending Limit Lock</Text>
          <View style={styles.inputRow}>
            <Text style={styles.currency}>K</Text>
            <TextInput
              value={dailyLimit}
              onChangeText={setDailyLimit}
              keyboardType="decimal-pad"
              style={styles.input}
              placeholder="50"
              placeholderTextColor={Colors.textMuted}
            />
          </View>
          <Text style={styles.hint}>The app warns you when your spending exceeds this daily amount.</Text>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
          <Text style={styles.saveText}>{saving ? 'Saving...' : 'Save Budget Settings'}</Text>
        </TouchableOpacity>
      </ScrollView>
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
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  header: {
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  placeholder: {
    width: 38,
  },
  title: {
    fontSize: FontSize.xl,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  label: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    backgroundColor: Colors.background,
    paddingHorizontal: Spacing.sm,
  },
  currency: {
    fontSize: FontSize.lg,
    color: Colors.primaryDark,
    fontFamily: 'Inter_700Bold',
    marginRight: 6,
  },
  input: {
    flex: 1,
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    paddingVertical: Spacing.sm,
  },
  hint: {
    marginTop: Spacing.xs,
    color: Colors.textMuted,
    fontSize: FontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  saveButton: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 14,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontFamily: 'Inter_700Bold',
  },
});
