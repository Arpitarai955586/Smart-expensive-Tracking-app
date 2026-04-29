'use client';

import { Expense, Category, ExpenseSummary } from '@/types/expense';
import { formatCurrency } from '@/utils/expense-utils';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { TrendingUp, TrendingDown, Calendar, DollarSign, Wallet, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';

interface AttractiveHomeScreenProps {
  expenses: Expense[];
  categories: Category[];
  summary: ExpenseSummary;
}

export default function AttractiveHomeScreen({ expenses, categories, summary }: AttractiveHomeScreenProps) {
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
      {/* Beautiful Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-3xl p-6 text-white">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12"></div>
        
        <div className="relative z-10">
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles className="w-5 h-5 text-yellow-300" />
            <h1 className="text-3xl font-bold">Welcome back!</h1>
          </div>
          <p className="text-white/80 text-lg">
            {format(now, 'MMMM yyyy')}
          </p>
          <div className="mt-4 flex items-center space-x-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
              <p className="text-xs text-white/70">Total Transactions</p>
              <p className="text-xl font-bold">{currentMonthExpenses.length}</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
              <p className="text-xs text-white/70">Categories</p>
              <p className="text-xl font-bold">{categories.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Balance Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-5 text-white shadow-xl transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <span className="text-blue-100 text-xs font-medium">Monthly</span>
          </div>
          <p className="text-2xl font-bold mb-1">
            {formatCurrency(currentMonthTotal)}
          </p>
          <div className="flex items-center space-x-1">
            {currentMonthExpenses.length > 0 && (
              <ArrowUpRight className="w-3 h-3 text-green-300" />
            )}
            <p className="text-blue-100 text-xs">
              {currentMonthExpenses.length} transaction{currentMonthExpenses.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl p-5 text-white shadow-xl transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <span className="text-emerald-100 text-xs font-medium">Daily</span>
          </div>
          <p className="text-2xl font-bold mb-1">
            {formatCurrency(summary.averageDailyExpense)}
          </p>
          <div className="flex items-center space-x-1">
            <ArrowDownRight className="w-3 h-3 text-yellow-300" />
            <p className="text-emerald-100 text-xs">Average</p>
          </div>
        </div>
      </div>

      {/* Enhanced Month-over-Month Card */}
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Monthly Comparison</h3>
            <p className="text-sm text-gray-500">vs Last Month</p>
          </div>
          <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${
            summary.monthOverMonthChange >= 0 ? 'bg-red-100' : 'bg-green-100'
          }`}>
            {summary.monthOverMonthChange >= 0 ? (
              <TrendingUp className="w-4 h-4 text-red-600" />
            ) : (
              <TrendingDown className="w-4 h-4 text-green-600" />
            )}
            <span className={`text-sm font-semibold ${
              summary.monthOverMonthChange >= 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {summary.monthOverMonthChange >= 0 ? '+' : ''}
              {summary.monthOverMonthChange.toFixed(1)}%
            </span>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(summary.totalExpenses)}
              </p>
            </div>
            <div className="bg-white p-3 rounded-xl shadow-sm">
              <DollarSign className="w-6 h-6 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Recent Transactions */}
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900">Recent Transactions</h3>
          <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-medium">
            {recentTransactions.length} of {expenses.length}
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 font-medium">No transactions yet</p>
            <p className="text-sm text-gray-400 mt-1">Start tracking your expenses</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((expense, index) => {
              const categoryInfo = getCategoryInfo(expense.category);
              
              return (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-all duration-200 border border-gray-100 hover:border-gray-200 hover:shadow-md"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-lg shadow-sm"
                      style={{ backgroundColor: categoryInfo?.color + '15' }}
                    >
                      {categoryInfo?.icon || '📦'}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">{expense.description}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                        <span className="font-medium" style={{ color: categoryInfo?.color }}>
                          {categoryInfo?.name || expense.category}
                        </span>
                        <span>•</span>
                        <span>{format(expense.date, 'MMM d')}</span>
                      </div>
                      {expense.notes && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1 italic">{expense.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-bold text-gray-900 text-sm">
                      {formatCurrency(expense.amount)}
                    </p>
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1 ml-auto"></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Enhanced Quick Stats */}
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Top Categories</h3>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(summary.totalByCategory)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 4)
            .map(([category, amount], index) => {
              const categoryInfo = getCategoryInfo(category);
              
              return (
                <div 
                  key={category} 
                  className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 hover:shadow-md transition-all duration-200 border border-gray-200"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white shadow-sm"
                         style={{ backgroundColor: categoryInfo?.color || '#6b7280' }}>
                      {categoryInfo?.icon || '📦'}
                    </div>
                    <span className="text-sm font-bold text-gray-700">{category}</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(amount)}
                  </p>
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min((amount / summary.totalExpenses) * 100, 100)}%`,
                        backgroundColor: categoryInfo?.color || '#6b7280'
                      }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
