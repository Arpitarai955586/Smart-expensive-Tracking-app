'use client';

import { ReactNode, useState } from 'react';
import { User } from '@/types/auth';
import { useTheme } from '@/contexts/theme-context';
import { LogOut, User as UserIcon, Sparkles, Home, TrendingUp, List, Plus, Moon, Sun, Search, Download, Bell } from 'lucide-react';
import { exportToCSV } from '@/utils/csv-export';

type TabType = 'home' | 'dashboard' | 'expenses' | 'add';

interface EnhancedLayoutProps {
  children: ReactNode;
  user: User;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onLogout: () => void;
  onAddExpense: () => void;
  onSearch: (query: string) => void;
  expenses: any[];
}

export default function EnhancedLayout({ 
  children, 
  user, 
  activeTab, 
  onTabChange, 
  onLogout,
  onAddExpense,
  onSearch,
  expenses
}: EnhancedLayoutProps) {
  const { theme, toggleTheme, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'dashboard' as TabType, label: 'Analytics', icon: TrendingUp },
    { id: 'expenses' as TabType, label: 'Expenses', icon: List },
    { id: 'add' as TabType, label: 'Add', icon: Plus },
  ];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch(query);
  };

  const handleExport = () => {
    exportToCSV(expenses, `expenses-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50'
    }`}>
      {/* Beautiful Header */}
      <div className={`${
        isDark 
          ? 'bg-gray-800/90 border-gray-700' 
          : 'bg-white/80 backdrop-blur-xl border-white/20'
      } border-b shadow-lg transition-colors duration-300`}>
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-xl ${
                isDark 
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-600' 
                  : 'bg-gradient-to-br from-indigo-600 to-purple-600'
              }`}>
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className={`text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent`}>
                Smart Expense
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              {/* Search Button */}
              <button
                onClick={() => setShowSearch(!showSearch)}
                className={`p-2 rounded-xl transition-all duration-200 ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <Search className="w-5 h-5" />
              </button>
              
              {/* Export Button */}
              <button
                onClick={handleExport}
                className={`p-2 rounded-xl transition-all duration-200 ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
                title="Export to CSV"
              >
                <Download className="w-5 h-5" />
              </button>
              
              {/* Dark Mode Toggle */}
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-xl transition-all duration-200 ${
                  isDark 
                    ? 'hover:bg-gray-700 text-yellow-400' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
                title="Toggle dark mode"
              >
                {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
              
              {/* User Profile */}
              <div className="flex items-center space-x-2">
                <div className={`text-right hidden sm:block`}>
                  <p className={`text-sm font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>{user.name}</p>
                  <p className={`text-xs ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>{user.email}</p>
                </div>
                <div className={`p-2 rounded-xl ${
                  isDark 
                    ? 'bg-gray-700' 
                    : 'bg-gradient-to-br from-indigo-100 to-purple-100'
                }`}>
                  <UserIcon className={`w-5 h-5 ${
                    isDark ? 'text-indigo-400' : 'text-indigo-600'
                  }`} />
                </div>
                <button
                  onClick={onLogout}
                  className={`p-2 rounded-xl transition-all duration-200 ${
                    isDark 
                      ? 'hover:bg-red-900/30 text-red-400' 
                      : 'hover:bg-red-50 text-red-600'
                  }`}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Search Bar */}
          {showSearch && (
            <div className="mt-4">
              <div className="relative">
                <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all duration-200 ${
                    isDark
                      ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-white/50 backdrop-blur-sm border-gray-200 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                {searchQuery && (
                  <button
                    onClick={() => handleSearch('')}
                    className={`absolute right-4 top-1/2 transform -translate-y-1/2 p-1 rounded-lg ${
                      isDark 
                        ? 'hover:bg-gray-600 text-gray-400' 
                        : 'hover:bg-gray-200 text-gray-500'
                    }`}
                  >
                    <span className="text-lg">×</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Navigation Tabs */}
      <div className={`${
        isDark 
          ? 'bg-gray-800/60 border-gray-700' 
          : 'bg-white/60 backdrop-blur-xl border-white/20'
      } border-b shadow-sm transition-colors duration-300`}>
        <div className="max-w-md mx-auto px-4">
          <div className="flex space-x-2 py-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex-1 py-2 px-3 rounded-xl font-medium text-sm transition-all duration-200 flex items-center justify-center space-x-2 ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg transform scale-105'
                      : isDark
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        {children}
      </div>

      {/* Enhanced Floating Add Button */}
      {activeTab !== 'add' && (
        <button
          onClick={onAddExpense}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white w-16 h-16 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 flex items-center justify-center transform hover:scale-110"
        >
          <Plus className="w-7 h-7" />
        </button>
      )}
    </div>
  );
}
