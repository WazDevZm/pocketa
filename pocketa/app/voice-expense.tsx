import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize } from '../constants';
import { saveExpense, saveIncome, type Expense, type Income } from '../utils/storage';
import { parseVoiceInput } from '../services/aiService';

const CATEGORY_COLORS = {
  Food: '#7FD430',
  Transport: '#4FA8D5',
  Airtime: '#E5537A',
  School: '#F59E0B',
  Income: '#7FD430',
  Allowance: '#7FD430',
  Salary: '#7FD430',
  Gift: '#7FD430',
};

export default function VoiceExpenseScreen() {
  const [isListening, setIsListening] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [parsedData, setParsedData] = useState<{
    amount: number;
    category: string;
    type: 'expense' | 'income';
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (isListening) {
      // Pulse animation for mic
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      ).start();
      
      // Wave animations
      Animated.loop(
        Animated.sequence([
          Animated.timing(wave1, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(wave1, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      ).start();
      
      Animated.loop(
        Animated.sequence([
          Animated.delay(150),
          Animated.timing(wave2, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(wave2, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      ).start();
      
      Animated.loop(
        Animated.sequence([
          Animated.delay(300),
          Animated.timing(wave3, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(wave3, { toValue: 0, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      wave1.setValue(0);
      wave2.setValue(0);
      wave3.setValue(0);
    }
  }, [isListening]);

  const parseVoiceInput = (text: string) => {
    // Parse for both income and expense
    const lowerText = text.toLowerCase();
    
    // Determine if it's income or expense
    const isIncome = lowerText.includes('received') || lowerText.includes('got') || 
                     lowerText.includes('income') || lowerText.includes('allowance') ||
                     lowerText.includes('salary') || lowerText.includes('paid');
    
    // Extract amount
    const amountMatch = lowerText.match(/(\d+)/);
    if (!amountMatch) return null;
    
    const amount = parseInt(amountMatch[1]);
    
    // Extract category
    let category = 'Food';
    if (isIncome) {
      if (lowerText.includes('allowance')) category = 'Allowance';
      else if (lowerText.includes('salary')) category = 'Salary';
      else if (lowerText.includes('gift')) category = 'Gift';
      else category = 'Income';
    } else {
      if (lowerText.includes('food') || lowerText.includes('lunch') || lowerText.includes('dinner') || lowerText.includes('breakfast')) {
        category = 'Food';
      } else if (lowerText.includes('transport') || lowerText.includes('bus') || lowerText.includes('taxi') || lowerText.includes('fare')) {
        category = 'Transport';
      } else if (lowerText.includes('airtime') || lowerText.includes('data') || lowerText.includes('bundle')) {
        category = 'Airtime';
      } else if (lowerText.includes('school') || lowerText.includes('book') || lowerText.includes('fee')) {
        category = 'School';
      }
    }
    
    return { amount, category, type: isIncome ? 'income' as const : 'expense' as const };
  };

  const handleStartListening = async () => {
    setIsListening(true);
    
    // Simulate voice recognition (in production, use expo-speech or react-native-voice)
    setTimeout(async () => {
      // Demo transcription
      const demoTranscriptions = [
        "I spent 30 kwacha on food",
        "50 for transport",
        "20 airtime",
        "100 kwacha for school books",
        "I received 500 kwacha allowance",
        "Got 200 as a gift"
      ];
      const demo = demoTranscriptions[Math.floor(Math.random() * demoTranscriptions.length)];
      
      setTranscription(demo);
      
      // Use AI service to parse (falls back to local parsing)
      const parsed = await parseVoiceInput(demo);
      setParsedData(parsed);
      setIsListening(false);
    }, 2000);
  };

  const handleConfirm = async () => {
    if (!parsedData) return;

    setSaving(true);

    if (parsedData.type === 'income') {
      const newIncome: Income = {
        id: Date.now().toString(),
        source: parsedData.category,
        amount: parsedData.amount,
        date: new Date().toISOString(),
        description: `${parsedData.category} (Voice)`,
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
    } else {
      const newExpense: Expense = {
        id: Date.now().toString(),
        category: parsedData.category,
        amount: parsedData.amount,
        date: new Date().toISOString(),
        description: `${parsedData.category} (Voice)`,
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
    }
  };

  const handleRetry = () => {
    setTranscription('');
    setParsedData(null);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Voice Input</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Microphone Button */}
        <View style={styles.micSection}>
          <Text style={styles.instruction}>
            {isListening ? 'Listening...' : parsedData ? 'Confirm your expense' : 'Tap to speak'}
          </Text>

          {!parsedData && (
            <TouchableOpacity
              style={styles.micButton}
              activeOpacity={0.8}
              onPress={handleStartListening}
              disabled={isListening}
            >
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <Ionicons
                  name={isListening ? 'mic' : 'mic-outline'}
                  size={64}
                  color={isListening ? Colors.error : '#7FD430'}
                />
              </Animated.View>
            </TouchableOpacity>
          )}

          {isListening && (
            <View style={styles.waveContainer}>
              <Animated.View style={[styles.waveBar, { 
                height: wave1.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 60]
                })
              }]} />
              <Animated.View style={[styles.waveBar, { 
                height: wave2.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 80]
                })
              }]} />
              <Animated.View style={[styles.waveBar, { 
                height: wave3.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 50]
                })
              }]} />
              <Animated.View style={[styles.waveBar, { 
                height: wave2.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 70]
                })
              }]} />
              <Animated.View style={[styles.waveBar, { 
                height: wave1.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 55]
                })
              }]} />
            </View>
          )}
        </View>

        {/* Transcription */}
        {transcription && !isListening && (
          <View style={styles.transcriptionCard}>
            <Ionicons name="chatbubble-ellipses" size={24} color={Colors.textSecondary} />
            <Text style={styles.transcriptionText}>"{transcription}"</Text>
          </View>
        )}

        {/* Parsed Result */}
        {parsedData && (
          <View style={styles.resultCard}>
            <View
              style={[
                styles.categoryBadge,
                { backgroundColor: CATEGORY_COLORS[parsedData.category as keyof typeof CATEGORY_COLORS] || '#7FD430' },
              ]}
            >
              <Text style={styles.categoryText}>
                {parsedData.type === 'income' ? '↓ ' : '↑ '}{parsedData.category}
              </Text>
            </View>
            <Text style={styles.amountText}>K{parsedData.amount.toFixed(2)}</Text>
            <Text style={styles.confirmQuestion}>Confirm?</Text>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.retryButton}
                activeOpacity={0.7}
                onPress={handleRetry}
              >
                <Ionicons name="refresh" size={20} color={Colors.textPrimary} />
                <Text style={styles.retryButtonText}>Retry</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                activeOpacity={0.7}
                onPress={handleConfirm}
                disabled={saving}
              >
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                <Text style={styles.confirmButtonText}>
                  {saving ? 'Saving...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Tips */}
        {!parsedData && !isListening && (
          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>💡 Try saying:</Text>
            <Text style={styles.tipText}>• "I spent 30 kwacha on food"</Text>
            <Text style={styles.tipText}>• "50 for transport"</Text>
            <Text style={styles.tipText}>• "20 airtime"</Text>
            <Text style={styles.tipText}>• "I received 500 allowance"</Text>
            <Text style={styles.tipText}>• "Got 200 as a gift"</Text>
          </View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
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
  micSection: {
    alignItems: 'center',
    marginTop: Spacing.xxxl,
    marginBottom: Spacing.xl,
  },
  instruction: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.textSecondary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.xl,
  },
  micButton: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  listeningIndicator: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xl,
    height: 80,
  },
  waveBar: {
    width: 8,
    backgroundColor: '#9333EA',
    borderRadius: 4,
  },
  waveDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.error,
  },
  waveDotDelay1: {
    opacity: 0.7,
  },
  waveDotDelay2: {
    opacity: 0.4,
  },
  transcriptionCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  transcriptionText: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
    lineHeight: 22,
  },
  resultCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
    marginBottom: Spacing.md,
  },
  categoryText: {
    fontSize: FontSize.sm,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  amountText: {
    fontSize: 48,
    fontWeight: '700',
    color: Colors.textPrimary,
    fontFamily: 'Inter_700Bold',
    letterSpacing: -1.5,
    marginBottom: Spacing.sm,
  },
  confirmQuestion: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    fontFamily: 'Inter_500Medium',
    marginBottom: Spacing.lg,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
  },
  retryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: Spacing.md,
  },
  retryButtonText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: '#7FD430',
    borderRadius: 12,
    padding: Spacing.md,
  },
  confirmButtonText: {
    fontSize: FontSize.md,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Inter_700Bold',
  },
  tipsCard: {
    backgroundColor: '#E8F9D7',
    borderRadius: 16,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#7FD430',
  },
  tipsTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: Spacing.sm,
  },
  tipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontFamily: 'Inter_400Regular',
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
});
