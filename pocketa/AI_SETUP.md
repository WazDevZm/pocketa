# AI Functionality Setup - Secure Implementation

## 🔐 Security First

The OpenRouter API key is **NEVER exposed** on the client side. All AI requests go through a secure backend API.

## Architecture

```
Mobile App (Client)
    ↓
aiService.ts (No API Key)
    ↓
Backend API (Vercel/Netlify Function)
    ↓
OpenRouter API (API Key stored securely)
```

## Current Setup

### 1. Environment Variables

The API key is stored in `.env` file (NOT committed to git):

```env
OPENROUTER_API_KEY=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
```

### 2. Client Service (`services/aiService.ts`)

- **NO API KEY** in client code
- Calls backend API endpoints
- Falls back to local logic if backend unavailable
- Safe to deploy to app stores

### 3. Backend API (`api/ai-insights.ts`)

Contains the actual OpenRouter integration:
- `generateAIInsights()` - Spending analysis
- `transcribeVoice()` - Voice input parsing

## Deployment Options

### Option A: Vercel (Recommended)

1. Create a new Vercel project
2. Add `api/` folder as serverless functions
3. Set environment variable in Vercel dashboard:
   ```
   OPENROUTER_API_KEY=your_key_here
   ```
4. Deploy
5. Update `API_BASE_URL` in `aiService.ts`

### Option B: Netlify Functions

1. Move `api/` to `netlify/functions/`
2. Add environment variable in Netlify
3. Deploy
4. Update `API_BASE_URL` in `aiService.ts`

### Option C: Your Own Backend

1. Create Express.js server
2. Add endpoints for `/api/ai-insights` and `/api/parse-voice`
3. Deploy to Heroku/Railway/Render
4. Update `API_BASE_URL` in `aiService.ts`

## Current Behavior

**Without Backend Deployed:**
- Uses local keyword-based logic
- No AI calls made
- Still provides useful insights
- App works fully offline

**With Backend Deployed:**
- Uses OpenRouter AI for smarter insights
- Better voice parsing
- More personalized recommendations

## AI Features

### 1. AI Insights (`/insights` screen)

Analyzes spending patterns and provides:
- Spending pace warnings
- Category-specific advice
- Budget milestone alerts
- Personalized tips for Zambian students

### 2. Voice Input (`/voice-expense` screen)

Parses natural language:
- "I spent 30 kwacha on food" → K30, Food, Expense
- "I received 500 allowance" → K500, Allowance, Income

## Testing

### Test AI Insights:
1. Add some expenses
2. Go to AI Insights screen
3. See generated insights

### Test Voice Input:
1. Tap Voice Input button
2. Tap microphone
3. Wait for demo transcription
4. Confirm parsed result

## Security Checklist

- ✅ API key in `.env` file
- ✅ `.env` in `.gitignore`
- ✅ No API key in client code
- ✅ Backend API handles all OpenRouter calls
- ✅ Client falls back to local logic
- ✅ Safe for production deployment

## Future Enhancements

1. **Real Voice Recognition**
   - Integrate `expo-speech` or `react-native-voice`
   - Replace demo transcription with actual audio

2. **More AI Features**
   - Budget recommendations
   - Savings goals suggestions
   - Financial literacy quiz

3. **Caching**
   - Cache AI responses to reduce API calls
   - Store insights locally for offline access

## Cost Management

OpenRouter free tier:
- `meta-llama/llama-3.2-3b-instruct:free` model
- No cost for basic usage
- Rate limits apply

To monitor usage:
- Check OpenRouter dashboard
- Set up usage alerts
- Implement request caching

## Support

For issues or questions:
1. Check logs in Vercel/Netlify dashboard
2. Test API endpoints directly
3. Verify environment variables are set
4. Check OpenRouter API status
