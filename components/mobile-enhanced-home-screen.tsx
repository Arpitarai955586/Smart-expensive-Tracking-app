'use client';

import { Expense, Category, ExpenseSummary } from '@/types/expense';
import { formatCurrency } from '@/utils/expense-utils';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  DollarSign, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight, 
  Sparkles,
  CreditCard,
  ShoppingCart,
  Coffee,
  Car,
  Home as HomeIcon,
  Heart,
  Gamepad2,
  Utensils,
  Film,
  Music,
  Book,
  Zap
} from 'lucide-react';
import { useTheme } from '@/contexts/theme-context';

interface MobileEnhancedHomeScreenProps {
  expenses: Expense[];
  categories: Category[];
  summary: ExpenseSummary;
}

export default function MobileEnhancedHomeScreen({ expenses, categories, summary }: MobileEnhancedHomeScreenProps) {
  const { isDark } = useTheme();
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

  // Category icons mapping
  const categoryIcons: Record<string, any> = {
    'Food': Utensils,
    'Transport': Car,
    'Shopping': ShoppingCart,
    'Entertainment': Film,
    'Health': Heart,
    'Education': Book,
    'Bills': CreditCard,
    'Other': Wallet
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Beautiful Header with Animation */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl sm:rounded-4xl p-6 sm:p-8 text-white shadow-2xl transform transition-all duration-500 hover:scale-[1.02]">
        {/* Animated Background Elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-10 rounded-full -mr-16 -mt-16 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white opacity-10 rounded-full -ml-12 -mb-12 animate-pulse animation-delay-1000"></div>
        <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-white opacity-5 rounded-full animate-pulse animation-delay-2000"></div>
        
        <div className="relative z-10">
          <div className="flex items-center space-x-3 mb-4">
            <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
            <h1 className="text-3xl sm:text-4xl font-bold">Welcome back!</h1>
          </div>
          <p className="text-white/90 text-lg sm:text-xl mb-6">
            {format(now, 'MMMM yyyy')}
          </p>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30 transform transition-all duration-300 hover:scale-105">
              <p className="text-xs text-white/80 mb-1">Transactions</p>
              <p className="text-xl sm:text-2xl font-bold">{currentMonthExpenses.length}</p>
              <p className="text-xs text-white/60 mt-1">This month</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30 transform transition-all duration-300 hover:scale-105">
              <p className="text-xs text-white/80 mb-1">Categories</p>
              <p className="text-xl sm:text-2xl font-bold">{categories.length}</p>
              <p className="text-xs text-white/60 mt-1">Active</p>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30 transform transition-all duration-300 hover:scale-105 sm:col-span-1 col-span-2">
              <p className="text-xs text-white/80 mb-1">Daily Avg</p>
              <p className="text-xl sm:text-2xl font-bold">{formatCurrency(summary.averageDailyExpense)}</p>
              <p className="text-xs text-white/60 mt-1">Per day</p>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white shadow-2xl transform transition-all duration-500 hover:scale-105 hover:shadow-3xl">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <span className="text-blue-100 text-sm font-medium bg-blue-800/30 px-3 py-1 rounded-full">Monthly</span>
          </div>
          <p className="text-3xl sm:text-4xl font-bold mb-2">
            {formatCurrency(currentMonthTotal)}
          </p>
          <div className="flex items-center space-x-2">
            {currentMonthExpenses.length > 0 && (
              <ArrowUpRight className="w-4 h-4 text-green-300 animate-bounce" />
            )}
            <p className="text-blue-100 text-sm">
              {currentMonthExpenses.length} transaction{currentMonthExpenses.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white shadow-2xl transform transition-all duration-500 hover:scale-105 hover:shadow-3xl">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-sm">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <span className="text-emerald-100 text-sm font-medium bg-emerald-800/30 px-3 py-1 rounded-full">Daily</span>
          </div>
          <p className="text-3xl sm:text-4xl font-bold mb-2">
            {formatCurrency(summary.averageDailyExpense)}
          </p>
          <div className="flex items-center space-x-2">
            <ArrowDownRight className="w-4 h-4 text-yellow-300 animate-pulse" />
            <p className="text-emerald-100 text-sm">Average</p>
          </div>
        </div>
      </div>

      {/* Enhanced Month-over-Month Card */}
      <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border transition-all duration-500 hover:shadow-3xl transform hover:scale-[1.02] ${
        isDark 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-100'
      }`}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Monthly Comparison</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">vs Last Month</p>
          </div>
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-full ${
            summary.monthOverMonthChange >= 0 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'
          }`}>
            {summary.monthOverMonthChange >= 0 ? (
              <TrendingUp className="w-5 h-5 text-red-600 dark:text-red-400" />
            ) : (
              <TrendingDown className="w-5 h-5 text-green-600 dark:text-green-400" />
            )}
            <span className={`text-sm font-semibold ${
              summary.monthOverMonthChange >= 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
            }`}>
              {summary.monthOverMonthChange >= 0 ? '+' : ''}
              {summary.monthOverMonthChange.toFixed(1)}%
            </span>
          </div>
        </div>
        
        <div className={`rounded-2xl p-4 sm:p-6 ${
          isDark 
            ? 'bg-gradient-to-r from-gray-700 to-gray-800' 
            : 'bg-gradient-to-r from-gray-50 to-gray-100'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Total Expenses</p>
              <p className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(summary.totalExpenses)}
              </p>
            </div>
            <div className={`p-4 rounded-2xl shadow-lg ${
              isDark ? 'bg-gray-700' : 'bg-white'
            }`}>
              <DollarSign className="w-8 h-8 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Recent Transactions */}
      <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border transition-all duration-500 hover:shadow-3xl ${
        isDark 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-100'
      }`}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Recent Transactions</h3>
          <div className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full text-sm font-medium">
            {recentTransactions.length} of {expenses.length}
          </div>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <Wallet className="w-10 h-10 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">No transactions yet</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Start tracking your expenses</p>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            {recentTransactions.map((expense, index) => {
              const categoryInfo = getCategoryInfo(expense.category);
              const Icon = categoryIcons[expense.category] || Wallet;
              
              return (
                <div
                  key={expense.id}
                  className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 border transform hover:scale-[1.02] hover:shadow-lg ${
                    isDark 
                      ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
                      : 'bg-gray-50 border-gray-200 hover:bg-white'
                  }`}
                  style={{
                    animationDelay: `${index * 100}ms`
                  }}
                >
                  <div className="flex items-center space-x-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-md transform transition-all duration-300 hover:scale-110"
                      style={{ backgroundColor: categoryInfo?.color + '20' }}
                    >
                      <Icon className="w-6 h-6" style={{ color: categoryInfo?.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">{expense.description}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span className="font-medium px-2 py-1 rounded-full text-xs" 
                              style={{ 
                                backgroundColor: categoryInfo?.color + '20',
                                color: categoryInfo?.color
                              }}>
                          {categoryInfo?.name || expense.category}
                        </span>
                        <span>•</span>
                        <span>{format(expense.date, 'MMM d')}</span>
                      </div>
                      {expense.notes && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 line-clamp-2 italic">{expense.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white text-base sm:text-lg">
                      {formatCurrency(expense.amount)}
                    </p>
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 ml-auto animate-pulse"></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Enhanced Quick Stats */}
      <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl border transition-all duration-500 hover:shadow-3xl ${
        isDark 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-100'
      }`}>
        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6">Top Categories</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.entries(summary.totalByCategory)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 4)
            .map(([category, amount], index) => {
              const categoryInfo = getCategoryInfo(category);
              const Icon = categoryIcons[category] || Wallet;
              const percentage = summary.totalExpenses > 0 ? (amount / summary.totalExpenses) * 100 : 0;
              
              return (
                <div 
                  key={category} 
                  className={`p-4 rounded-2xl transition-all duration-300 border transform hover:scale-[1.02] hover:shadow-lg ${
                    isDark 
                      ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
                      : 'bg-gray-50 border-gray-200 hover:bg-white'
                  }`}
                  style={{
                    animationDelay: `${index * 100}ms`
                  }}
                >
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-md transform transition-all duration-300 hover:scale-110"
                         style={{ backgroundColor: categoryInfo?.color || '#6b7280' }}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{category}</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    {formatCurrency(amount)}
                  </p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">{percentage.toFixed(1)}%</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {currentMonthExpenses.filter(e => e.category === category).length} items
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-1000 ease-out"
                      style={{
                        width: `${Math.min(percentage, 100)}%`,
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
