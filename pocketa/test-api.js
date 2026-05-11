// Test script for OpenRouter API
// Run with: node test-api.js

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || '';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

async function testAIInsights() {
  console.log('🧪 Testing AI Insights Generation...\n');

  const spendingData = {
    totalSpent: 400,
    weeklyBudget: 500,
    daysIntoWeek: 5,
    categorySpending: {
      Food: 250,
      Transport: 100,
      Airtime: 50,
    },
  };

  const percentSpent = (spendingData.totalSpent / spendingData.weeklyBudget) * 100;
  const topCategory = Object.entries(spendingData.categorySpending)
    .sort((a, b) => b[1] - a[1])[0];

  const prompt = `You are a financial advisor for Zambian students. Analyze this spending data and provide 2-3 short, practical insights (max 20 words each):

Weekly Budget: K${spendingData.weeklyBudget}
Total Spent: K${spendingData.totalSpent} (${percentSpent.toFixed(0)}%)
Days into week: ${spendingData.daysIntoWeek}
Top spending category: ${topCategory[0]} (K${topCategory[1]})

Provide insights as a JSON array of strings. Focus on:
1. Spending pace
2. Category-specific advice
3. Actionable tips for Zambian students

Example format: ["You're spending too fast - slow down!", "Try meal prepping to save on food costs"]`;

  try {
    console.log('📊 Spending Data:');
    console.log(`   Budget: K${spendingData.weeklyBudget}`);
    console.log(`   Spent: K${spendingData.totalSpent} (${percentSpent.toFixed(0)}%)`);
    console.log(`   Days: ${spendingData.daysIntoWeek}/7`);
    console.log(`   Top Category: ${topCategory[0]} (K${topCategory[1]})\n`);

    console.log('🔄 Calling OpenRouter API...\n');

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
      const errorText = await response.text();
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ API Response received!\n');

    const content = data.choices[0]?.message?.content || '[]';
    console.log('📝 Raw AI Response:');
    console.log(content);
    console.log('\n');

    try {
      const insights = JSON.parse(content);
      console.log('✨ Parsed Insights:');
      insights.forEach((insight, index) => {
        console.log(`   ${index + 1}. ${insight}`);
      });
    } catch {
      console.log('⚠️  Could not parse as JSON, using raw content');
      console.log(`   ${content}`);
    }

    console.log('\n✅ AI Insights Test: PASSED\n');
    return true;
  } catch (error) {
    console.error('❌ AI Insights Test: FAILED');
    console.error('Error:', error.message);
    console.error('\n');
    return false;
  }
}

async function testVoiceParsing() {
  console.log('🧪 Testing Voice Input Parsing...\n');

  const testInputs = [
    "I spent 30 kwacha on food",
    "50 for transport",
    "I received 500 allowance",
    "20 airtime",
  ];

  let allPassed = true;

  for (const input of testInputs) {
    console.log(`🎤 Input: "${input}"`);

    const prompt = `Parse this voice input for expense/income tracking. Extract amount, category, and type.

Input: "${input}"

Categories: Food, Transport, Airtime, School, Allowance, Salary, Gift, Other
Type: expense or income

Respond with JSON only: {"amount": number, "category": string, "type": "expense" or "income"}

Examples:
"I spent 30 kwacha on food" -> {"amount": 30, "category": "Food", "type": "expense"}
"I received 500 allowance" -> {"amount": 500, "category": "Allowance", "type": "income"}`;

    try {
      console.log('🔄 Calling OpenRouter API...');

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
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '{}';

      console.log('📝 Raw Response:', content);

      const parsed = JSON.parse(content);
      console.log('✅ Parsed Result:');
      console.log(`   Amount: K${parsed.amount}`);
      console.log(`   Category: ${parsed.category}`);
      console.log(`   Type: ${parsed.type}`);
      console.log('');
    } catch (error) {
      console.error('❌ Failed:', error.message);
      console.log('');
      allPassed = false;
    }
  }

  if (allPassed) {
    console.log('✅ Voice Parsing Test: PASSED\n');
  } else {
    console.log('⚠️  Voice Parsing Test: PARTIAL PASS (some failed)\n');
  }

  return allPassed;
}

async function testAPIConnection() {
  console.log('🧪 Testing API Connection...\n');

  try {
    console.log('🔄 Sending test request to OpenRouter...\n');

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
            content: 'Say "Hello from Pocketa!" in exactly those words.',
          },
        ],
        max_tokens: 50,
      }),
    });

    console.log(`📡 Response Status: ${response.status} ${response.statusText}\n`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API Connection Test: FAILED');
      console.error('Error Response:', errorText);
      return false;
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';

    console.log('✅ API Connection Test: PASSED');
    console.log('Response:', content);
    console.log('\n');

    return true;
  } catch (error) {
    console.error('❌ API Connection Test: FAILED');
    console.error('Error:', error.message);
    console.log('\n');
    return false;
  }
}

// Run all tests
async function runAllTests() {
  console.log('═══════════════════════════════════════════════════');
  console.log('🚀 Pocketa AI API Test Suite');
  console.log('═══════════════════════════════════════════════════\n');

  const results = {
    connection: false,
    insights: false,
    voice: false,
  };

  // Test 1: API Connection
  results.connection = await testAPIConnection();

  if (!results.connection) {
    console.log('⚠️  Skipping other tests due to connection failure\n');
    printSummary(results);
    return;
  }

  // Test 2: AI Insights
  results.insights = await testAIInsights();

  // Test 3: Voice Parsing
  results.voice = await testVoiceParsing();

  // Summary
  printSummary(results);
}

function printSummary(results) {
  console.log('═══════════════════════════════════════════════════');
  console.log('📊 Test Summary');
  console.log('═══════════════════════════════════════════════════\n');

  console.log(`API Connection:    ${results.connection ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`AI Insights:       ${results.insights ? '✅ PASSED' : '❌ FAILED'}`);
  console.log(`Voice Parsing:     ${results.voice ? '✅ PASSED' : '❌ FAILED'}`);

  const allPassed = results.connection && results.insights && results.voice;

  console.log('\n═══════════════════════════════════════════════════');
  if (allPassed) {
    console.log('🎉 All tests passed! API is fully functional.');
  } else {
    console.log('⚠️  Some tests failed. Check errors above.');
  }
  console.log('═══════════════════════════════════════════════════\n');
}

// Run tests
runAllTests().catch(console.error);
