import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../constants';
import { generateAIInsights } from '../services/aiService';
import {
  getExpenses,
  getWeekExpenses,
  getWeekTotalSpent,
  getBudget,
  getWeekSpendingByCategory,
  type Expense,
} from '../utils/storage';

interface Insight {
  id: string;
  type: 'warning' | 'tip' | 'achievement';
  icon: string;
  title: string;
  message: string;
  color: string;
}

interface AnalysisSummary {
  score: number;
  scoreLabel: string;
  averageDailySpend: number;
  strongestDay: string;
  topCategory: string;
  topCategoryShare: number;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

const getLastNDaysExpenses = (expenses: Expense[], days: number): Expense[] => {
  const now = new Date();
  const threshold = new Date(now);
  threshold.setDate(now.getDate() - days + 1);
  threshold.setHours(0, 0, 0, 0);
  return expenses.filter((exp) => new Date(exp.date) >= threshold);
};

const buildSummary = (
  expenses30d: Expense[],
  budget: number,
  weekTotal: number,
  weekCategorySpending: Record<string, number>
): AnalysisSummary => {
  const total30d = expenses30d.reduce((sum, exp) => sum + exp.amount, 0);
  const averageDailySpend = total30d / 30;

  const dayTotals = expenses30d.reduce((acc, exp) => {
    const day = new Date(exp.date).getDay();
    acc[day] = (acc[day] || 0) + exp.amount;
    return acc;
  }, {} as Record<number, number>);

  const strongestDayEntry = Object.entries(dayTotals).sort((a, b) => b[1] - a[1])[0];
  const strongestDay = strongestDayEntry ? DAY_NAMES[Number(strongestDayEntry[0])] : 'N/A';

  const topCategoryEntry = Object.entries(weekCategorySpending).sort((a, b) => b[1] - a[1])[0];
  const topCategory = topCategoryEntry ? topCategoryEntry[0] : 'N/A';
  const topCategoryShare = weekTotal > 0 && topCategoryEntry ? (topCategoryEntry[1] / weekTotal) * 100 : 0;

  const budgetPace = budget > 0 ? (weekTotal / budget) * 100 : 0;
  const rawScore = 100 - budgetPace * 0.45 - topCategoryShare * 0.25 - averageDailySpend * 0.06;
  const score = clamp(Math.round(rawScore), 0, 100);

  let scoreLabel = 'Needs Attention';
  if (score >= 75) scoreLabel = 'Healthy';
  else if (score >= 55) scoreLabel = 'Moderate';

  return {
    score,
    scoreLabel,
    averageDailySpend,
    strongestDay,
    topCategory,
    topCategoryShare,
  };
};

export default function InsightsScreen() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [patterns, setPatterns] = useState<string[]>([]);
  const [actions, setActions] = useState<string[]>([]);
  const [summary, setSummary] = useState<AnalysisSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadInsights();
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  const loadInsights = async () => {
    try {
      const [allExpenses, expenses, totalSpent, budget, categorySpending] = await Promise.all([
        getExpenses(),
        getWeekExpenses(),
        getWeekTotalSpent(),
        getBudget(),
        getWeekSpendingByCategory(),
      ]);

      const expenses30d = getLastNDaysExpenses(allExpenses, 30);
      const summaryData = buildSummary(expenses30d, budget, totalSpent, categorySpending);
      setSummary(summaryData);

      const generatedInsights: Insight[] = [];
      const generatedPatterns: string[] = [];
      const generatedActions: string[] = [];

      // Try to get AI-enhanced insights
      const aiInsights = await generateAIInsights({
        totalSpent,
        weeklyBudget: budget,
        categorySpending,
        daysIntoWeek,
      });

      // Add AI insights if available
      if (aiInsights.length > 0) {
        aiInsights.forEach((insight, index) => {
          generatedInsights.push({
            id: `ai-${index}`,
            type: 'tip',
            icon: 'sparkles',
            title: 'AI Insight',
            message: insight,
            color: '#9333EA',
          });
        });
      }

      // Calculate spending rate
      const percentSpent = budget > 0 ? (totalSpent / budget) * 100 : 0;
      const daysIntoWeek = new Date().getDay() || 7;
      const expectedSpent = (budget / 7) * daysIntoWeek;
      const spendingRate = totalSpent / expectedSpent;

      const weekdayTotals = expenses30d.reduce((acc, exp) => {
        const day = new Date(exp.date).getDay();
        acc[day] = (acc[day] || 0) + exp.amount;
        return acc;
      }, {} as Record<number, number>);

      const weekend = (weekdayTotals[0] || 0) + (weekdayTotals[6] || 0);
      const weekday = Object.entries(weekdayTotals)
        .filter(([day]) => day !== '0' && day !== '6')
        .reduce((sum, [, amount]) => sum + amount, 0);

      if (weekend > weekday * 0.6) {
        generatedPatterns.push('You spend more on weekends than weekdays.');
        generatedActions.push('Set a weekend cap and pre-plan Saturday/Sunday purchases.');
      }

      const mondayTransport = expenses30d
        .filter((exp) => new Date(exp.date).getDay() === 1 && exp.category === 'Transport')
        .reduce((sum, exp) => sum + exp.amount, 0);

      const nonMondayTransport = expenses30d
        .filter((exp) => new Date(exp.date).getDay() !== 1 && exp.category === 'Transport')
        .reduce((sum, exp) => sum + exp.amount, 0);

      if (mondayTransport > 0 && mondayTransport > nonMondayTransport * 0.35) {
        generatedPatterns.push('Transport spending spikes on Mondays.');
        generatedActions.push('Batch Monday trips and leave earlier to reduce transport costs.');
      }

      // Insight 1: Spending pace
      if (spendingRate > 1.5) {
        generatedInsights.push({
          id: '1',
          type: 'warning',
          icon: 'speedometer',
          title: 'Spending Too Fast!',
          message: `You have spent ${percentSpent.toFixed(0)}% of your money in ${daysIntoWeek} days. Slow down to make it last! 🐢`,
          color: Colors.error,
        });
        generatedActions.push('Use essentials-only mode for the next 48 hours.');
      } else if (spendingRate < 0.7) {
        generatedInsights.push({
          id: '1',
          type: 'achievement',
          icon: 'trophy',
          title: 'Great Job!',
          message: `You are pacing yourself well! Keep it up and you will have money left over. 🎉`,
          color: '#7FD430',
        });
      }

      // Insight 2: Category-specific advice
      const topCategory = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0];
      if (topCategory && topCategory[1] > totalSpent * 0.5) {
        const categoryName = topCategory[0];
        let advice = '';
        
        if (categoryName === 'Food') {
          advice = 'Try meal prepping or eating at home more often to save money.';
        } else if (categoryName === 'Transport') {
          advice = 'Consider walking short distances or carpooling to reduce transport costs.';
        } else if (categoryName === 'Airtime') {
          advice = 'Look for bundle deals or use free WiFi when available.';
        }

        if (advice) {
          generatedInsights.push({
            id: '2',
            type: 'tip',
            icon: 'bulb',
            title: `${categoryName} Spending High`,
            message: advice,
            color: '#F59E0B',
          });
          generatedPatterns.push(`${categoryName} contributes ${((topCategory[1] / Math.max(totalSpent, 1)) * 100).toFixed(0)}% of this week's spend.`);
          generatedActions.push(`Create a hard ${categoryName} sub-budget for the next 7 days.`);
        }
      }

      // Insight 3: Weekly pattern
      if (expenses.length > 0) {
        const recentExpenses = expenses.slice(-3);
        const avgRecent = recentExpenses.reduce((sum, e) => sum + e.amount, 0) / recentExpenses.length;
        
        if (avgRecent > budget / 7) {
          generatedInsights.push({
            id: '3',
            type: 'warning',
            icon: 'trending-up',
            title: 'Recent Spending Spike',
            message: 'Your last few expenses were higher than usual. Try to cut back for the rest of the week.',
            color: Colors.error,
          });
        }
      }

      // Insight 4: Budget milestone
      if (percentSpent >= 90) {
        generatedInsights.push({
          id: '4',
          type: 'warning',
          icon: 'alert-circle',
          title: 'Almost Out of Budget!',
          message: 'You have less than 10% of your budget left. Time for survival mode! 😅',
          color: Colors.error,
        });
        generatedActions.push('Freeze optional purchases until your budget resets.');
      } else if (percentSpent >= 75) {
        generatedInsights.push({
          id: '4',
          type: 'tip',
          icon: 'information-circle',
          title: 'Budget Running Low',
          message: 'You have used 75% of your budget. Focus on essentials for the rest of the week.',
          color: '#F59E0B',
        });
        generatedActions.push('Keep daily spending to essentials only for the remaining days.');
      }

      // Insight 5: Positive reinforcement
      if (expenses.length === 0) {
        generatedInsights.push({
          id: '5',
          type: 'tip',
          icon: 'rocket',
          title: 'Start Tracking!',
          message: 'Add your first expense to get personalized insights and tips.',
          color: '#4FA8D5',
        });
      }

      if (generatedPatterns.length === 0) {
        generatedPatterns.push('No strong risk patterns detected yet. Keep logging to improve accuracy.');
      }

      if (generatedActions.length === 0) {
        generatedActions.push('Continue daily tracking and review your top category every weekend.');
      }

      setInsights(generatedInsights);
      setPatterns(generatedPatterns.slice(0, 4));
      setActions(generatedActions.slice(0, 4));
    } catch (error) {
      console.error('Error loading insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIconColor = (type: string) => {
    switch (type) {
      case 'warning': return Colors.error;
      case 'tip': return '#F59E0B';
      case 'achievement': return '#7FD430';
      default: return Colors.textSecondary;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>AI Insights 🤖</Text>
              <Text style={styles.subtitle}>Smart tips for your spending</Text>
            </View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Insights List */}
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Analyzing your spending...</Text>
            </View>
          ) : insights.length > 0 ? (
            <>
              {summary && (
                <View style={styles.summaryCard}>
                  <View style={styles.summaryHeader}>
                    <Text style={styles.summaryTitle}>Personal Analysis Summary</Text>
                    <Text style={styles.summaryScore}>{summary.score}/100</Text>
                  </View>
                  <Text style={styles.summaryStatus}>{summary.scoreLabel} money behavior</Text>
                  <Text style={styles.summaryMeta}>Avg daily spend: K{summary.averageDailySpend.toFixed(2)}</Text>
                  <Text style={styles.summaryMeta}>Highest spend day: {summary.strongestDay}</Text>
                  <Text style={styles.summaryMeta}>
                    Dominant category: {summary.topCategory} ({summary.topCategoryShare.toFixed(0)}%)
                  </Text>
                </View>
              )}

              {insights.map((insight) => (
                <View
                  key={insight.id}
                  style={[
                    styles.insightCard,
                    { borderLeftColor: insight.color, borderLeftWidth: 4 },
                  ]}
                >
                  <View style={[styles.iconCircle, { backgroundColor: `${insight.color}20` }]}> 
                    <Ionicons name={insight.icon as any} size={24} color={insight.color} />
                  </View>
                  <View style={styles.insightContent}>
                    <Text style={styles.insightTitle}>{insight.title}</Text>
                    <Text style={styles.insightMessage}>{insight.message}</Text>
                  </View>
                </View>
              ))}

              <View style={styles.listCard}>
                <Text style={styles.listTitle}>Detected Spending Patterns</Text>
                {patterns.map((item, index) => (
                  <Text key={`${item}-${index}`} style={styles.listItem}>• {item}</Text>
                ))}
              </View>

              <View style={styles.listCard}>
                <Text style={styles.listTitle}>AI Suggestions For You</Text>
                {actions.map((item, index) => (
                  <Text key={`${item}-${index}`} style={styles.listItem}>• {item}</Text>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="analytics-outline" size={64} color={Colors.textMuted} />
              <Text style={styles.emptyText}>No insights yet</Text>
              <Text style={styles.emptySubtext}>
                Start tracking your expenses to get personalized AI insights
              </Text>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color={Colors.textSecondary} />
            <Text style={styles.infoText}>
              Insights are generated based on your spending patterns and updated in real-time.
            </Text>
          </View>
        </Animated.View>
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
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  content: {
    paddingTop: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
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
  loadingContainer: {
    paddingVertical: Spacing.xxxl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
  },
  insightCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  insightMessage: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    marginTop: Spacing.xs,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  infoCard: {
    backgroundColor: '#E8F9D7',
    borderRadius: 12,
    padding: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    marginTop: Spacing.lg,
  },
  infoText: {
    flex: 1,
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  summaryTitle: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  summaryScore: {
    fontSize: FontSize.lg,
    color: Colors.primaryDark,
    fontFamily: 'Inter_700Bold',
  },
  summaryStatus: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 6,
  },
  summaryMeta: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  listCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listTitle: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.xs,
  },
  listItem: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
    marginBottom: 2,
  },
});
