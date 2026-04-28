import React, { useRef, useEffect } from 'react';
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

interface EducationTopic {
  id: string;
  icon: string;
  title: string;
  description: string;
  color: string;
  content: string[];
}

const EDUCATION_TOPICS: EducationTopic[] = [
  {
    id: '1',
    icon: 'wallet',
    title: 'Budgeting Basics',
    description: 'Learn to manage your money effectively',
    color: '#7FD430',
    content: [
      '📊 Track every kwacha you spend',
      '🎯 Set realistic weekly/monthly budgets',
      '💡 Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings',
      '📝 Review your spending weekly',
      '⚠️ Always have emergency money (at least K100)',
    ],
  },
  {
    id: '2',
    icon: 'trending-up',
    title: 'Saving as a Student',
    description: 'Build wealth even with limited income',
    color: '#4FA8D5',
    content: [
      '🏦 Open a savings account at Zanaco, FNB, or Stanbic',
      '💰 Save at least 10% of any money you receive',
      '🎁 Put gift money directly into savings',
      '📱 Use mobile money savings (Airtel Money, MTN MoMo)',
      '🔒 Do not touch savings unless it is an emergency',
      '📈 Start small - even K20/week adds up to K1,040/year!',
    ],
  },
  {
    id: '3',
    icon: 'business',
    title: 'Investment Basics',
    description: 'Grow your money in Zambia',
    color: '#F59E0B',
    content: [
      '📈 Treasury Bills (T-Bills) - Safe government investment, minimum K10,000',
      '🏢 Lusaka Securities Exchange (LuSE) - Buy shares in Zambian companies',
      '🌾 Agriculture - Small-scale farming or livestock',
      '💼 Start a side hustle (reselling, tutoring, crafts)',
      '📚 Invest in yourself - courses, skills, books',
      '⚠️ Never invest money you cannot afford to lose',
      '🔍 Research before investing - avoid "get rich quick" schemes',
    ],
  },
  {
    id: '4',
    icon: 'shield-checkmark',
    title: 'Avoiding Debt Traps',
    description: 'Stay financially safe',
    color: '#E5537A',
    content: [
      '❌ Avoid loan sharks and high-interest loans',
      '💳 Be careful with mobile money loans (high interest rates)',
      '🤝 Only borrow from trusted sources',
      '📝 Always read loan terms carefully',
      '⏰ Pay back loans on time to avoid penalties',
      '💡 If you must borrow, borrow for needs, not wants',
    ],
  },
  {
    id: '5',
    icon: 'school',
    title: 'Student Money Tips',
    description: 'Practical advice for Zambian students',
    color: '#9333EA',
    content: [
      '🍽️ Meal prep to save on food costs',
      '🚶 Walk short distances instead of taking transport',
      '📚 Buy second-hand textbooks or share with classmates',
      '💻 Use free WiFi at school/library instead of buying data',
      '🎓 Apply for bursaries and scholarships',
      '👥 Join savings groups (chilimba) with trusted friends',
      '📱 Use bundle deals for airtime and data',
      '🏠 Share accommodation costs with roommates',
    ],
  },
  {
    id: '6',
    icon: 'rocket',
    title: 'Side Hustles for Students',
    description: 'Earn extra income while studying',
    color: '#7FD430',
    content: [
      '📱 Freelancing online (writing, design, coding)',
      '👨‍🏫 Tutoring younger students',
      '🛍️ Reselling (clothes, electronics, snacks)',
      '📸 Photography for events',
      '💇 Hair braiding or barbering',
      '🎨 Selling crafts or artwork',
      '📦 Delivery services in your area',
      '💻 Social media management for small businesses',
      '⚠️ Balance work and studies - education comes first!',
    ],
  },
  {
    id: '7',
    icon: 'card',
    title: 'Banking & Mobile Money',
    description: 'Use financial services wisely',
    color: '#4FA8D5',
    content: [
      '🏦 Major banks: Zanaco, FNB, Stanbic, Standard Chartered',
      '📱 Mobile money: Airtel Money, MTN MoMo, Zamtel Kwacha',
      '💳 Get a student account (usually no monthly fees)',
      '🔐 Keep your PIN and passwords secret',
      '📊 Check your balance regularly',
      '💰 Use mobile money for small transactions',
      '🏦 Use bank accounts for larger savings',
      '⚠️ Beware of mobile money scams',
    ],
  },
  {
    id: '8',
    icon: 'bulb',
    title: 'Financial Goals',
    description: 'Plan for your future',
    color: '#F59E0B',
    content: [
      '🎯 Set SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound)',
      '📝 Short-term: Save for books, transport, emergencies',
      '📅 Medium-term: Save for laptop, phone, course fees',
      '🏆 Long-term: Start a business, buy property, invest',
      '✅ Write down your goals and review monthly',
      '🎉 Celebrate small wins to stay motivated',
      '💪 Stay disciplined - skip unnecessary expenses',
    ],
  },
  {
    id: '9',
    icon: 'document-text',
    title: 'Student Budget Blueprint (Example)',
    description: 'A practical K1,500 monthly budget split',
    color: '#22C55E',
    content: [
      'Rent/Accommodation: K550 (37%)',
      'Food: K380 (25%)',
      'Transport: K180 (12%)',
      'Airtime/Data: K120 (8%)',
      'School supplies: K120 (8%)',
      'Emergency + Savings: K150 (10%)',
      'Rule: If one category goes up, reduce another category immediately.',
    ],
  },
  {
    id: '10',
    icon: 'shield',
    title: 'Fraud & Scam Protection',
    description: 'Keep your money safe in digital transactions',
    color: '#EF4444',
    content: [
      'Never share OTP/PIN with anyone, even if they claim to be from your network.',
      'Use app lock and SIM lock on your phone.',
      'Avoid public links asking you to verify mobile money accounts.',
      'If scammed, call provider support immediately and document transaction IDs.',
      'Use strong passcodes and change them every 60-90 days.',
    ],
  },
  {
    id: '11',
    icon: 'pulse',
    title: 'Debt Recovery Plan',
    description: 'How to recover if already behind',
    color: '#F97316',
    content: [
      'List all debts with balance, due date, and interest rate.',
      'Use avalanche strategy: pay highest-interest debt first.',
      'Negotiate payment plans before deadlines to avoid penalties.',
      'Pause non-essential spending until debt stress is reduced.',
      'Direct any side hustle income to debt reduction for 8-12 weeks.',
    ],
  },
  {
    id: '12',
    icon: 'bar-chart',
    title: '12-Month Growth Challenge',
    description: 'Build habits that compound over time',
    color: '#2563EB',
    content: [
      'Month 1-2: Track every expense daily.',
      'Month 3-4: Hit 10% savings consistency.',
      'Month 5-6: Build emergency fund to 2 weeks of expenses.',
      'Month 7-8: Start low-risk investing research and learning.',
      'Month 9-10: Increase savings rate to 15%.',
      'Month 11-12: Review yearly data and set next-year money goals.',
    ],
  },
];

const PRACTICAL_NUMBERS = [
  { label: 'Emergency Starter', value: 'K300-K500' },
  { label: 'Safe Data Budget / month', value: 'K80-K150' },
  { label: 'Suggested Savings Rate', value: '10%-20%' },
  { label: 'No-Spend Days / week', value: '2 days' },
];

const SURVIVAL_CHECKLIST = [
  'Prioritize food, transport, and school essentials only.',
  'Convert big expenses into daily envelopes/caps.',
  'Cook at home for 3+ days in a row to recover cash flow.',
  'Delay wants by 48 hours before purchasing.',
  'Track cash leaks under K20; these add up fastest.',
];

export default function EducationScreen() {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  const [expandedTopic, setExpandedTopic] = React.useState<string | null>(null);

  const toggleTopic = (id: string) => {
    setExpandedTopic(expandedTopic === id ? null : id);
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
              <Text style={styles.title}>Financial Literacy 📚</Text>
              <Text style={styles.subtitle}>Learn to manage money wisely</Text>
            </View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Intro Card */}
          <View style={styles.introCard}>
            <Text style={styles.introTitle}>💡 Why Financial Literacy Matters</Text>
            <Text style={styles.introText}>
              As a student in Zambia, learning to manage money now will help you build wealth and avoid debt in the future. These tips are tailored for Zambian students like you!
            </Text>
          </View>

          {/* Topics */}
          {EDUCATION_TOPICS.map((topic) => (
            <View key={topic.id} style={styles.topicCard}>
              <TouchableOpacity
                style={styles.topicHeader}
                activeOpacity={0.7}
                onPress={() => toggleTopic(topic.id)}
              >
                <View style={[styles.topicIcon, { backgroundColor: `${topic.color}20` }]}>
                  <Ionicons name={topic.icon as any} size={24} color={topic.color} />
                </View>
                <View style={styles.topicInfo}>
                  <Text style={styles.topicTitle}>{topic.title}</Text>
                  <Text style={styles.topicDescription}>{topic.description}</Text>
                </View>
                <Ionicons
                  name={expandedTopic === topic.id ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={Colors.textMuted}
                />
              </TouchableOpacity>

              {expandedTopic === topic.id && (
                <View style={styles.topicContent}>
                  {topic.content.map((item, index) => (
                    <Text key={index} style={styles.contentItem}>
                      {item}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          ))}

          <View style={styles.metricsCard}>
            <Text style={styles.metricsTitle}>📊 Practical Student Money Benchmarks</Text>
            <View style={styles.metricsGrid}>
              {PRACTICAL_NUMBERS.map((item) => (
                <View key={item.label} style={styles.metricItem}>
                  <Text style={styles.metricLabel}>{item.label}</Text>
                  <Text style={styles.metricValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.survivalCard}>
            <Text style={styles.survivalTitle}>🧠 End-of-Month Survival Checklist</Text>
            {SURVIVAL_CHECKLIST.map((item) => (
              <View key={item} style={styles.survivalRow}>
                <Text style={styles.survivalBullet}>•</Text>
                <Text style={styles.survivalText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Resources Card */}
          <View style={styles.resourcesCard}>
            <Text style={styles.resourcesTitle}>📖 Additional Resources</Text>
            <Text style={styles.resourceItem}>
              • Bank of Zambia Financial Education: www.boz.zm
            </Text>
            <Text style={styles.resourceItem}>
              • Lusaka Securities Exchange: www.luse.co.zm
            </Text>
            <Text style={styles.resourceItem}>
              • Citizens Economic Empowerment Commission (CEEC)
            </Text>
            <Text style={styles.resourceItem}>
              • National Savings and Credit Bank (Natsave)
            </Text>
          </View>

          {/* Disclaimer */}
          <View style={styles.disclaimer}>
            <Ionicons name="information-circle" size={16} color={Colors.textMuted} />
            <Text style={styles.disclaimerText}>
              This information is for educational purposes only. Always do your own research and consult with financial professionals before making investment decisions.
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
    paddingBottom: Spacing.xxxl,
  },
  content: {
    paddingTop: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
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
  introCard: {
    backgroundColor: '#E8F9D7',
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: '#7FD430',
  },
  introTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.xs,
  },
  introText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  topicCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginBottom: Spacing.sm,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  topicIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicInfo: {
    flex: 1,
  },
  topicTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  topicDescription: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  topicContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  contentItem: {
    fontSize: FontSize.sm,
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
    marginBottom: Spacing.xs,
  },
  resourcesCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  metricsCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metricsTitle: {
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metricItem: {
    width: '48%',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.sm,
  },
  metricLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  survivalCard: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    padding: Spacing.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  survivalTitle: {
    fontSize: FontSize.lg,
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.xs,
  },
  survivalRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  survivalBullet: {
    width: 14,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_700Bold',
  },
  survivalText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  resourcesTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.sm,
  },
  resourceItem: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 22,
    marginBottom: Spacing.xs,
  },
  disclaimer: {
    flexDirection: 'row',
    gap: Spacing.xs,
    padding: Spacing.md,
    backgroundColor: Colors.background,
    borderRadius: 12,
    alignItems: 'flex-start',
  },
  disclaimerText: {
    flex: 1,
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    lineHeight: 16,
  },
});
