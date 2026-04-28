import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../constants';
import {
  getChilimbaGroups,
  saveChilimbaGroup,
  deleteChilimbaGroup,
  addChilimbaContribution,
  type ChilimbaGroup,
  type ChilimbaContribution,
} from '../utils/storage';

const GROUP_COLORS = ['#7FD430', '#4FA8D5', '#E5537A', '#F59E0B', '#9333EA'];

export default function ChilimbaScreen() {
  const [groups, setGroups] = useState<ChilimbaGroup[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupMembers, setNewGroupMembers] = useState('5');
  const [newGroupContribution, setNewGroupContribution] = useState('100');
  const [newGroupFrequency, setNewGroupFrequency] = useState<'weekly' | 'monthly'>('weekly');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    React.useCallback(() => {
      loadGroups();
    }, [])
  );

  const loadGroups = async () => {
    const loadedGroups = await getChilimbaGroups();
    setGroups(loadedGroups);
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    const members = parseInt(newGroupMembers);
    const contribution = parseFloat(newGroupContribution);

    if (isNaN(members) || members < 2) {
      Alert.alert('Error', 'Group must have at least 2 members');
      return;
    }

    if (isNaN(contribution) || contribution <= 0) {
      Alert.alert('Error', 'Please enter a valid contribution amount');
      return;
    }

    const newGroup: ChilimbaGroup = {
      id: Date.now().toString(),
      name: newGroupName.trim(),
      members,
      contribution,
      frequency: newGroupFrequency,
      totalSaved: 0,
      nextPayout: calculateNextPayout(newGroupFrequency),
      myTurn: 1,
      color: GROUP_COLORS[groups.length % GROUP_COLORS.length],
      contributions: [],
    };

    try {
      await saveChilimbaGroup(newGroup);
      await loadGroups();
      setShowCreateModal(false);
      setNewGroupName('');
      setNewGroupMembers('5');
      setNewGroupContribution('100');
      Alert.alert('Success', 'Chilimba group created!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create group');
    }
  };

  const calculateNextPayout = (frequency: 'weekly' | 'monthly'): string => {
    const date = new Date();
    if (frequency === 'weekly') {
      date.setDate(date.getDate() + 7);
    } else {
      date.setMonth(date.getMonth() + 1);
    }
    return date.toISOString();
  };

  const handleContribute = async (group: ChilimbaGroup) => {
    Alert.prompt(
      'Add Contribution',
      `Enter amount (K${group.contribution} expected)`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Contribute',
          onPress: async (amount) => {
            if (amount && !isNaN(parseFloat(amount))) {
              const contribution: ChilimbaContribution = {
                id: Date.now().toString(),
                groupId: group.id,
                memberId: 'me',
                memberName: 'You',
                amount: parseFloat(amount),
                date: new Date().toISOString(),
                round: 1,
              };

              try {
                await addChilimbaContribution(group.id, contribution);
                await loadGroups();
                Alert.alert('Success', 'Contribution added!');
              } catch (error) {
                Alert.alert('Error', 'Failed to add contribution');
              }
            }
          },
        },
      ],
      'plain-text',
      group.contribution.toString()
    );
  };

  const handleDeleteGroup = async (group: ChilimbaGroup) => {
    Alert.alert(
      'Delete Group',
      `Are you sure you want to delete "${group.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteChilimbaGroup(group.id);
              await loadGroups();
              Alert.alert('Success', 'Group deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete group');
            }
          },
        },
      ]
    );
  };

  const calculateDaysUntilPayout = (group: ChilimbaGroup) => {
    const date = new Date(group.nextPayout);
    const daysUntil = Math.ceil((date.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntil;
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
              <Text style={styles.title}>Chilimba 🤝</Text>
              <Text style={styles.subtitle}>Savings Groups</Text>
            </View>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoIcon}>
              <Text style={styles.infoEmoji}>💡</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>What is Chilimba?</Text>
              <Text style={styles.infoText}>
                A traditional Zambian savings group where members contribute regularly and take turns receiving the total amount. Perfect for students saving together!
              </Text>
            </View>
          </View>

          {/* My Groups */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Groups</Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => setShowCreateModal(true)}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Create</Text>
              </TouchableOpacity>
            </View>

            {groups.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={64} color={Colors.textMuted} />
                <Text style={styles.emptyText}>No Chilimba Groups Yet</Text>
                <Text style={styles.emptySubtext}>
                  Create your first savings group to start saving together
                </Text>
              </View>
            ) : (
              groups.map((group) => {
                const daysUntilPayout = calculateDaysUntilPayout(group);
                const myPotentialPayout = group.contribution * group.members;

                return (
                  <TouchableOpacity
                    key={group.id}
                    style={styles.groupCard}
                    activeOpacity={0.7}
                    onLongPress={() => handleDeleteGroup(group)}
                  >
                    <View style={[styles.groupColorBar, { backgroundColor: group.color }]} />
                    
                    <View style={styles.groupContent}>
                      <View style={styles.groupHeader}>
                        <Text style={styles.groupName}>{group.name}</Text>
                        <View style={[styles.frequencyBadge, { backgroundColor: `${group.color}20` }]}>
                          <Text style={[styles.frequencyText, { color: group.color }]}>
                            {group.frequency}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.groupStats}>
                        <View style={styles.stat}>
                          <Ionicons name="people" size={16} color={Colors.textMuted} />
                          <Text style={styles.statText}>{group.members} members</Text>
                        </View>
                        <View style={styles.stat}>
                          <Ionicons name="cash" size={16} color={Colors.textMuted} />
                          <Text style={styles.statText}>K{group.contribution}/{group.frequency === 'weekly' ? 'week' : 'month'}</Text>
                        </View>
                      </View>

                      <View style={styles.payoutSection}>
                        <View style={styles.payoutInfo}>
                          <Text style={styles.payoutLabel}>Next Payout</Text>
                          <Text style={styles.payoutAmount}>K{myPotentialPayout}</Text>
                          <Text style={styles.payoutDate}>
                            {daysUntilPayout > 0 ? `in ${daysUntilPayout} days` : 'Today!'}
                          </Text>
                        </View>
                        <View style={styles.turnInfo}>
                          <Text style={styles.turnLabel}>Your Turn</Text>
                          <View style={styles.turnBadge}>
                            <Text style={styles.turnNumber}>#{group.myTurn}</Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.progressSection}>
                        <View style={styles.progressHeader}>
                          <Text style={styles.progressLabel}>Total Saved</Text>
                          <Text style={styles.progressAmount}>K{group.totalSaved}</Text>
                        </View>
                        <View style={styles.progressBar}>
                          <View
                            style={[
                              styles.progressFill,
                              {
                                width: `${Math.min((group.totalSaved / (group.contribution * group.members * 10)) * 100, 100)}%`,
                                backgroundColor: group.color,
                              },
                            ]}
                          />
                        </View>
                      </View>

                      <View style={styles.groupActions}>
                        <TouchableOpacity
                          style={styles.actionButton}
                          onPress={() => handleContribute(group)}
                        >
                          <Ionicons name="add-circle" size={18} color={group.color} />
                          <Text style={[styles.actionButtonText, { color: group.color }]}>
                            Contribute
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                          <Ionicons name="people" size={18} color={Colors.textSecondary} />
                          <Text style={styles.actionButtonText}>Members</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                          <Ionicons name="list" size={18} color={Colors.textSecondary} />
                          <Text style={styles.actionButtonText}>History</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          {/* Benefits */}
          <View style={styles.benefitsCard}>
            <Text style={styles.benefitsTitle}>✨ Benefits of Chilimba</Text>
            <View style={styles.benefit}>
              <Text style={styles.benefitIcon}>💰</Text>
              <Text style={styles.benefitText}>Save together with friends</Text>
            </View>
            <View style={styles.benefit}>
              <Text style={styles.benefitIcon}>🎯</Text>
              <Text style={styles.benefitText}>Discipline to save regularly</Text>
            </View>
            <View style={styles.benefit}>
              <Text style={styles.benefitIcon}>🚀</Text>
              <Text style={styles.benefitText}>Get lump sum when it's your turn</Text>
            </View>
            <View style={styles.benefit}>
              <Text style={styles.benefitIcon}>🤝</Text>
              <Text style={styles.benefitText}>Build trust and community</Text>
            </View>
          </View>

          {/* Tips */}
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>💡 Chilimba Tips</Text>
            <Text style={styles.tipText}>• Only join groups with people you trust</Text>
            <Text style={styles.tipText}>• Set realistic contribution amounts</Text>
            <Text style={styles.tipText}>• Keep records of all contributions</Text>
            <Text style={styles.tipText}>• Agree on rules before starting</Text>
            <Text style={styles.tipText}>• Have a backup plan if someone can't pay</Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Create Group Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Chilimba Group</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Group Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Campus Squad"
                  value={newGroupName}
                  onChangeText={setNewGroupName}
                  placeholderTextColor={Colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Number of Members</Text>
                <TextInput
                  style={styles.input}
                  placeholder="5"
                  value={newGroupMembers}
                  onChangeText={setNewGroupMembers}
                  keyboardType="number-pad"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Contribution Amount (K)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="100"
                  value={newGroupContribution}
                  onChangeText={setNewGroupContribution}
                  keyboardType="decimal-pad"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Frequency</Text>
                <View style={styles.frequencyButtons}>
                  <TouchableOpacity
                    style={[
                      styles.frequencyButton,
                      newGroupFrequency === 'weekly' && styles.frequencyButtonActive,
                    ]}
                    onPress={() => setNewGroupFrequency('weekly')}
                  >
                    <Text
                      style={[
                        styles.frequencyButtonText,
                        newGroupFrequency === 'weekly' && styles.frequencyButtonTextActive,
                      ]}
                    >
                      Weekly
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.frequencyButton,
                      newGroupFrequency === 'monthly' && styles.frequencyButtonActive,
                    ]}
                    onPress={() => setNewGroupFrequency('monthly')}
                  >
                    <Text
                      style={[
                        styles.frequencyButtonText,
                        newGroupFrequency === 'monthly' && styles.frequencyButtonTextActive,
                      ]}
                    >
                      Monthly
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity style={styles.createButton} onPress={handleCreateGroup}>
                <Text style={styles.createButtonText}>Create Group</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#E8F9D7',
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#7FD430',
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoEmoji: {
    fontSize: 24,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  infoText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  section: {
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: '#7FD430',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  groupCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  groupColorBar: {
    height: 4,
  },
  groupContent: {
    padding: Spacing.md,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  groupName: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  frequencyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  frequencyText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
  },
  groupStats: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  payoutSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  payoutInfo: {
    flex: 1,
  },
  payoutLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 2,
  },
  payoutAmount: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  payoutDate: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
  },
  turnInfo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
    marginBottom: 4,
  },
  turnBadge: {
    backgroundColor: '#7FD430',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  turnNumber: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  progressSection: {
    marginBottom: Spacing.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  progressLabel: {
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  progressAmount: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  progressBar: {
    height: 6,
    backgroundColor: Colors.background,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  groupActions: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.xs,
  },
  actionButtonText: {
    fontSize: FontSize.xs,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
  },
  benefitsCard: {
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
  benefitsTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    marginBottom: Spacing.sm,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  benefitIcon: {
    fontSize: 20,
  },
  benefitText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
  },
  tipsCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  tipsTitle: {
    fontSize: FontSize.md,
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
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
    paddingHorizontal: Spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: Spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
  },
  modalBody: {
    padding: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.xs,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    fontFamily: 'Inter_400Regular',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  frequencyButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  frequencyButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: 12,
    backgroundColor: Colors.background,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  frequencyButtonActive: {
    backgroundColor: '#7FD430',
    borderColor: '#7FD430',
  },
  frequencyButtonText: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
  },
  frequencyButtonTextActive: {
    color: '#FFFFFF',
  },
  createButton: {
    backgroundColor: '#7FD430',
    borderRadius: 12,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  createButtonText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
});
