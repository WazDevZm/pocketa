// API endpoint for AI insights
// This would be deployed as a serverless function (Vercel, Netlify, etc.)

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || '';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

interface SpendingData {
  totalSpent: number;
  weeklyBudget: number;
  categorySpending: Record<string, number>;
  daysIntoWeek: number;
}

export async function generateAIInsights(spendingData: SpendingData): Promise<string[]> {
  const { totalSpent, weeklyBudget, categorySpending, daysIntoWeek } = spendingData;
  
  const percentSpent = weeklyBudget > 0 ? (totalSpent / weeklyBudget) * 100 : 0;
  const topCategory = Object.entries(categorySpending)
    .sort((a, b) => b[1] - a[1])[0];

  const prompt = `You are a financial advisor for Zambian students. Analyze this spending data and provide 2-3 short, practical insights (max 20 words each):

Weekly Budget: K${weeklyBudget}
Total Spent: K${totalSpent} (${percentSpent.toFixed(0)}%)
Days into week: ${daysIntoWeek}
Top spending category: ${topCategory ? topCategory[0] : 'None'} (K${topCategory ? topCategory[1] : 0})

Provide insights as a JSON array of strings. Focus on:
1. Spending pace
2. Category-specific advice
3. Actionable tips for Zambian students

Example format: ["You're spending too fast - slow down!", "Try meal prepping to save on food costs"]`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://pocketa.app',
        'X-Title': 'Pocketa - Student Expense Tracker',
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.2-3b-instruct:free',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      }),
    });

    if (!response.ok) {
      throw new Error('AI API request failed');
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '[]';
    
    // Parse the JSON response
    try {
      const insights = JSON.parse(content);
      return Array.isArray(insights) ? insights : [];
    } catch {
      // If parsing fails, return the content as a single insight
      return [content];
    }
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return [];
  }
}

// Voice transcription using OpenRouter
export async function transcribeVoice(audioText: string): Promise<{
  amount: number;
  category: string;
  type: 'expense' | 'income';
} | null> {
  const prompt = `Parse this voice input for expense/income tracking. Extract amount, category, and type.

Input: "${audioText}"

Categories: Food, Transport, Airtime, School, Allowance, Salary, Gift, Other
Type: expense or income

Respond with JSON only: {"amount": number, "category": string, "type": "expense" or "income"}

Examples:
"I spent 30 kwacha on food" -> {"amount": 30, "category": "Food", "type": "expense"}
"I received 500 allowance" -> {"amount": 500, "category": "Allowance", "type": "income"}`;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://pocketa.app',
        'X-Title': 'Pocketa - Student Expense Tracker',
      },
      body: JSON.stringify({
        model: 'meta-llama/llama-3.2-3b-instruct:free',
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 100,
      }),
    });

    if (!response.ok) {
      throw new Error('AI API request failed');
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '{}';
    
    try {
      const parsed = JSON.parse(content);
      return parsed;
    } catch {
      return null;
    }
  } catch (error) {
    console.error('Error transcribing voice:', error);
    return null;
  }
}
