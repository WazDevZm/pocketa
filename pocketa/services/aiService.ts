// Client-side AI service with OpenRouter support and local fallbacks.

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODELS = [
  'google/gemini-2.0-flash-exp:free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'qwen/qwen-2-7b-instruct:free',
  'microsoft/phi-3-mini-128k-instruct:free',
];
const OPENROUTER_API_KEY =
  process.env.EXPO_PUBLIC_OPENROUTER_API_KEY ||
  process.env.OPENROUTER_API_KEY ||
  '';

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

async function callOpenRouterJson(prompt: string): Promise<string | null> {
  if (!OPENROUTER_API_KEY) {
    return null;
  }

  for (const model of OPENROUTER_MODELS) {
    try {
      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://pocketa.app',
          'X-Title': 'Pocketa - Student Expense Tracker',
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.2,
          max_tokens: 200,
        }),
      });

      if (!response.ok) {
        const retryAfter = response.headers.get('Retry-After');
        const statusCode = response.status;
        const bodyText = await response.text();
        console.warn(`OpenRouter ${model} failed (${statusCode}).`, bodyText);

        if (statusCode === 429 && retryAfter) {
          continue;
        }

        continue;
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content ?? null;
      if (content) {
        return content;
      }
    } catch (error) {
      console.warn(`OpenRouter ${model} threw, trying next fallback.`, error);
    }
  }

  return null;
}

function safeParseJson<T>(content: string | null): T | null {
  if (!content) {
    return null;
  }

  const trimmed = content.trim();
  const match = trimmed.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  const jsonText = match ? match[0] : trimmed;

  try {
    return JSON.parse(jsonText) as T;
  } catch {
    return null;
  }
}

// Generate AI insights (called from insights screen)
export async function generateAIInsights(spendingData: SpendingData): Promise<string[]> {
  try {
    const percentSpent = spendingData.weeklyBudget > 0
      ? (spendingData.totalSpent / spendingData.weeklyBudget) * 100
      : 0;
    const topCategory = Object.entries(spendingData.categorySpending)
      .sort((a, b) => b[1] - a[1])[0];

    const prompt = `You are a financial advisor for Zambian students. Analyze this spending data and provide 2-3 short, practical insights.

Weekly Budget: K${spendingData.weeklyBudget}
Total Spent: K${spendingData.totalSpent} (${percentSpent.toFixed(0)}%)
Days into week: ${spendingData.daysIntoWeek}
Top spending category: ${topCategory ? `${topCategory[0]} (K${topCategory[1]})` : 'None'}

Return a JSON array of short strings only. Example: ["You're spending too fast.", "Try meal prepping to save on food costs."]`;

    const remote = await callOpenRouterJson(prompt);
    const parsed = safeParseJson<string[]>(remote);
    if (parsed?.length) {
      return parsed;
    }

    return generateLocalInsights(spendingData);
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return generateLocalInsights(spendingData);
  }
}

// Parse voice input (called from voice-expense screen)
export async function parseVoiceInput(audioText: string): Promise<VoiceParseResult | null> {
  try {
    const prompt = `Parse this expense or income statement into JSON.

Text: "${audioText}"

Return JSON only in this exact shape:
{"amount": number, "category": string, "type": "expense" or "income"}

Rules:
- Amount must be a number.
- Category must be one of: Food, Transport, Airtime, School, Allowance, Salary, Gift, Other.
- If the text says received, got, salary, allowance or income, set type to income.
- Otherwise set type to expense.
- Use Other if no category matches.`;

    const remote = await callOpenRouterJson(prompt);
    const parsed = safeParseJson<VoiceParseResult>(remote);

    if (parsed && typeof parsed.amount === 'number' && parsed.category && parsed.type) {
      return {
        amount: parsed.amount,
        category: parsed.category,
        type: parsed.type === 'income' ? 'income' : 'expense',
      };
    }

    return parseVoiceLocally(audioText);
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
  const spendingRate = expectedSpent > 0 ? totalSpent / expectedSpent : 0;

  if (spendingRate > 1.5) {
    insights.push(`You are spending ${percentSpent.toFixed(0)}% of your budget in ${daysIntoWeek} days. Slow down!`);
  } else if (spendingRate < 0.7) {
    insights.push('Great pacing! You are on track to save money this week.');
  }

  const topCategory = Object.entries(categorySpending).sort((a, b) => b[1] - a[1])[0];
  if (topCategory && topCategory[1] > totalSpent * 0.5) {
    const categoryName = topCategory[0];
    if (categoryName === 'Food') {
      insights.push('Food is your top expense. Try meal prepping to save money.');
    } else if (categoryName === 'Transport') {
      insights.push('Transport costs are high. Walk short distances when possible.');
    } else if (categoryName === 'Airtime') {
      insights.push('Use WiFi when available to reduce airtime costs.');
    }
  }

  if (percentSpent >= 90) {
    insights.push('Almost out of budget! Focus on essentials only.');
  }

  return insights.length > 0 ? insights : ['Keep tracking your expenses to get insights!'];
}

// Local voice parsing (no AI, just keyword matching)
function parseVoiceLocally(text: string): VoiceParseResult | null {
  const lowerText = text.toLowerCase();
  const isIncome = lowerText.includes('received') || lowerText.includes('got') || 
                   lowerText.includes('income') || lowerText.includes('allowance') ||
                   lowerText.includes('salary') || lowerText.includes('paid');

  const amountMatch = lowerText.match(/(\d+(?:\.\d+)?)/);
  if (!amountMatch) return null;

  const amount = Number(amountMatch[1]);
  if (Number.isNaN(amount)) return null;

  let category = 'Other';
  if (isIncome) {
    if (lowerText.includes('allowance')) category = 'Allowance';
    else if (lowerText.includes('salary')) category = 'Salary';
    else if (lowerText.includes('gift')) category = 'Gift';
    else category = 'Other';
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
  
  return {
    amount,
    category,
    type: isIncome ? 'income' : 'expense',
  };
}
