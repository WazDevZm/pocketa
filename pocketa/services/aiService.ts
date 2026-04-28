// Client-side AI service - NO API KEY EXPOSED
// This calls a backend API that securely handles OpenRouter requests

const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://your-backend.vercel.app/api';

// Note: OpenRouter free models may be rate-limited
// The app gracefully falls back to local logic when AI is unavailable

interface SpendingData {
  totalSpent: number;
  weeklyBudget: number;
  categorySpending: Record<string, number>;
  daysIntoWeek: number;
}

interface VoiceParseResult {
  amount: number;
  category: string;
  type: 'expense' | 'income';
}

// Generate AI insights (called from insights screen)
export async function generateAIInsights(spendingData: SpendingData): Promise<string[]> {
  try {
    // For now, use local logic until backend is deployed
    return generateLocalInsights(spendingData);
    
    /* When backend is ready, uncomment this:
    const response = await fetch(`${API_BASE_URL}/ai-insights`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(spendingData),
    });

    if (!response.ok) {
      throw new Error('Failed to generate insights');
    }

    const data = await response.json();
    return data.insights || [];
    */
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return generateLocalInsights(spendingData);
  }
}

// Parse voice input (called from voice-expense screen)
export async function parseVoiceInput(audioText: string): Promise<VoiceParseResult | null> {
  try {
    // For now, use local parsing until backend is deployed
    return parseVoiceLocally(audioText);
    
    /* When backend is ready, uncomment this:
    const response = await fetch(`${API_BASE_URL}/parse-voice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text: audioText }),
    });

    if (!response.ok) {
      throw new Error('Failed to parse voice');
    }

    const data = await response.json();
    return data.result || null;
    */
  } catch (error) {
    console.error('Error parsing voice:', error);
    return parseVoiceLocally(audioText);
  }
}

// Local fallback logic (no AI, just keyword matching)
function generateLocalInsights(spendingData: SpendingData): string[] {
  const { totalSpent, weeklyBudget, categorySpending, daysIntoWeek } = spendingData;
  const insights: string[] = [];
  
  const percentSpent = weeklyBudget > 0 ? (totalSpent / weeklyBudget) * 100 : 0;
  const expectedSpent = (weeklyBudget / 7) * daysIntoWeek;
  const spendingRate = totalSpent / expectedSpent;

  // Spending pace insight
  if (spendingRate > 1.5) {
    insights.push(`You are spending ${percentSpent.toFixed(0)}% of your budget in ${daysIntoWeek} days. Slow down! 🐢`);
  } else if (spendingRate < 0.7) {
    insights.push('Great pacing! You are on track to save money this week 🎉');
  }

  // Category-specific advice
  const topCategory = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0];
  if (topCategory && topCategory[1] > totalSpent * 0.5) {
    const categoryName = topCategory[0];
    if (categoryName === 'Food') {
      insights.push('Food is your top expense. Try meal prepping to save money 🍽️');
    } else if (categoryName === 'Transport') {
      insights.push('Transport costs are high. Walk short distances when possible 🚶');
    } else if (categoryName === 'Airtime') {
      insights.push('Use WiFi when available to reduce airtime costs 📱');
    }
  }

  // Budget milestone
  if (percentSpent >= 90) {
    insights.push('Almost out of budget! Focus on essentials only 💰');
  }

  return insights.length > 0 ? insights : ['Keep tracking your expenses to get insights!'];
}

// Local voice parsing (no AI, just keyword matching)
function parseVoiceLocally(text: string): VoiceParseResult | null {
  const lowerText = text.toLowerCase();
  
  // Determine if income or expense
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
    if (lowerText.includes('food') || lowerText.includes('lunch') || lowerText.includes('dinner')) {
      category = 'Food';
    } else if (lowerText.includes('transport') || lowerText.includes('bus') || lowerText.includes('taxi')) {
      category = 'Transport';
    } else if (lowerText.includes('airtime') || lowerText.includes('data') || lowerText.includes('bundle')) {
      category = 'Airtime';
    } else if (lowerText.includes('school') || lowerText.includes('book')) {
      category = 'School';
    }
  }
  
  return {
    amount,
    category,
    type: isIncome ? 'income' : 'expense',
  };
}
