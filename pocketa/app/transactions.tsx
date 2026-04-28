import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, Spacing } from '../constants';
import { getExpenses, type Expense } from '../utils/storage';

export default function TransactionsScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await getExpenses();
      setExpenses(data.sort((a, b) => +new Date(b.date) - +new Date(a.date)));
    };

    load();
  }, []);

  const grouped = useMemo(() => {
    const groups: Record<string, Expense[]> = {};
    for (const exp of expenses) {
      const key = exp.date.slice(0, 10);
      groups[key] = groups[key] || [];
      groups[key].push(exp);
    }
    return groups;
  }, [expenses]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>All Transactions</Text>
          <View style={styles.placeholder} />
        </View>

        {Object.keys(grouped).length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={44} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptyText}>Your recorded expenses will appear here.</Text>
          </View>
        )}

        {Object.entries(grouped).map(([date, items]) => (
          <View key={date} style={styles.group}>
            <Text style={styles.groupTitle}>{date}</Text>
            {items.map((item) => (
              <View key={item.id} style={styles.item}>
                <View style={styles.left}>
                  <Text style={styles.category}>{item.category}</Text>
                  <Text style={styles.description}>{item.description}</Text>
                </View>
                <Text style={styles.amount}>-K{item.amount.toFixed(2)}</Text>
              </View>
            ))}
          </View>
        ))}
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
  emptyState: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    marginTop: Spacing.sm,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md,
  },
  emptyText: {
    marginTop: 2,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
  },
  group: {
    marginBottom: Spacing.md,
  },
  groupTitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.xs,
  },
  item: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  category: {
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md,
  },
  description: {
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
  },
  amount: {
    color: Colors.error,
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
  },
});
