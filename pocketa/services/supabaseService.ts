import { supabase } from '../lib/supabase';
import type { User, Session } from '@supabase/supabase-js';

// ============================================
// AUTHENTICATION SERVICES
// ============================================

/**
 * Sign up a new user with email and password
 */
export const signUp = async (email: string, password: string, userData?: { name?: string }) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData, // Additional user metadata
      },
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Sign up error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Sign in an existing user
 */
export const signIn = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Sign in error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Sign out the current user
 */
export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Sign out error:', error);
    return { error: error.message };
  }
};

/**
 * Get the current user session
 */
export const getCurrentSession = async (): Promise<Session | null> => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  } catch (error) {
    console.error('Get session error:', error);
    return null;
  }
};

/**
 * Get the current user
 */
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  } catch (error) {
    console.error('Get user error:', error);
    return null;
  }
};

/**
 * Reset password for a user
 */
export const resetPassword = async (email: string) => {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Reset password error:', error);
    return { error: error.message };
  }
};

// ============================================
// USER PROFILE SERVICES
// ============================================

/**
 * Get user profile data
 */
export const getUserProfile = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Get profile error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (userId: string, updates: any) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Update profile error:', error);
    return { data: null, error: error.message };
  }
};

// ============================================
// EXPENSE SERVICES
// ============================================

/**
 * Get all expenses for a user
 */
export const getExpenses = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Get expenses error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Create a new expense
 */
export const createExpense = async (expense: {
  user_id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
}) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .insert([expense])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Create expense error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Update an expense
 */
export const updateExpense = async (expenseId: string, updates: any) => {
  try {
    const { data, error } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', expenseId)
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Update expense error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Delete an expense
 */
export const deleteExpense = async (expenseId: string) => {
  try {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId);

    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    console.error('Delete expense error:', error);
    return { error: error.message };
  }
};

// ============================================
// INCOME SERVICES
// ============================================

/**
 * Get all income records for a user
 */
export const getIncomes = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('incomes')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Get incomes error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Create a new income record
 */
export const createIncome = async (income: {
  user_id: string;
  source: string;
  amount: number;
  description: string;
  date: string;
}) => {
  try {
    const { data, error } = await supabase
      .from('incomes')
      .insert([income])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Create income error:', error);
    return { data: null, error: error.message };
  }
};

// ============================================
// CHILIMBA SERVICES
// ============================================

/**
 * Get all Chilimba groups for a user
 */
export const getChilimbaGroups = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('chilimba_groups')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Get chilimba groups error:', error);
    return { data: null, error: error.message };
  }
};

/**
 * Create a new Chilimba group
 */
export const createChilimbaGroup = async (group: {
  user_id: string;
  name: string;
  members: number;
  contribution: number;
  frequency: string;
  next_payout: string;
  my_turn: number;
  color: string;
}) => {
  try {
    const { data, error } = await supabase
      .from('chilimba_groups')
      .insert([group])
      .select()
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (error: any) {
    console.error('Create chilimba group error:', error);
    return { data: null, error: error.message };
  }
};

// ============================================
// REALTIME SUBSCRIPTIONS
// ============================================

/**
 * Subscribe to expense changes
 */
export const subscribeToExpenses = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel('expenses-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'expenses',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

/**
 * Unsubscribe from a channel
 */
export const unsubscribe = (channel: any) => {
  supabase.removeChannel(channel);
};
