import { Expense, Category, ExpenseSummary, MonthlyData } from '@/types/expense';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, subMonths } from 'date-fns';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Food', color: '#ef4444', icon: '🍔', createdAt: new Date() },
  { id: '2', name: 'Transport', color: '#3b82f6', icon: '🚗', createdAt: new Date() },
  { id: '3', name: 'Shopping', color: '#8b5cf6', icon: '🛍️', createdAt: new Date() },
  { id: '4', name: 'Entertainment', color: '#f59e0b', icon: '🎬', createdAt: new Date() },
  { id: '5', name: 'Bills', color: '#10b981', icon: '📄', createdAt: new Date() },
  { id: '6', name: 'Healthcare', color: '#ec4899', icon: '🏥', createdAt: new Date() },
  { id: '7', name: 'Other', color: '#6b7280', icon: '📦', createdAt: new Date() },
];

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const calculateExpenseSummary = (expenses: Expense[]): ExpenseSummary => {
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const totalByCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const currentMonthExpenses = expenses.filter(
    expense => expense.date >= currentMonthStart && expense.date <= currentMonthEnd
  );
  
  const daysInMonth = eachDayOfInterval({
    start: currentMonthStart,
    end: currentMonthEnd
  }).length;
  
  const averageDailyExpense = currentMonthExpenses.length > 0 
    ? currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0) / daysInMonth
    : 0;

  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));
  const lastMonthExpenses = expenses.filter(
    expense => expense.date >= lastMonthStart && expense.date <= lastMonthEnd
  );
  
  const lastMonthTotal = lastMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const thisMonthTotal = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  const monthOverMonthChange = lastMonthTotal > 0 
    ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
    : 0;

  return {
    totalExpenses,
    totalByCategory,
    averageDailyExpense,
    monthOverMonthChange,
  };
};

export const getMonthlyData = (expenses: Expense[]): MonthlyData[] => {
  const monthlyData: MonthlyData[] = [];
  const now = new Date();
  
  for (let i = 11; i >= 0; i--) {
    const month = subMonths(now, i);
    const monthStart = startOfMonth(month);
    const monthEnd = endOfMonth(month);
    
    const monthExpenses = expenses.filter(
      expense => expense.date >= monthStart && expense.date <= monthEnd
    );
    
    const monthTotal = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    monthlyData.push({
      month: format(month, 'MMM yyyy'),
      amount: monthTotal,
      category: 'All',
    });
  }
  
  return monthlyData;
};
