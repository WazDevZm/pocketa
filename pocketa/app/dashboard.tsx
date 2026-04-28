import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PieChart, BarChart } from 'react-native-chart-kit';
import { Colors, Spacing, FontSize } from '../constants';
import {
  getBudget,
  getDailySpendingLimit,
  getExpenses,
  getWeekExpenses,
  getWeekSpendingByCategory,
  getWeekTotalSpent,
  getUserData,
  getNotificationsEnabled,
  saveExpense,
  type Expense,
} from '../utils/storage';
import { sendSpendingHabitNotification } from '../utils/notifications';

const { width } = Dimensions.get('window');

const CATEGORY_COLORS = {
  Food: '#7FD430',
  Transport: '#4FA8D5',
  Airtime: '#E5537A',
  School: '#F59E0B',
};

const LIGHT_GREEN = '#E8F9D7'; // Light green for backgrounds

const CATEGORY_ICONS = {
  Food: 'restaurant',
  Transport: 'car',
  Airtime: 'phone-portrait',
  School: 'school',
};

const DAILY_REMINDER_TIMES = [
  { time: '08:00', label: 'Morning plan' },
  { time: '13:00', label: 'Midday check-in' },
  { time: '20:00', label: 'Evening review' },
];

const getSpendingPatternInsights = (weekExpenses: Expense[]): string[] => {
  if (!weekExpenses.length) {
    return ['Start adding expenses to unlock smart behavior patterns.'];
  }

  const byWeekday: Record<number, number> = {};
  const byWeekdayCount: Record<number, number> = {};
  const byCategoryWeekday: Record<string, Record<number, number>> = {};

  for (const exp of weekExpenses) {
    const day = new Date(exp.date).getDay();
    byWeekday[day] = (byWeekday[day] || 0) + exp.amount;
    byWeekdayCount[day] = (byWeekdayCount[day] || 0) + 1;
    byCategoryWeekday[exp.category] = byCategoryWeekday[exp.category] || {};
    byCategoryWeekday[exp.category][day] = (byCategoryWeekday[exp.category][day] || 0) + exp.amount;
  }

  const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekdays = Object.entries(byWeekday).sort((a, b) => b[1] - a[1]);
  const insights: string[] = [];

  if (weekdays.length > 0) {
    const [peakDay] = weekdays[0];
    insights.push(`Highest spending day this week: ${dayName[Number(peakDay)]}.`);
  }

  const weekendTotal = (byWeekday[0] || 0) + (byWeekday[6] || 0);
  const weekdayTotal = Object.entries(byWeekday)
    .filter(([day]) => day !== '0' && day !== '6')
    .reduce((sum, [, amount]) => sum + amount, 0);

  if (weekendTotal > weekdayTotal * 0.6) {
    insights.push('You tend to spend more on weekends; plan a tighter Saturday/Sunday cap.');
  }

  const transportMonday = byCategoryWeekday.Transport?.[1] || 0;
  const transportRest = Object.entries(byCategoryWeekday.Transport || {})
    .filter(([day]) => day !== '1')
    .reduce((sum, [, amount]) => sum + amount, 0);

  if (transportMonday > 0 && transportMonday > transportRest * 0.5) {
    insights.push('Transport costs spike on Mondays; consider bundling your first-day trips.');
  }

  return insights.slice(0, 3);
};

type SurvivalModeAdvice = {
  title: string;
  message: string;
  emoji: string;
  notificationTag?: string;
  notificationTitle?: string;
  notificationBody?: string;
};

const getSurvivalModeAdvice = (
  weeklyBudget: number,
  totalSpent: number,
  categoryTotals: Record<string, number>,
  expenses: Expense[],
  daysRemainingInWeek: number
): SurvivalModeAdvice => {
  if (!expenses.length) {
    return {
      title: 'Survival Mode Tips',
      message: 'Track 3 expenses today. Awareness is your best protection against overspending.',
      emoji: '🌱',
    };
  }

  const percentSpent = weeklyBudget > 0 ? (totalSpent / weeklyBudget) * 100 : 0;
  const dayOfWeek = new Date().getDay() || 7;
  const expectedSpendByNow = (weeklyBudget / 7) * dayOfWeek;
  const spendingRate = expectedSpendByNow > 0 ? totalSpent / expectedSpendByNow : 0;
  const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
  const remaining = Math.max(weeklyBudget - totalSpent, 0);
  const safeDays = Math.max(daysRemainingInWeek, 1);
  const safeDailyLimit = remaining / safeDays;

  if (remaining > 0 && safeDailyLimit < 20) {
    return {
      title: 'End of Month Survival Mode',
      message: `You have K${remaining.toFixed(0)} for ${safeDays} days. Daily limit: K${safeDailyLimit.toFixed(0)}.`,
      emoji: '🧠',
      notificationTag: 'survival-mode',
      notificationTitle: 'Survival Mode Activated',
      notificationBody: `Low balance mode: K${remaining.toFixed(0)} left for ${safeDays} days.`,
    };
  }

  if (percentSpent >= 100) {
    return {
      title: 'Critical Survival Mode',
      message: 'You are over budget. Freeze non-essential spending and buy essentials only.',
      emoji: '🚨',
      notificationTag: 'over-budget',
      notificationTitle: 'Over Budget Alert',
      notificationBody: 'You are over budget. Use essentials-only mode for the rest of the week.',
    };
  }

  if (spendingRate > 1.25) {
    return {
      title: 'Spending Too Fast',
      message: 'Your pace is high. Set a strict spending cap for the rest of today.',
      emoji: '⏱️',
      notificationTag: 'fast-spend',
      notificationTitle: 'Spending Pace Warning',
      notificationBody: 'You are spending faster than your weekly plan. Slow down today.',
    };
  }

  if (topCategory && topCategory[1] > totalSpent * 0.5) {
    const category = topCategory[0];
    const categoryTips: Record<string, string> = {
      Food: 'Food is your biggest spend. Meal prep and avoid impulse snacks tomorrow.',
      Transport: 'Transport is high. Combine trips and walk short distances to save.',
      Airtime: 'Airtime/data is high. Use WiFi and stick to one controlled bundle.',
      School: 'School costs are high. Prioritize essentials and delay non-urgent extras.',
    };

    return {
      title: `${category} Is Draining Budget`,
      message: categoryTips[category] || `You are overspending on ${category}. Set a category cap.`,
      emoji: '🎯',
      notificationTag: `category-${category.toLowerCase()}`,
      notificationTitle: `${category} Spending High`,
      notificationBody: `Most of your spending is ${category}. Try one low-cost alternative today.`,
    };
  }

  if (percentSpent >= 75) {
    return {
      title: 'Protect What Is Left',
      message: 'You are in the final stretch. Keep spending to essentials until reset day.',
      emoji: '🛡️',
      notificationTag: 'budget-low',
      notificationTitle: 'Budget Running Low',
      notificationBody: 'You have used most of your budget. Focus on essentials now.',
    };
  }

  return {
    title: 'Survival Mode Tips',
    message: 'Nice control so far. Keep daily tracking and maintain one no-spend period each day.',
    emoji: '😄',
  };
};

export default function DashboardScreen() {
  const [weeklyBudget, setWeeklyBudget] = useState(500);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categoryTotals, setCategoryTotals] = useState<Record<string, number>>({});
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [userName, setUserName] = useState('Wazingwa');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [dailySpendingLimit, setDailySpendingLimit] = useState(50);
  const [todaySpent, setTodaySpent] = useState(0);
  const [patternInsights, setPatternInsights] = useState<string[]>([]);
  const [noSpendStreakDays, setNoSpendStreakDays] = useState(0);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  // Load data from storage on mount and when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const [budget, allExpenses, weekExpenses, spending, total, userData, notificationsSetting, limit] = await Promise.all([
        getBudget(),
        getExpenses(),
        getWeekExpenses(),
        getWeekSpendingByCategory(),
        getWeekTotalSpent(),
        getUserData(),
        getNotificationsEnabled(),
        getDailySpendingLimit(),
      ]);

      setWeeklyBudget(budget);
      setExpenses(weekExpenses);
      setCategoryTotals(spending);
      setTotalSpent(total);
      setNotificationsEnabled(notificationsSetting);
      setDailySpendingLimit(limit);

      const today = new Date();
      const todayKey = today.toISOString().slice(0, 10);
      const spentToday = weekExpenses
        .filter((exp) => exp.date.slice(0, 10) === todayKey)
        .reduce((sum, exp) => sum + exp.amount, 0);

      setTodaySpent(spentToday);
      setPatternInsights(getSpendingPatternInsights(weekExpenses));

      const sumsByDay = allExpenses.reduce((acc, exp) => {
        const key = exp.date.slice(0, 10);
        acc[key] = (acc[key] || 0) + exp.amount;
        return acc;
      }, {} as Record<string, number>);

      let streak = 0;
      const cursor = new Date();
      for (let i = 0; i < 30; i += 1) {
        const key = cursor.toISOString().slice(0, 10);
        const dayTotal = sumsByDay[key] || 0;
        if (dayTotal <= 0) {
          streak += 1;
        } else {
          break;
        }
        cursor.setDate(cursor.getDate() - 1);
      }
      setNoSpendStreakDays(streak);
      
      if (userData && userData.name) {
        // Get first name only
        const firstName = userData.name.split(' ')[0];
        setUserName(firstName);
      }

      const daysRemainingInWeek = Math.max(7 - (today.getDay() || 7), 1);
      const advice = getSurvivalModeAdvice(
        budget,
        total,
        spending,
        weekExpenses,
        daysRemainingInWeek
      );
      if (advice.notificationTag && advice.notificationTitle && advice.notificationBody) {
        await sendSpendingHabitNotification(
          advice.notificationTag,
          advice.notificationTitle,
          advice.notificationBody,
          notificationsSetting
        );
      }

      if (spentToday > limit) {
        await sendSpendingHabitNotification(
          'daily-limit-exceeded',
          'Daily Limit Exceeded',
          `You spent K${spentToday.toFixed(0)} today. Limit is K${limit.toFixed(0)}.`,
          notificationsSetting
        );
      }

      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      ]).start();
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdd = async (category: Expense['category']) => {
    Alert.prompt(
      `Add ${category} Expense`,
      'Enter amount (K)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async (amount) => {
            if (amount && !isNaN(parseFloat(amount))) {
              const newExpense: Expense = {
                id: Date.now().toString(),
                category,
                amount: parseFloat(amount),
                date: new Date().toISOString(),
                description: category,
              };

              try {
                await saveExpense(newExpense);
                await loadData(); // Reload data
                Alert.alert('Success', 'Expense added!');
              } catch (error) {
                Alert.alert('Error', 'Failed to save expense');
              }
            }
          },
        },
      ],
      'plain-text'
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const remaining = weeklyBudget - totalSpent;
  const percentSpent = weeklyBudget > 0 ? (totalSpent / weeklyBudget) * 100 : 0;
  const daysRemainingInWeek = Math.max(7 - (new Date().getDay() || 7), 1);
  const limitExceededToday = todaySpent > dailySpendingLimit;

  // Prepare pie chart data
  const pieData = Object.entries(categoryTotals).map(([category, amount]) => ({
    name: category,
    amount: amount,
    color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS],
    legendFontColor: Colors.textSecondary,
    legendFontSize: 13,
  }));

  // Show message if no data
  const hasData = pieData.length > 0;

  // Prepare bar chart data for weekly trend
  const barData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [45, 80, 60, 95, 50, 30, 0], // Sample data
      },
    ],
  };

  const isOverspending = percentSpent > 80;
  const survivalAdvice = getSurvivalModeAdvice(
    weeklyBudget,
    totalSpent,
    categoryTotals,
    expenses,
    daysRemainingInWeek
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Hello, {userName}! 👋</Text>
              <Text style={styles.subtitle}>Track your spending</Text>
            </View>
            <TouchableOpacity 
              style={styles.profileButton}
              onPress={() => router.push('/profile')}
            >
              <Ionicons name="person-circle-outline" size={32} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Budget Overview Card */}
          <View style={styles.budgetCard}>
            <View style={styles.budgetHeader}>
              <Text style={styles.budgetLabel}>Weekly Budget</Text>
              <View style={styles.budgetBadge}>
                <Text style={styles.budgetBadgeText}>
                  {Math.round(percentSpent)}% used
                </Text>
              </View>
            </View>

            <View style={styles.budgetAmounts}>
              <View style={styles.spentSection}>
                <Text style={styles.budgetAmount}>K{totalSpent.toFixed(2)}</Text>
                <Text style={styles.budgetSubtext}>spent this week</Text>
              </View>
              <View style={styles.remainingBox}>
                <Text style={styles.remainingLabel}>Left to spend</Text>
                <Text style={[styles.remainingAmount, remaining < 0 && styles.negativeAmount]}>
                  K{remaining.toFixed(2)}
                </Text>
              </View>
            </View>

            {/* Daily Budget Info */}
            <View style={styles.dailyBudgetRow}>
              <Ionicons name="calendar-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.dailyBudgetText}>
                Daily budget: K{(weeklyBudget / 7).toFixed(2)} • 
                Today's spending: K{(totalSpent / 7).toFixed(2)}
              </Text>
            </View>

            {/* Progress bar */}
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width: `${Math.min(percentSpent, 100)}%`,
                    backgroundColor: isOverspending ? Colors.error : Colors.primary,
                  },
                ]}
              />
            </View>

            {/* Warning */}
            {isOverspending && (
              <View style={styles.warningBox}>
                <Ionicons name="warning-outline" size={18} color={Colors.error} />
                <Text style={styles.warningText}>
                  You're overspending! Consider cutting back 😄
                </Text>
              </View>
            )}

            {/* Spending Too Fast Warning */}
            {!isOverspending && percentSpent > 50 && percentSpent <= 80 && (
              <View style={styles.cautionBox}>
                <Ionicons name="alert-circle-outline" size={18} color="#F59E0B" />
                <Text style={styles.cautionText}>
                  You're spending too fast! Pace yourself 🐢
                </Text>
              </View>
            )}

            <View style={[styles.dailyLimitBox, limitExceededToday && styles.dailyLimitBoxDanger]}>
              <View style={styles.dailyLimitHeader}>
                <Ionicons
                  name={limitExceededToday ? 'warning' : 'lock-closed-outline'}
                  size={16}
                  color={limitExceededToday ? Colors.error : Colors.textSecondary}
                />
                <Text style={styles.dailyLimitTitle}>Daily Spending Limit Lock</Text>
              </View>
              <Text style={styles.dailyLimitText}>
                Limit: K{dailySpendingLimit.toFixed(0)} | Today: K{todaySpent.toFixed(2)}
              </Text>
              {limitExceededToday && (
                <Text style={styles.dailyLimitWarning}>
                  You have exceeded today's limit. Keep the rest of today essentials-only.
                </Text>
              )}
            </View>
          </View>

          {/* Quick Add Income */}
          <View style={styles.toolsCard}>
            <View style={styles.toolsHeader}>
              <Text style={styles.toolsTitle}>Student Power Tools</Text>
              <View style={styles.streakBadge}>
                <Text style={styles.streakBadgeText}>No-spend streak: {noSpendStreakDays} day(s)</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.toolsButton}
              activeOpacity={0.7}
              onPress={() => router.push('/student-tools')}
            >
              <Ionicons name="flash-outline" size={20} color={Colors.textPrimary} />
              <Text style={styles.toolsButtonText}>
                Goal Saver, Split Calculator, and Semester Runway Planner
              </Text>
              <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Quick Add Income */}
          <View style={styles.quickAddSection}>
            <TouchableOpacity
              style={styles.incomeButton}
              activeOpacity={0.7}
              onPress={() => router.push('/add-income')}
            >
              <View style={styles.incomeIconCircle}>
                <Ionicons name="arrow-down" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.incomeButtonText}>Record Income</Text>
                <Text style={styles.incomeSubtext}>Add money received</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Voice Input */}
          <View style={styles.quickAddSection}>
            <TouchableOpacity
              style={styles.voiceButton}
              activeOpacity={0.7}
              onPress={() => router.push('/voice-expense')}
            >
              <View style={styles.voiceIconCircle}>
                <Ionicons name="mic" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.voiceButtonText}>Voice Input 🎤</Text>
                <Text style={styles.voiceSubtext}>Say your expense</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Quick Add Expense */}
          <View style={styles.quickAddSection}>
            <TouchableOpacity
              style={styles.expenseButton}
              activeOpacity={0.7}
              onPress={() => router.push('/add-expense')}
            >
              <View style={styles.expenseIconCircle}>
                <Ionicons name="arrow-up" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.categoryInfo}>
                <Text style={styles.expenseButtonText}>Record Expense</Text>
                <Text style={styles.expenseSubtext}>Track your spending</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Spending Breakdown - Pie Chart */}
          <View style={styles.chartCard}>
            <Text style={styles.sectionTitle}>Spending Breakdown</Text>
            {hasData ? (
              <View style={styles.chartContainer}>
                <PieChart
                  data={pieData}
                  width={width - Spacing.lg * 2 - 32}
                  height={200}
                  chartConfig={{
                    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  }}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="15"
                  absolute
                  hasLegend={true}
                />
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="pie-chart-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No expenses yet</Text>
                <Text style={styles.emptySubtext}>Add your first expense to see the breakdown</Text>
              </View>
            )}
          </View>

          {/* Weekly Trend - Bar Chart */}
          <View style={styles.chartCard}>
            <Text style={styles.sectionTitle}>This Week's Trend</Text>
            <View style={styles.chartContainer}>
              <BarChart
                data={barData}
                width={width - Spacing.lg * 2 - 32}
                height={200}
                yAxisLabel="K"
                yAxisSuffix=""
                chartConfig={{
                  backgroundColor: Colors.white,
                  backgroundGradientFrom: Colors.white,
                  backgroundGradientTo: Colors.white,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(168, 255, 96, ${opacity})`,
                  labelColor: (opacity = 1) => Colors.textSecondary,
                  style: {
                    borderRadius: 16,
                  },
                  propsForBackgroundLines: {
                    strokeDasharray: '',
                    stroke: Colors.border,
                    strokeWidth: 1,
                  },
                }}
                style={styles.barChart}
                fromZero
                showValuesOnTopOfBars
              />
            </View>
          </View>

          {/* Recent Expenses */}
          <View style={styles.recentSection}>
            <View style={styles.recentHeader}>
              <Text style={styles.sectionTitle}>Recent Expenses</Text>
              <TouchableOpacity>
                <Text style={styles.viewAllText}>View All</Text>
              </TouchableOpacity>
            </View>

            {expenses.length > 0 ? (
              expenses.slice(0, 5).map((expense) => (
                <View key={expense.id} style={styles.expenseItem}>
                  <View
                    style={[
                      styles.expenseIcon,
                      { backgroundColor: CATEGORY_COLORS[expense.category] },
                    ]}
                  >
                    <Ionicons
                      name={CATEGORY_ICONS[expense.category] as any}
                      size={20}
                      color={Colors.textOnPrimary}
                    />
                  </View>
                  <View style={styles.expenseDetails}>
                    <Text style={styles.expenseCategory}>{expense.category}</Text>
                    <Text style={styles.expenseDescription}>{expense.description}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>-K{expense.amount.toFixed(2)}</Text>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="receipt-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No expenses yet</Text>
                <Text style={styles.emptySubtext}>Tap the + button to add your first expense</Text>
              </View>
            )}
          </View>

          {/* End of Month Alert */}
          <View
            style={[
              styles.alertCard,
              survivalAdvice.title.includes('Survival') && styles.alertCardWarning,
            ]}
          >
            <View style={styles.alertIcon}>
              <Text style={styles.alertEmoji}>{survivalAdvice.emoji}</Text>
            </View>
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>{survivalAdvice.title}</Text>
              <Text style={styles.alertText}>
                {survivalAdvice.message}
              </Text>
            </View>
          </View>

          <View style={styles.patternCard}>
            <View style={styles.patternHeader}>
              <Ionicons name="analytics-outline" size={18} color={Colors.textPrimary} />
              <Text style={styles.patternTitle}>Spending Pattern Detection</Text>
            </View>
            {patternInsights.map((insight, index) => (
              <View key={`${insight}-${index}`} style={styles.patternItem}>
                <Text style={styles.patternBullet}>•</Text>
                <Text style={styles.patternText}>{insight}</Text>
              </View>
            ))}
          </View>

          {/* Offline Reminder Times */}
          <View style={styles.reminderCard}>
            <View style={styles.reminderHeader}>
              <Ionicons name="notifications-outline" size={18} color={Colors.textPrimary} />
              <Text style={styles.reminderTitle}>Offline Daily Reminders</Text>
              <View style={[styles.reminderBadge, !notificationsEnabled && styles.reminderBadgeMuted]}>
                <Text style={styles.reminderBadgeText}>{notificationsEnabled ? 'ON' : 'OFF'}</Text>
              </View>
            </View>
            {DAILY_REMINDER_TIMES.map((item) => (
              <View key={item.time} style={styles.reminderItem}>
                <Text style={styles.reminderTime}>{item.time}</Text>
                <Text style={styles.reminderText}>{item.label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Floating Menu Button */}
      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.9}
        onPress={() => setShowMenu(!showMenu)}
      >
        <Ionicons name={showMenu ? "close" : "menu"} size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Menu Overlay */}
      {showMenu && (
        <>
          <TouchableOpacity 
            style={styles.menuOverlay} 
            activeOpacity={1}
            onPress={() => setShowMenu(false)}
          />
          <View style={styles.menuContainer}>
            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/dashboard');
              }}
            >
              <Ionicons name="home" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Dashboard</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/transactions');
              }}
            >
              <Ionicons name="list" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>All Transactions</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/budget-settings');
              }}
            >
              <Ionicons name="wallet" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Budget Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/student-tools');
              }}
            >
              <Ionicons name="flash" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Student Tools</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/insights');
              }}
            >
              <Ionicons name="analytics" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>AI Insights</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/education');
              }}
            >
              <Ionicons name="school" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Financial Education</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/chilimba');
              }}
            >
              <Ionicons name="people" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Chilimba Groups</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/bursaries');
              }}
            >
              <Ionicons name="school-outline" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Bursaries & Scholarships</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => {
                setShowMenu(false);
                router.push('/profile');
              }}
            >
              <Ionicons name="settings" size={24} color={Colors.textPrimary} />
              <Text style={styles.menuItemText}>Settings</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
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
    paddingBottom: 100,
  },
  content: {
    paddingTop: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  greeting: {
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
    marginTop: 2,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  budgetCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  budgetLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
  },
  budgetBadge: {
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  budgetBadgeText: {
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  budgetAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  spentSection: {
    flex: 1,
  },
  budgetAmount: {
    fontSize: 42,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -1.5,
    lineHeight: 48,
  },
  budgetSubtext: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
  remainingBox: {
    alignItems: 'flex-end',
    backgroundColor: '#E8F9D7',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 12,
  },
  remainingLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  remainingAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#7FD430',
    fontFamily: 'Inter_700Bold',
    letterSpacing: -0.5,
  },
  negativeAmount: {
    color: Colors.error,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: Colors.background,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: Spacing.sm,
    borderRadius: 12,
    gap: Spacing.xs,
  },
  warningText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.error,
    fontFamily: 'Inter_500Medium',
  },
  cautionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: Spacing.sm,
    borderRadius: 12,
    gap: Spacing.xs,
  },
  cautionText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: '#F59E0B',
    fontFamily: 'Inter_500Medium',
  },
  dailyBudgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  dailyBudgetText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  toolsCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toolsHeader: {
    marginBottom: Spacing.xs,
  },
  toolsTitle: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 6,
  },
  streakBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F9D7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakBadgeText: {
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  toolsButton: {
    marginTop: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    padding: Spacing.sm,
    borderRadius: 12,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  toolsButtonText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    lineHeight: 18,
  },
  quickAddSection: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  categoryButtons: {
    gap: Spacing.sm,
  },
  categoryButton: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryInfo: {
    flex: 1,
  },
  categoryButtonText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 2,
  },
  categorySubtext: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  incomeButton: {
    backgroundColor: '#7FD430',
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: '#7FD430',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  incomeIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  incomeButtonText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  incomeSubtext: {
    fontSize: FontSize.xs,
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Inter_400Regular',
  },
  chartCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  chartContainer: {
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  barChart: {
    borderRadius: 16,
  },
  recentSection: {
    marginBottom: Spacing.lg,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  viewAllText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    padding: Spacing.md,
    borderRadius: 16,
    marginBottom: Spacing.sm,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  expenseIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseCategory: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  expenseDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  expenseAmount: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: '#E8F9D7',
    borderRadius: 16,
    padding: Spacing.md,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#7FD430',
  },
  alertCardWarning: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
  },
  alertIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertEmoji: {
    fontSize: 24,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  alertText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  dailyLimitBox: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dailyLimitBoxDanger: {
    borderColor: Colors.error,
    backgroundColor: '#FEF2F2',
  },
  dailyLimitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 4,
  },
  dailyLimitTitle: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  dailyLimitText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  dailyLimitWarning: {
    marginTop: 4,
    fontSize: FontSize.xs,
    color: Colors.error,
    fontFamily: 'Inter_600SemiBold',
  },
  patternCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  patternHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  patternTitle: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  patternItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  patternBullet: {
    width: 14,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_700Bold',
  },
  patternText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 19,
  },
  reminderCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  reminderTitle: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  reminderBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  reminderBadgeMuted: {
    backgroundColor: '#E5E7EB',
  },
  reminderBadgeText: {
    fontSize: FontSize.xs,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  reminderTime: {
    width: 52,
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  reminderText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  fab: {
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.lg,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#7FD430',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  menuOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  menuContainer: {
    position: 'absolute',
    bottom: Spacing.xl + 70,
    right: Spacing.lg,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.sm,
    minWidth: 220,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: 12,
  },
  menuItemText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  expenseButton: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  expenseIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseButtonText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  expenseSubtext: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  categoryInfo: {
    flex: 1,
  },
  voiceButton: {
    backgroundColor: '#9333EA',
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  voiceIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceButtonText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  voiceSubtext: {
    fontSize: FontSize.xs,
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'Inter_400Regular',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
    marginTop: Spacing.sm,
  },
  emptySubtext: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
