import AsyncStorage from '@react-native-async-storage/async-storage';

const memoryStorage = new Map<string, string>();
let nativeStorageAvailable: boolean | null = null;

const isNativeStorageReady = async (): Promise<boolean> => {
  if (nativeStorageAvailable !== null) {
    return nativeStorageAvailable;
  }

  try {
    const probeKey = '@pocketa_storage_probe';
    await AsyncStorage.setItem(probeKey, '1');
    await AsyncStorage.removeItem(probeKey);
    nativeStorageAvailable = true;
  } catch {
    nativeStorageAvailable = false;
    console.warn('AsyncStorage native module unavailable, using in-memory fallback storage.');
  }

  return nativeStorageAvailable;
};

const storageGetItem = async (key: string): Promise<string | null> => {
  if (await isNativeStorageReady()) {
    return AsyncStorage.getItem(key);
  }
  return memoryStorage.get(key) ?? null;
};

const storageSetItem = async (key: string, value: string): Promise<void> => {
  if (await isNativeStorageReady()) {
    await AsyncStorage.setItem(key, value);
    return;
  }
  memoryStorage.set(key, value);
};

const storageRemoveItem = async (key: string): Promise<void> => {
  if (await isNativeStorageReady()) {
    await AsyncStorage.removeItem(key);
    return;
  }
  memoryStorage.delete(key);
};

// Storage keys
const KEYS = {
  EXPENSES: '@pocketa_expenses',
  INCOME: '@pocketa_income',
  BUDGET: '@pocketa_budget',
  USER_DATA: '@pocketa_user',
  CATEGORIES: '@pocketa_categories',
  THEME_MODE: '@pocketa_theme_mode',
  NOTIFICATIONS_ENABLED: '@pocketa_notifications_enabled',
  HABIT_NOTIFICATION_LOG: '@pocketa_habit_notification_log',
  DAILY_SPENDING_LIMIT: '@pocketa_daily_spending_limit',
  SAVINGS_GOAL: '@pocketa_savings_goal',
  CHILIMBA_GROUPS: '@pocketa_chilimba_groups',
};

export type ThemeMode = 'light' | 'dark';
type HabitNotificationLog = Record<string, string>;

export interface Expense {
  id: string;
  category: 'Food' | 'Transport' | 'Airtime' | 'School' | string;
  amount: number;
  date: string;
  description: string;
  type: 'expense' | 'income';
}

export interface Income {
  id: string;
  source: string;
  amount: number;
  date: string;
  description: string;
}

export interface UserData {
  name: string;
  email: string;
  weeklyBudget: number;
}

export interface SavingsGoal {
  title: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
}

export interface ChilimbaGroup {
  id: string;
  name: string;
  members: number;
  contribution: number;
  frequency: 'weekly' | 'monthly';
  totalSaved: number;
  nextPayout: string;
  myTurn: number;
  color: string;
  memberNames?: string[];
  contributions?: ChilimbaContribution[];
}

export interface ChilimbaContribution {
  id: string;
  groupId: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  round: number;
}

// Expense operations
export const saveExpense = async (expense: Expense): Promise<void> => {
  try {
    const expenses = await getExpenses();
    expenses.push(expense);
    await storageSetItem(KEYS.EXPENSES, JSON.stringify(expenses));
  } catch (error) {
    console.error('Error saving expense:', error);
    throw error;
  }
};

export const getExpenses = async (): Promise<Expense[]> => {
  try {
    const data = await storageGetItem(KEYS.EXPENSES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting expenses:', error);
    return [];
  }
};

export const deleteExpense = async (id: string): Promise<void> => {
  try {
    const expenses = await getExpenses();
    const filtered = expenses.filter((exp) => exp.id !== id);
    await storageSetItem(KEYS.EXPENSES, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
};

export const clearExpenses = async (): Promise<void> => {
  try {
    await storageRemoveItem(KEYS.EXPENSES);
  } catch (error) {
    console.error('Error clearing expenses:', error);
    throw error;
  }
};

// Budget operations
export const saveBudget = async (budget: number): Promise<void> => {
  try {
    await storageSetItem(KEYS.BUDGET, budget.toString());
  } catch (error) {
    console.error('Error saving budget:', error);
    throw error;
  }
};

export const getBudget = async (): Promise<number> => {
  try {
    const data = await storageGetItem(KEYS.BUDGET);
    return data ? parseFloat(data) : 500; // Default budget
  } catch (error) {
    console.error('Error getting budget:', error);
    return 500;
  }
};

// User data operations
export const saveUserData = async (userData: UserData): Promise<void> => {
  try {
    await storageSetItem(KEYS.USER_DATA, JSON.stringify(userData));
  } catch (error) {
    console.error('Error saving user data:', error);
    throw error;
  }
};

export const getUserData = async (): Promise<UserData | null> => {
  try {
    const data = await storageGetItem(KEYS.USER_DATA);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
};

// Get expenses for current week
export const getWeekExpenses = async (): Promise<Expense[]> => {
  try {
    const expenses = await getExpenses();
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    weekStart.setHours(0, 0, 0, 0);

    return expenses.filter((exp) => {
      const expDate = new Date(exp.date);
      return expDate >= weekStart;
    });
  } catch (error) {
    console.error('Error getting week expenses:', error);
    return [];
  }
};

// Get expenses by date range
export const getExpensesByDateRange = async (
  startDate: Date,
  endDate: Date
): Promise<Expense[]> => {
  try {
    const expenses = await getExpenses();
    return expenses.filter((exp) => {
      const expDate = new Date(exp.date);
      return expDate >= startDate && expDate <= endDate;
    });
  } catch (error) {
    console.error('Error getting expenses by date range:', error);
    return [];
  }
};

// Get total spent for current week
export const getWeekTotalSpent = async (): Promise<number> => {
  try {
    const weekExpenses = await getWeekExpenses();
    return weekExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  } catch (error) {
    console.error('Error calculating week total:', error);
    return 0;
  }
};

// Get spending by category for current week
export const getWeekSpendingByCategory = async (): Promise<
  Record<string, number>
> => {
  try {
    const weekExpenses = await getWeekExpenses();
    return weekExpenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<string, number>);
  } catch (error) {
    console.error('Error getting spending by category:', error);
    return {};
  }
};

// Income operations
export const saveIncome = async (income: Income): Promise<void> => {
  try {
    const incomes = await getIncomes();
    incomes.push(income);
    await storageSetItem(KEYS.INCOME, JSON.stringify(incomes));
  } catch (error) {
    console.error('Error saving income:', error);
    throw error;
  }
};

export const getIncomes = async (): Promise<Income[]> => {
  try {
    const data = await storageGetItem(KEYS.INCOME);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting incomes:', error);
    return [];
  }
};

export const deleteIncome = async (id: string): Promise<void> => {
  try {
    const incomes = await getIncomes();
    const filtered = incomes.filter((inc) => inc.id !== id);
    await storageSetItem(KEYS.INCOME, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting income:', error);
    throw error;
  }
};

// Get incomes for current week
export const getWeekIncomes = async (): Promise<Income[]> => {
  try {
    const incomes = await getIncomes();
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    weekStart.setHours(0, 0, 0, 0);

    return incomes.filter((inc) => {
      const incDate = new Date(inc.date);
      return incDate >= weekStart;
    });
  } catch (error) {
    console.error('Error getting week incomes:', error);
    return [];
  }
};

// Get total income for current week
export const getWeekTotalIncome = async (): Promise<number> => {
  try {
    const weekIncomes = await getWeekIncomes();
    return weekIncomes.reduce((sum, inc) => sum + inc.amount, 0);
  } catch (error) {
    console.error('Error calculating week income total:', error);
    return 0;
  }
};

export const saveThemeMode = async (mode: ThemeMode): Promise<void> => {
  try {
    await storageSetItem(KEYS.THEME_MODE, mode);
  } catch (error) {
    console.error('Error saving theme mode:', error);
    throw error;
  }
};

export const getThemeMode = async (): Promise<ThemeMode> => {
  try {
    const data = await storageGetItem(KEYS.THEME_MODE);
    return data === 'dark' ? 'dark' : 'light';
  } catch (error) {
    console.error('Error getting theme mode:', error);
    return 'light';
  }
};

export const saveNotificationsEnabled = async (enabled: boolean): Promise<void> => {
  try {
    await storageSetItem(KEYS.NOTIFICATIONS_ENABLED, enabled ? '1' : '0');
  } catch (error) {
    console.error('Error saving notifications setting:', error);
    throw error;
  }
};

export const getNotificationsEnabled = async (): Promise<boolean> => {
  try {
    const data = await storageGetItem(KEYS.NOTIFICATIONS_ENABLED);
    if (data === null) {
      return true;
    }
    return data === '1';
  } catch (error) {
    console.error('Error getting notifications setting:', error);
    return true;
  }
};

const getHabitNotificationLog = async (): Promise<HabitNotificationLog> => {
  try {
    const data = await storageGetItem(KEYS.HABIT_NOTIFICATION_LOG);
    return data ? (JSON.parse(data) as HabitNotificationLog) : {};
  } catch {
    return {};
  }
};

export const canSendHabitNotificationToday = async (tag: string): Promise<boolean> => {
  const log = await getHabitNotificationLog();
  const today = new Date().toISOString().slice(0, 10);
  return log[tag] !== today;
};

export const markHabitNotificationSentToday = async (tag: string): Promise<void> => {
  try {
    const log = await getHabitNotificationLog();
    log[tag] = new Date().toISOString().slice(0, 10);
    await storageSetItem(KEYS.HABIT_NOTIFICATION_LOG, JSON.stringify(log));
  } catch (error) {
    console.error('Error marking habit notification:', error);
  }
};

export const saveDailySpendingLimit = async (amount: number): Promise<void> => {
  try {
    await storageSetItem(KEYS.DAILY_SPENDING_LIMIT, amount.toString());
  } catch (error) {
    console.error('Error saving daily spending limit:', error);
    throw error;
  }
};

export const getDailySpendingLimit = async (): Promise<number> => {
  try {
    const data = await storageGetItem(KEYS.DAILY_SPENDING_LIMIT);
    return data ? parseFloat(data) : 50;
  } catch (error) {
    console.error('Error getting daily spending limit:', error);
    return 50;
  }
};

export const getSavingsGoal = async (): Promise<SavingsGoal | null> => {
  try {
    const data = await storageGetItem(KEYS.SAVINGS_GOAL);
    return data ? (JSON.parse(data) as SavingsGoal) : null;
  } catch (error) {
    console.error('Error getting savings goal:', error);
    return null;
  }
};

export const saveSavingsGoal = async (goal: SavingsGoal): Promise<void> => {
  try {
    await storageSetItem(KEYS.SAVINGS_GOAL, JSON.stringify(goal));
  } catch (error) {
    console.error('Error saving savings goal:', error);
    throw error;
  }
};

export const addGoalContribution = async (amount: number): Promise<SavingsGoal | null> => {
  const goal = await getSavingsGoal();
  if (!goal) {
    return null;
  }

  const updated: SavingsGoal = {
    ...goal,
    savedAmount: Math.max(0, goal.savedAmount + amount),
  };

  await saveSavingsGoal(updated);
  return updated;
};

// Chilimba operations
export const getChilimbaGroups = async (): Promise<ChilimbaGroup[]> => {
  try {
    const data = await storageGetItem(KEYS.CHILIMBA_GROUPS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting chilimba groups:', error);
    return [];
  }
};

export const saveChilimbaGroup = async (group: ChilimbaGroup): Promise<void> => {
  try {
    const groups = await getChilimbaGroups();
    const existingIndex = groups.findIndex((g) => g.id === group.id);
    
    if (existingIndex >= 0) {
      groups[existingIndex] = group;
    } else {
      groups.push(group);
    }
    
    await storageSetItem(KEYS.CHILIMBA_GROUPS, JSON.stringify(groups));
  } catch (error) {
    console.error('Error saving chilimba group:', error);
    throw error;
  }
};

export const deleteChilimbaGroup = async (id: string): Promise<void> => {
  try {
    const groups = await getChilimbaGroups();
    const filtered = groups.filter((g) => g.id !== id);
    await storageSetItem(KEYS.CHILIMBA_GROUPS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting chilimba group:', error);
    throw error;
  }
};

export const addChilimbaContribution = async (
  groupId: string,
  contribution: ChilimbaContribution
): Promise<ChilimbaGroup | null> => {
  try {
    const groups = await getChilimbaGroups();
    const group = groups.find((g) => g.id === groupId);
    
    if (!group) {
      return null;
    }

    if (!group.contributions) {
      group.contributions = [];
    }

    group.contributions.push(contribution);
    group.totalSaved += contribution.amount;

    await saveChilimbaGroup(group);
    return group;
  } catch (error) {
    console.error('Error adding chilimba contribution:', error);
    throw error;
  }
};
