import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../constants';

interface Bursary {
  id: string;
  name: string;
  provider: string;
  amount: string;
  deadline: string;
  status: 'open' | 'closing-soon' | 'closed';
  eligibility: string[];
  link?: string;
  category: 'government' | 'private' | 'university' | 'ngo';
}

const BURSARIES: Bursary[] = [
  {
    id: '1',
    name: 'CEEC Bursary',
    provider: 'Citizens Economic Empowerment Commission',
    amount: 'Up to K15,000/year',
    deadline: '2025-01-31',
    status: 'open',
    eligibility: ['Zambian citizen', 'Enrolled in accredited institution', 'Financial need'],
    link: 'https://www.ceec.org.zm',
    category: 'government',
  },
  {
    id: '2',
    name: 'Beit Trust Scholarship',
    provider: 'Beit Trust',
    amount: 'Full tuition + stipend',
    deadline: '2025-02-15',
    status: 'open',
    eligibility: ['Undergraduate/Postgraduate', 'Academic excellence', 'Leadership potential'],
    link: 'https://www.beittrust.org.uk',
    category: 'private',
  },
  {
    id: '3',
    name: 'UNZA Bursary Scheme',
    provider: 'University of Zambia',
    amount: 'K5,000 - K10,000',
    deadline: '2025-01-20',
    status: 'closing-soon',
    eligibility: ['UNZA student', 'Good academic standing', 'Financial need'],
    category: 'university',
  },
  {
    id: '4',
    name: 'MTN Bright Sparks',
    provider: 'MTN Zambia',
    amount: 'K8,000/year',
    deadline: '2024-12-31',
    status: 'closing-soon',
    eligibility: ['Science/Tech/Engineering', 'Grade 12 results', 'Zambian citizen'],
    link: 'https://www.mtn.co.zm',
    category: 'private',
  },
  {
    id: '5',
    name: 'Mastercard Foundation Scholars',
    provider: 'Mastercard Foundation',
    amount: 'Full scholarship',
    deadline: '2025-03-01',
    status: 'open',
    eligibility: ['Academic excellence', 'Leadership', 'Community service', 'Financial need'],
    link: 'https://mastercardfdn.org',
    category: 'ngo',
  },
];

export default function BursariesScreen() {
  const [filter, setFilter] = useState<'all' | 'open' | 'closing-soon'>('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  const filteredBursaries = BURSARIES.filter((b) => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return '#7FD430';
      case 'closing-soon': return '#F59E0B';
      case 'closed': return Colors.error;
      default: return Colors.textMuted;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'government': return 'business';
      case 'private': return 'briefcase';
      case 'university': return 'school';
      case 'ngo': return 'globe';
      default: return 'document';
    }
  };

  const calculateDaysUntil = (deadline: string) => {
    const date = new Date(deadline);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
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
              <Text style={styles.title}>Bursaries & Scholarships 🎓</Text>
              <Text style={styles.subtitle}>Financial aid opportunities</Text>
            </View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{BURSARIES.filter(b => b.status === 'open').length}</Text>
              <Text style={styles.statLabel}>Open Now</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#F59E0B' }]}>
                {BURSARIES.filter(b => b.status === 'closing-soon').length}
              </Text>
              <Text style={styles.statLabel}>Closing Soon</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{BURSARIES.length}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
          </View>

          {/* Filters */}
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
              onPress={() => setFilter('all')}
            >
              <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'open' && styles.filterButtonActive]}
              onPress={() => setFilter('open')}
            >
              <Text style={[styles.filterText, filter === 'open' && styles.filterTextActive]}>
                Open
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterButton, filter === 'closing-soon' && styles.filterButtonActive]}
              onPress={() => setFilter('closing-soon')}
            >
              <Text style={[styles.filterText, filter === 'closing-soon' && styles.filterTextActive]}>
                Closing Soon
              </Text>
            </TouchableOpacity>
          </View>

          {/* Bursaries List */}
          {filteredBursaries.map((bursary) => {
            const daysUntil = calculateDaysUntil(bursary.deadline);
            const statusColor = getStatusColor(bursary.status);

            return (
              <View key={bursary.id} style={styles.bursaryCard}>
                <View style={styles.bursaryHeader}>
                  <View style={styles.bursaryTitleRow}>
                    <View style={[styles.categoryIcon, { backgroundColor: `${statusColor}20` }]}>
                      <Ionicons
                        name={getCategoryIcon(bursary.category) as any}
                        size={20}
                        color={statusColor}
                      />
                    </View>
                    <View style={styles.bursaryTitleContent}>
                      <Text style={styles.bursaryName}>{bursary.name}</Text>
                      <Text style={styles.bursaryProvider}>{bursary.provider}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {bursary.status.replace('-', ' ')}
                    </Text>
                  </View>
                </View>

                <View style={styles.amountSection}>
                  <Ionicons name="cash" size={18} color="#7FD430" />
                  <Text style={styles.amountText}>{bursary.amount}</Text>
                </View>

                <View style={styles.deadlineSection}>
                  <Ionicons name="calendar" size={16} color={Colors.textMuted} />
                  <Text style={styles.deadlineText}>
                    Deadline: {new Date(bursary.deadline).toLocaleDateString('en-GB')}
                  </Text>
                  {daysUntil > 0 && (
                    <Text style={[styles.daysText, daysUntil <= 7 && { color: Colors.error }]}>
                      ({daysUntil} days left)
                    </Text>
                  )}
                </View>

                <View style={styles.eligibilitySection}>
                  <Text style={styles.eligibilityTitle}>Eligibility:</Text>
                  {bursary.eligibility.map((item, index) => (
                    <View key={index} style={styles.eligibilityItem}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={styles.eligibilityText}>{item}</Text>
                    </View>
                  ))}
                </View>

                {bursary.link && (
                  <TouchableOpacity
                    style={styles.applyButton}
                    onPress={() => Linking.openURL(bursary.link!)}
                  >
                    <Text style={styles.applyButtonText}>Learn More & Apply</Text>
                    <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}

          {/* Tips Card */}
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>💡 Application Tips</Text>
            <Text style={styles.tipText}>✓ Apply early - don't wait for the deadline</Text>
            <Text style={styles.tipText}>✓ Read all requirements carefully</Text>
            <Text style={styles.tipText}>✓ Prepare documents in advance</Text>
            <Text style={styles.tipText}>✓ Write a compelling personal statement</Text>
            <Text style={styles.tipText}>✓ Get recommendation letters early</Text>
            <Text style={styles.tipText}>✓ Follow up on your application</Text>
          </View>

          {/* Resources */}
          <View style={styles.resourcesCard}>
            <Text style={styles.resourcesTitle}>📚 More Resources</Text>
            <TouchableOpacity
              style={styles.resourceItem}
              onPress={() => Linking.openURL('https://www.ceec.org.zm')}
            >
              <Text style={styles.resourceText}>• CEEC Official Website</Text>
              <Ionicons name="open-outline" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.resourceItem}
              onPress={() => Linking.openURL('https://www.unza.zm')}
            >
              <Text style={styles.resourceText}>• UNZA Financial Aid Office</Text>
              <Ionicons name="open-outline" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.resourceItem}
              onPress={() => Linking.openURL('https://www.moe.gov.zm')}
            >
              <Text style={styles.resourceText}>• Ministry of Education</Text>
              <Ionicons name="open-outline" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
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
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#7FD430',
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  filterButton: {
    flex: 1,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: 12,
    backgroundColor: Colors.white,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterButtonActive: {
    backgroundColor: '#7FD430',
    borderColor: '#7FD430',
  },
  filterText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  bursaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  bursaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  bursaryTitleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flex: 1,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bursaryTitleContent: {
    flex: 1,
  },
  bursaryName: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  bursaryProvider: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
  },
  amountSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: '#E8F9D7',
    padding: Spacing.sm,
    borderRadius: 8,
    marginBottom: Spacing.sm,
  },
  amountText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  deadlineSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  deadlineText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
  },
  daysText: {
    fontSize: FontSize.xs,
    color: '#F59E0B',
    fontFamily: 'Inter_600SemiBold',
  },
  eligibilitySection: {
    marginBottom: Spacing.sm,
  },
  eligibilityTitle: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.xs,
  },
  eligibilityItem: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: 2,
  },
  bullet: {
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  eligibilityText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: '#7FD430',
    paddingVertical: Spacing.sm,
    borderRadius: 12,
    marginTop: Spacing.xs,
  },
  applyButtonText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  tipsCard: {
    backgroundColor: '#E8F9D7',
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#7FD430',
  },
  tipsTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.sm,
  },
  tipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  resourcesCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  resourcesTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.sm,
  },
  resourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
  resourceText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
});
