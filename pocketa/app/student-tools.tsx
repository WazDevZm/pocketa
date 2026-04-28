import React, { useEffect, useMemo, useState } from 'react';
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
  addGoalContribution,
  getSavingsGoal,
  saveSavingsGoal,
  type SavingsGoal,
} from '../utils/storage';

export default function StudentToolsScreen() {
  const [goal, setGoal] = useState<SavingsGoal | null>(null);
  const [goalTitle, setGoalTitle] = useState('Laptop Upgrade Fund');
  const [goalTarget, setGoalTarget] = useState('4500');
  const [goalDeadline, setGoalDeadline] = useState('2026-12-20');
  const [contribution, setContribution] = useState('100');

  const [totalBill, setTotalBill] = useState('240');
  const [peopleCount, setPeopleCount] = useState('4');

  const [monthlyAllowance, setMonthlyAllowance] = useState('1800');
  const [monthlyExpenses, setMonthlyExpenses] = useState('1500');

  useEffect(() => {
    const load = async () => {
      const savedGoal = await getSavingsGoal();
      if (savedGoal) {
        setGoal(savedGoal);
        setGoalTitle(savedGoal.title);
        setGoalTarget(savedGoal.targetAmount.toString());
        setGoalDeadline(savedGoal.deadline);
      }
    };
    load();
  }, []);

  const handleSaveGoal = async () => {
    const target = parseFloat(goalTarget);
    if (Number.isNaN(target) || target <= 0) {
      Alert.alert('Invalid Goal', 'Enter a valid target amount.');
      return;
    }

    const nextGoal: SavingsGoal = {
      title: goalTitle.trim() || 'Savings Goal',
      targetAmount: target,
      savedAmount: goal?.savedAmount ?? 0,
      deadline: goalDeadline.trim() || '2026-12-31',
    };

    await saveSavingsGoal(nextGoal);
    setGoal(nextGoal);
    Alert.alert('Saved', 'Savings goal updated.');
  };

  const handleAddContribution = async () => {
    const amount = parseFloat(contribution);
    if (Number.isNaN(amount) || amount <= 0) {
      Alert.alert('Invalid Amount', 'Enter a valid contribution amount.');
      return;
    }

    const updated = await addGoalContribution(amount);
    if (!updated) {
      Alert.alert('No Goal', 'Please create a savings goal first.');
      return;
    }

    setGoal(updated);
    Alert.alert('Nice!', `K${amount.toFixed(2)} added to your goal.`);
  };

  const splitPerPerson = useMemo(() => {
    const bill = parseFloat(totalBill);
    const count = parseFloat(peopleCount);
    if (Number.isNaN(bill) || Number.isNaN(count) || count <= 0) {
      return 0;
    }
    return bill / count;
  }, [totalBill, peopleCount]);

  const monthlyRunway = useMemo(() => {
    const allowance = parseFloat(monthlyAllowance);
    const spend = parseFloat(monthlyExpenses);
    if (Number.isNaN(allowance) || Number.isNaN(spend) || spend <= 0) {
      return 0;
    }
    return allowance / spend;
  }, [monthlyAllowance, monthlyExpenses]);

  const goalProgress = goal && goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount) * 100 : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Student Tools</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Goal Saver</Text>
          <TextInput
            style={styles.input}
            value={goalTitle}
            onChangeText={setGoalTitle}
            placeholder="Goal title"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={goalTarget}
            onChangeText={setGoalTarget}
            keyboardType="decimal-pad"
            placeholder="Target amount"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={goalDeadline}
            onChangeText={setGoalDeadline}
            placeholder="Deadline (YYYY-MM-DD)"
            placeholderTextColor={Colors.textMuted}
          />
          <TouchableOpacity style={styles.actionButton} onPress={handleSaveGoal}>
            <Text style={styles.actionText}>Save Goal</Text>
          </TouchableOpacity>

          {goal && (
            <View style={styles.goalBox}>
              <Text style={styles.goalName}>{goal.title}</Text>
              <Text style={styles.goalMeta}>
                K{goal.savedAmount.toFixed(2)} / K{goal.targetAmount.toFixed(2)} ({goalProgress.toFixed(0)}%)
              </Text>
              <Text style={styles.goalMeta}>Deadline: {goal.deadline}</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.min(goalProgress, 100)}%` }]} />
              </View>
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, styles.flexInput]}
                  value={contribution}
                  onChangeText={setContribution}
                  keyboardType="decimal-pad"
                  placeholder="Add contribution"
                  placeholderTextColor={Colors.textMuted}
                />
                <TouchableOpacity style={styles.smallButton} onPress={handleAddContribution}>
                  <Text style={styles.smallButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Roommate Split Calculator</Text>
          <TextInput
            style={styles.input}
            value={totalBill}
            onChangeText={setTotalBill}
            keyboardType="decimal-pad"
            placeholder="Total bill"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={peopleCount}
            onChangeText={setPeopleCount}
            keyboardType="number-pad"
            placeholder="Number of people"
            placeholderTextColor={Colors.textMuted}
          />
          <Text style={styles.result}>Each person pays: K{splitPerPerson.toFixed(2)}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Semester Runway Planner</Text>
          <TextInput
            style={styles.input}
            value={monthlyAllowance}
            onChangeText={setMonthlyAllowance}
            keyboardType="decimal-pad"
            placeholder="Monthly allowance"
            placeholderTextColor={Colors.textMuted}
          />
          <TextInput
            style={styles.input}
            value={monthlyExpenses}
            onChangeText={setMonthlyExpenses}
            keyboardType="decimal-pad"
            placeholder="Monthly expenses"
            placeholderTextColor={Colors.textMuted}
          />
          <Text style={styles.result}>Runway: {monthlyRunway.toFixed(1)} month(s)</Text>
          <Text style={styles.helperText}>
            If runway is below 1.0, reduce expenses or increase income to avoid mid-month stress.
          </Text>
        </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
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
  cardTitle: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    color: Colors.textPrimary,
    fontFamily: 'Inter_500Medium',
    marginBottom: Spacing.xs,
  },
  actionButton: {
    marginTop: Spacing.xs,
    backgroundColor: Colors.primaryDark,
    borderRadius: 12,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.sm,
  },
  goalBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  goalName: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.sm,
  },
  goalMeta: {
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  progressTrack: {
    marginTop: Spacing.xs,
    height: 8,
    borderRadius: 8,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primaryDark,
  },
  row: {
    marginTop: Spacing.xs,
    flexDirection: 'row',
    gap: Spacing.xs,
    alignItems: 'center',
  },
  flexInput: {
    flex: 1,
    marginBottom: 0,
  },
  smallButton: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  smallButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xs,
  },
  result: {
    marginTop: Spacing.xs,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
  },
  helperText: {
    marginTop: 4,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    lineHeight: 17,
  },
});
