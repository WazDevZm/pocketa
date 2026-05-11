// Simple API test with fallback models
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || process.env.EXPO_PUBLIC_OPENROUTER_API_KEY || '';
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Try multiple free models in case one is rate-limited
const FREE_MODELS = [
  'google/gemini-2.0-flash-exp:free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'qwen/qwen-2-7b-instruct:free',
  'microsoft/phi-3-mini-128k-instruct:free',
];

async function testWithModel(model, prompt) {
  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://pocketa.app',
      'X-Title': 'Pocketa',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 150,
    }),
  });

  return response;
}

async function testAPI() {
  console.log('🧪 Testing OpenRouter API...\n');

  const prompt = 'Analyze this: Student spent K400 of K500 budget in 5 days. Give 2 short tips (max 15 words each).';

  for (const model of FREE_MODELS) {
    console.log(`🔄 Trying model: ${model}`);

    try {
      const response = await testWithModel(model, prompt);

      if (response.status === 429) {
        console.log('   ⚠️  Rate limited, trying next model...\n');
        continue;
      }

      if (!response.ok) {
        const error = await response.text();
        console.log(`   ❌ Error: ${response.status}`);
        console.log(`   ${error.substring(0, 100)}...\n`);
        continue;
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content || '';

      console.log('   ✅ Success!\n');
      console.log('📝 AI Response:');
      console.log(content);
      console.log('\n✅ API is working correctly!');
      console.log(`✅ Working model: ${model}\n`);

      // Update the service to use this model
      console.log('💡 Update aiService.ts and api/ai-insights.ts to use this model:');
      console.log(`   model: '${model}'\n`);

      return true;
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}\n`);
      continue;
    }
  }

  console.log('❌ All models failed or are rate-limited');
  console.log('💡 Solutions:');
  console.log('   1. Wait a few minutes and try again');
  console.log('   2. Use local fallback logic (already implemented)');
  console.log('   3. Add your own API key at openrouter.ai\n');

  return false;
}

testAPI().catch(console.error);
