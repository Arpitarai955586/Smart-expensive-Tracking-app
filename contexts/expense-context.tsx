'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Expense, Category, ExpenseSummary, MonthlyData } from '@/types/expense';
import { User } from '@/types/auth';
import { DEFAULT_CATEGORIES, calculateExpenseSummary, getMonthlyData } from '@/utils/expense-utils';

// State interface
interface ExpenseState {
  expenses: Expense[];
  categories: Category[];
  user: User | null;
  isLoading: boolean;
  summary: ReturnType<typeof calculateExpenseSummary>;
  monthlyData: ReturnType<typeof getMonthlyData>;
}

// Action types
type ExpenseAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string }
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'LOAD_DATA'; payload: { expenses: Expense[]; categories: Category[] } }
  | { type: 'CLEAR_DATA' };

// Initial state
const initialState: ExpenseState = {
  expenses: [],
  categories: DEFAULT_CATEGORIES,
  user: null,
  isLoading: true,
  summary: {
    totalExpenses: 0,
    totalByCategory: {},
    averageDailyExpense: 0,
    monthOverMonthChange: 0,
  },
  monthlyData: [],
};

// Reducer function
function expenseReducer(state: ExpenseState, action: ExpenseAction): ExpenseState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'ADD_EXPENSE':
      const newExpenses = [...state.expenses, action.payload];
      return {
        ...state,
        expenses: newExpenses,
        summary: calculateExpenseSummary(newExpenses),
        monthlyData: getMonthlyData(newExpenses),
      };

    case 'UPDATE_EXPENSE':
      const updatedExpenses = state.expenses.map(expense =>
        expense.id === action.payload.id ? action.payload : expense
      );
      return {
        ...state,
        expenses: updatedExpenses,
        summary: calculateExpenseSummary(updatedExpenses),
        monthlyData: getMonthlyData(updatedExpenses),
      };

    case 'DELETE_EXPENSE':
      const filteredExpenses = state.expenses.filter(expense => expense.id !== action.payload);
      return {
        ...state,
        expenses: filteredExpenses,
        summary: calculateExpenseSummary(filteredExpenses),
        monthlyData: getMonthlyData(filteredExpenses),
      };

    case 'SET_EXPENSES':
      return {
        ...state,
        expenses: action.payload,
        summary: calculateExpenseSummary(action.payload),
        monthlyData: getMonthlyData(action.payload),
      };

    case 'SET_CATEGORIES':
      return {
        ...state,
        categories: action.payload,
      };

    case 'LOAD_DATA':
      return {
        ...state,
        expenses: action.payload.expenses,
        categories: action.payload.categories,
        summary: calculateExpenseSummary(action.payload.expenses),
        monthlyData: getMonthlyData(action.payload.expenses),
      };

    case 'CLEAR_DATA':
      return {
        ...state,
        expenses: [],
        categories: DEFAULT_CATEGORIES,
        summary: {
          totalExpenses: 0,
          totalByCategory: {},
          averageDailyExpense: 0,
          monthOverMonthChange: 0,
        },
        monthlyData: [],
      };

    default:
      return state;
  }
}

// Context interface
interface ExpenseContextType {
  state: ExpenseState;
  dispatch: React.Dispatch<ExpenseAction>;
  // Convenience methods
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;
  setUser: (user: User | null) => void;
  loadData: () => void;
  clearData: () => void;
}

// Create context
const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

// Provider component
interface ExpenseProviderProps {
  children: ReactNode;
}

export function ExpenseProvider({ children }: ExpenseProviderProps) {
  const [state, dispatch] = useReducer(expenseReducer, initialState);

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedExpenses = localStorage.getItem('expenses');
    const savedCategories = localStorage.getItem('categories');
    
    if (savedExpenses || savedCategories) {
      try {
        const expenses = savedExpenses ? JSON.parse(savedExpenses) : [];
        const categories = savedCategories ? JSON.parse(savedCategories) : DEFAULT_CATEGORIES;
        
        // Convert date strings back to Date objects
        const parsedExpenses = expenses.map((expense: any) => ({
          ...expense,
          date: new Date(expense.date),
          createdAt: new Date(expense.createdAt),
          updatedAt: new Date(expense.updatedAt),
        }));
        
        const parsedCategories = categories.map((category: any) => ({
          ...category,
          createdAt: new Date(category.createdAt),
        }));
        
        dispatch({ type: 'LOAD_DATA', payload: { expenses: parsedExpenses, categories: parsedCategories } });
        dispatch({ type: 'SET_LOADING', payload: false });
      } catch (error) {
        console.error('Error loading data from localStorage:', error);
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    if (state.expenses.length > 0 || localStorage.getItem('expenses')) {
      localStorage.setItem('expenses', JSON.stringify(state.expenses));
    }
  }, [state.expenses]);

  // Save categories to localStorage whenever they change
  useEffect(() => {
    if (state.categories.length > 0 || localStorage.getItem('categories')) {
      localStorage.setItem('categories', JSON.stringify(state.categories));
    }
  }, [state.categories]);

  // Convenience methods
  const addExpense = async (expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Save to API if user is logged in
    if (state.user) {
      try {
        const response = await fetch('/api/expenses', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ expense: newExpense, userId: state.user.id }),
        });

        if (!response.ok) {
          console.error('Failed to save expense to API');
        }
      } catch (error) {
        console.error('Failed to save expense to API:', error);
      }
    }
    
    dispatch({ type: 'ADD_EXPENSE', payload: newExpense });
  };

  const updateExpense = (expense: Expense) => {
    dispatch({ type: 'UPDATE_EXPENSE', payload: { ...expense, updatedAt: new Date() } });
  };

  const deleteExpense = (id: string) => {
    dispatch({ type: 'DELETE_EXPENSE', payload: id });
  };

  const setUser = (user: User | null) => {
    dispatch({ type: 'SET_USER', payload: user });
  };

  const loadData = async () => {
    try {
      // Load from localStorage as fallback
      const savedExpenses = localStorage.getItem('expenses');
      const savedCategories = localStorage.getItem('categories');
      
      let expenses: Expense[] = [];
      let categories: Category[] = DEFAULT_CATEGORIES;
      
      // Try to load from API if user is logged in
      if (state.user) {
        try {
          const response = await fetch(`/api/expenses?userId=${state.user.id}`);
          if (response.ok) {
            const data = await response.json();
            expenses = data.expenses.map((exp: any) => ({
              ...exp,
              date: new Date(exp.date),
              createdAt: new Date(exp.createdAt),
              updatedAt: new Date(exp.updatedAt),
            }));
          }
        } catch (error) {
          console.error('Failed to load from API, using localStorage:', error);
          
          // Fallback to localStorage
          if (savedExpenses) {
            expenses = JSON.parse(savedExpenses).map((exp: any) => ({
              ...exp,
              date: new Date(exp.date),
              createdAt: new Date(exp.createdAt),
              updatedAt: new Date(exp.updatedAt),
            }));
          }
        }
      } else {
        // Use localStorage if no user is logged in
        if (savedExpenses) {
          expenses = JSON.parse(savedExpenses).map((exp: any) => ({
            ...exp,
            date: new Date(exp.date),
            createdAt: new Date(exp.createdAt),
            updatedAt: new Date(exp.updatedAt),
          }));
        }
      }
      
      dispatch({ type: 'LOAD_DATA', payload: { expenses, categories } });
    } catch (error) {
      console.error('Error loading data:', error);
      dispatch({ type: 'LOAD_DATA', payload: { expenses: [], categories: DEFAULT_CATEGORIES } });
    }
    
    dispatch({ type: 'SET_LOADING', payload: false });
  };

  const clearData = () => {
    dispatch({ type: 'CLEAR_DATA' });
    localStorage.removeItem('expenses');
    localStorage.removeItem('categories');
  };

  const value: ExpenseContextType = {
    state,
    dispatch,
    addExpense,
    updateExpense,
    deleteExpense,
    setUser,
    loadData,
    clearData,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
}

// Hook to use the context
export function useExpenseContext() {
  const context = useContext(ExpenseContext);
  if (context === undefined) {
    throw new Error('useExpenseContext must be used within an ExpenseProvider');
  }
  return context;
}
