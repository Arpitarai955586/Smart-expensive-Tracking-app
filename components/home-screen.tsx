'use client';

import { Expense, Category, ExpenseSummary } from '@/types/expense';
import { formatCurrency } from '@/utils/expense-utils';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { TrendingUp, TrendingDown, Calendar, DollarSign } from 'lucide-react';

interface HomeScreenProps {
  expenses: Expense[];
  categories: Category[];
  summary: ExpenseSummary;
}

export default function HomeScreen({ expenses, categories, summary }: HomeScreenProps) {
  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  
  // Get current month expenses
  const currentMonthExpenses = expenses.filter(
    expense => expense.date >= currentMonthStart && expense.date <= currentMonthEnd
  );
  
  // Get recent transactions (last 10)
  const recentTransactions = [...expenses]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 10);

  const getCategoryInfo = (categoryName: string) => {
    return categories.find(cat => cat.name === categoryName);
  };

  const currentMonthTotal = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back!
        </h1>
        <p className="text-gray-600">
          {format(now, 'MMMM yyyy')}
        </p>
      </div>

      {/* Balance/Summary Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-blue-100 text-sm">Monthly Spending</span>
            <DollarSign className="w-4 h-4 text-blue-100" />
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(currentMonthTotal)}
          </p>
          <p className="text-blue-100 text-xs mt-1">
            {currentMonthExpenses.length} transaction{currentMonthExpenses.length !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-purple-100 text-sm">Daily Average</span>
            <Calendar className="w-4 h-4 text-purple-100" />
          </div>
          <p className="text-2xl font-bold">
            {formatCurrency(summary.averageDailyExpense)}
          </p>
          <p className="text-purple-100 text-xs mt-1">
            This month
          </p>
        </div>
      </div>

      {/* Month-over-Month Change */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">vs Last Month</p>
            <div className="flex items-center space-x-2">
              {summary.monthOverMonthChange >= 0 ? (
                <TrendingUp className="w-5 h-5 text-red-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-green-500" />
              )}
              <span className={`text-lg font-semibold ${
                summary.monthOverMonthChange >= 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {summary.monthOverMonthChange >= 0 ? '+' : ''}
                {summary.monthOverMonthChange.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Total Expenses</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(summary.totalExpenses)}
            </p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Transactions</h3>
          <span className="text-sm text-gray-500">
            {recentTransactions.length} of {expenses.length}
          </span>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 mb-3">
              <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-gray-500">No transactions yet</p>
            <p className="text-sm text-gray-400 mt-1">Start tracking your expenses</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((expense) => {
              const categoryInfo = getCategoryInfo(expense.category);
              
              return (
                <div
                  key={expense.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                      style={{ backgroundColor: categoryInfo?.color + '20' }}
                    >
                      {categoryInfo?.icon || '📦'}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 text-sm">{expense.description}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>{categoryInfo?.name || expense.category}</span>
                        <span>•</span>
                        <span>{format(expense.date, 'MMM d')}</span>
                      </div>
                      {expense.notes && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1">{expense.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <span className="font-semibold text-gray-900 text-sm">
                    {formatCurrency(expense.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        {Object.entries(summary.totalByCategory)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 4)
          .map(([category, amount]) => {
            const categoryInfo = getCategoryInfo(category);
            
            return (
              <div key={category} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-lg">{categoryInfo?.icon || '📦'}</span>
                  <span className="text-sm font-medium text-gray-700">{category}</span>
                </div>
                <p className="text-lg font-semibold text-gray-900">
                  {formatCurrency(amount)}
                </p>
              </div>
            );
          })}
      </div>
    </div>
  );
}
