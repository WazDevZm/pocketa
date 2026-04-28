// Smart auto-categorization based on keywords
export const autoCategorize = (description: string): string => {
  const lowerDesc = description.toLowerCase();

  // Food keywords
  const foodKeywords = [
    'chicken inn', 'hungry lion', 'debonairs', 'pizza', 'kfc', 'nandos',
    'lunch', 'dinner', 'breakfast', 'food', 'meal', 'restaurant',
    'cafe', 'snack', 'bread', 'milk', 'grocery', 'shoprite', 'pick n pay',
    'spar', 'checkers', 'fruit', 'vegetable', 'meat', 'rice', 'nshima'
  ];

  // Transport keywords
  const transportKeywords = [
    'bus', 'taxi', 'minibus', 'transport', 'fare', 'fuel', 'petrol',
    'diesel', 'uber', 'bolt', 'yango', 'ride', 'kombi', 'travel'
  ];

  // Airtime keywords
  const airtimeKeywords = [
    'airtime', 'data', 'bundle', 'mtn', 'airtel', 'zamtel',
    'internet', 'wifi', 'recharge', 'top up', 'topup', 'credit'
  ];

  // School keywords
  const schoolKeywords = [
    'school', 'book', 'books', 'stationery', 'pen', 'pencil',
    'notebook', 'textbook', 'tuition', 'fee', 'fees', 'uniform',
    'exam', 'course', 'class', 'study', 'library'
  ];

  // Check each category
  if (foodKeywords.some(keyword => lowerDesc.includes(keyword))) {
    return 'Food';
  }
  
  if (transportKeywords.some(keyword => lowerDesc.includes(keyword))) {
    return 'Transport';
  }
  
  if (airtimeKeywords.some(keyword => lowerDesc.includes(keyword))) {
    return 'Airtime';
  }
  
  if (schoolKeywords.some(keyword => lowerDesc.includes(keyword))) {
    return 'School';
  }

  // Default to Food if no match
  return 'Food';
};

// Get suggestion message for UI
export const getCategorizationSuggestion = (description: string): string | null => {
  const suggested = autoCategorize(description);
  const lowerDesc = description.toLowerCase();

  // Only show suggestion if there's a clear match
  const hasKeyword = 
    lowerDesc.includes('chicken inn') ||
    lowerDesc.includes('hungry lion') ||
    lowerDesc.includes('bus') ||
    lowerDesc.includes('taxi') ||
    lowerDesc.includes('airtime') ||
    lowerDesc.includes('data') ||
    lowerDesc.includes('book') ||
    lowerDesc.includes('school');

  if (hasKeyword) {
    return `Suggested: ${suggested}`;
  }

  return null;
};
