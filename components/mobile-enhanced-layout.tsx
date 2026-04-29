'use client';

import { ReactNode, useState, useEffect } from 'react';
import { User } from '@/types/auth';
import { useTheme } from '@/contexts/theme-context';
import { 
  LogOut, 
  User as UserIcon, 
  Sparkles, 
  Home, 
  TrendingUp, 
  List, 
  Plus, 
  Moon, 
  Sun, 
  Search, 
  Download, 
  Bell,
  Menu,
  X,
  ChevronRight,
  Wallet,
  CreditCard
} from 'lucide-react';
import { exportToCSV } from '@/utils/csv-export';

type TabType = 'home' | 'dashboard' | 'expenses' | 'add';

interface MobileEnhancedLayoutProps {
  children: ReactNode;
  user: User;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onLogout: () => void;
  onAddExpense: () => void;
  onSearch: (query: string) => void;
  expenses: any[];
}

export default function MobileEnhancedLayout({ 
  children, 
  user, 
  activeTab, 
  onTabChange, 
  onLogout,
  onAddExpense,
  onSearch,
  expenses
}: MobileEnhancedLayoutProps) {
  const { theme, toggleTheme, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effects
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const tabs = [
    { 
      id: 'home' as TabType, 
      label: 'Home', 
      icon: Home,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-500'
    },
    { 
      id: 'dashboard' as TabType, 
      label: 'Analytics', 
      icon: TrendingUp,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-500'
    },
    { 
      id: 'expenses' as TabType, 
      label: 'Expenses', 
      icon: List,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500'
    },
    { 
      id: 'add' as TabType, 
      label: 'Add', 
      icon: Plus,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500'
    },
  ];

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch(query);
  };

  const handleExport = () => {
    exportToCSV(expenses, `expenses-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDark ? 'bg-gray-900' : 'bg-gradient-to-br from-indigo-50 via-white to-purple-50'
    }`}>
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-0 left-0 w-96 h-96 rounded-full transition-all duration-1000 ${
          isDark ? 'bg-purple-900/20' : 'bg-indigo-200/30'
        } blur-3xl animate-pulse`}></div>
        <div className={`absolute bottom-0 right-0 w-96 h-96 rounded-full transition-all duration-1000 ${
          isDark ? 'bg-blue-900/20' : 'bg-purple-200/30'
        } blur-3xl animate-pulse animation-delay-2000`}></div>
        <div className={`absolute top-1/2 left-1/2 w-96 h-96 rounded-full transition-all duration-1000 ${
          isDark ? 'bg-pink-900/20' : 'bg-pink-200/30'
        } blur-3xl animate-pulse animation-delay-4000 transform -translate-x-1/2 -translate-y-1/2`}></div>
      </div>

      {/* Enhanced Header */}
      <div className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled ? 'shadow-2xl' : 'shadow-lg'
      } ${
        isDark 
          ? 'bg-gray-800/95 backdrop-blur-xl border-gray-700' 
          : 'bg-white/95 backdrop-blur-xl border-white/20'
      } border-b`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-3">
              <div className={`relative p-3 rounded-2xl shadow-lg transform transition-all duration-300 hover:scale-110 ${
                isDark 
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-600' 
                  : 'bg-gradient-to-br from-indigo-600 to-purple-600'
              }`}>
                <Sparkles className="w-6 h-6 text-white animate-pulse" />
                <div className="absolute inset-0 rounded-2xl bg-white/20 animate-ping"></div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Smart Expense
                </h1>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Track expenses beautifully
                </p>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center space-x-3">
              {/* Search Bar */}
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className={`pl-10 pr-4 py-2.5 w-64 rounded-xl border transition-all duration-300 ${
                    isDark
                      ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:bg-gray-700'
                      : 'bg-white/50 backdrop-blur-sm border-gray-200 text-gray-900 placeholder-gray-500 focus:bg-white'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                />
                {searchQuery && (
                  <button
                    onClick={() => handleSearch('')}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-lg transition-all duration-200 ${
                      isDark 
                        ? 'hover:bg-gray-600 text-gray-400' 
                        : 'hover:bg-gray-200 text-gray-500'
                    }`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <button
                onClick={handleExport}
                className={`p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                  isDark 
                    ? 'hover:bg-gray-700 text-gray-300 bg-gray-800' 
                    : 'hover:bg-gray-100 text-gray-600 bg-white'
                } shadow-lg`}
                title="Export to CSV"
              >
                <Download className="w-5 h-5" />
              </button>
              
              <button
                onClick={toggleTheme}
                className={`p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                  isDark 
                    ? 'hover:bg-gray-700 text-yellow-400 bg-gray-800' 
                    : 'hover:bg-gray-100 text-gray-600 bg-white'
                } shadow-lg`}
                title="Toggle dark mode"
              >
                {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
              
              {/* User Profile */}
              <div className="flex items-center space-x-3 pl-3 border-l border-gray-300">
                <div className="text-right">
                  <p className={`text-sm font-semibold ${
                    isDark ? 'text-white' : 'text-gray-900'
                  }`}>{user.name}</p>
                  <p className={`text-xs ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>{user.email}</p>
                </div>
                <div className={`p-3 rounded-xl shadow-lg ${
                  isDark 
                    ? 'bg-gradient-to-br from-indigo-600 to-purple-600' 
                    : 'bg-gradient-to-br from-indigo-100 to-purple-100'
                }`}>
                  <UserIcon className={`w-5 h-5 ${
                    isDark ? 'text-white' : 'text-indigo-600'
                  }`} />
                </div>
                <button
                  onClick={onLogout}
                  className={`p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                    isDark 
                      ? 'hover:bg-red-900/30 text-red-400 bg-red-900/20' 
                      : 'hover:bg-red-50 text-red-600 bg-red-50'
                  } shadow-lg`}
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className={`lg:hidden p-3 rounded-xl transition-all duration-300 hover:scale-105 ${
                isDark 
                  ? 'bg-gray-800 text-gray-300' 
                  : 'bg-white text-gray-600'
              } shadow-lg`}
            >
              {showMobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Search Bar */}
          {showSearch && (
            <div className="mt-4 lg:hidden">
              <div className="relative">
                <Search className={`absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all duration-300 ${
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
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {showMobileMenu && (
        <div className="lg:hidden fixed inset-0 z-30 pt-20">
          <div 
            className={`absolute inset-0 transition-opacity duration-300 ${
              isDark ? 'bg-gray-900/95' : 'bg-black/50'
            }`}
            onClick={() => setShowMobileMenu(false)}
          />
          <div className={`absolute right-0 top-20 w-80 h-full transition-transform duration-300 transform ${
            showMobileMenu ? 'translate-x-0' : 'translate-x-full'
          } ${
            isDark ? 'bg-gray-800' : 'bg-white'
          } shadow-2xl`}>
            <div className="p-6 space-y-6">
              {/* Mobile Search */}
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500'
                  } focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>

              {/* Mobile Actions */}
              <div className="space-y-3">
                <button
                  onClick={() => { setShowSearch(!showSearch); setShowMobileMenu(false); }}
                  className={`w-full flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                    isDark 
                      ? 'hover:bg-gray-700 text-gray-300' 
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <Search className="w-5 h-5" />
                  <span>Search Expenses</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </button>
                
                <button
                  onClick={() => { handleExport(); setShowMobileMenu(false); }}
                  className={`w-full flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                    isDark 
                      ? 'hover:bg-gray-700 text-gray-300' 
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <Download className="w-5 h-5" />
                  <span>Export to CSV</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </button>
                
                <button
                  onClick={() => { toggleTheme(); setShowMobileMenu(false); }}
                  className={`w-full flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                    isDark 
                      ? 'hover:bg-gray-700 text-gray-300' 
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  {isDark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                  <span>{isDark ? 'Dark Mode' : 'Light Mode'}</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </button>
              </div>

              {/* User Profile */}
              <div className={`border-t pt-6 ${
                isDark ? 'border-gray-700' : 'border-gray-200'
              }`}>
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`p-3 rounded-xl ${
                    isDark 
                      ? 'bg-gradient-to-br from-indigo-600 to-purple-600' 
                      : 'bg-gradient-to-br from-indigo-100 to-purple-100'
                  }`}>
                    <UserIcon className={`w-5 h-5 ${
                      isDark ? 'text-white' : 'text-indigo-600'
                    }`} />
                  </div>
                  <div>
                    <p className={`font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>{user.name}</p>
                    <p className={`text-sm ${
                      isDark ? 'text-gray-400' : 'text-gray-500'
                    }`}>{user.email}</p>
                  </div>
                </div>
                
                <button
                  onClick={() => { onLogout(); setShowMobileMenu(false); }}
                  className={`w-full flex items-center space-x-3 p-4 rounded-xl transition-all duration-300 ${
                    isDark 
                      ? 'hover:bg-red-900/30 text-red-400' 
                      : 'hover:bg-red-50 text-red-600'
                  }`}
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Navigation Tabs */}
      <div className={`sticky top-16 z-30 transition-all duration-300 ${
        isDark 
          ? 'bg-gray-800/90 backdrop-blur-xl border-gray-700' 
          : 'bg-white/90 backdrop-blur-xl border-white/20'
      } border-b shadow-sm`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-2 sm:space-x-4 py-4 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex-shrink-0 flex items-center space-x-2 px-4 sm:px-6 py-3 rounded-2xl font-medium text-sm transition-all duration-300 transform hover:scale-105 ${
                    isActive
                      ? `bg-gradient-to-r ${tab.color} text-white shadow-xl scale-105`
                      : isDark
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${
                    isActive ? 'bg-white/20' : ''
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="hidden sm:inline">{tab.label}</span>
                  {isActive && (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="transition-all duration-500">
          {children}
        </div>
      </div>

      
      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-20">
        <div className={`${
          isDark 
            ? 'bg-gray-800/95 backdrop-blur-xl border-gray-700' 
            : 'bg-white/95 backdrop-blur-xl border-white/20'
        } border-t shadow-2xl`}>
          <div className="flex justify-around py-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex flex-col items-center p-2 rounded-xl transition-all duration-300 ${
                    isActive
                      ? `text-white ${tab.bgColor} scale-110`
                      : isDark
                      ? 'text-gray-400 hover:text-gray-200'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">{tab.label}</span>
                  {isActive && (
                    <div className="w-1 h-1 bg-white rounded-full mt-1"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add bottom padding for mobile navigation */}
      <div className="lg:hidden h-20"></div>
    </div>
  );
}
