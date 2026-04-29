'use client';

import { ReactNode } from 'react';
import { User } from '@/types/auth';
import { LogOut, User as UserIcon, Sparkles, Home, TrendingUp, List, Plus } from 'lucide-react';

type TabType = 'home' | 'dashboard' | 'expenses' | 'add';

interface AttractiveLayoutProps {
  children: ReactNode;
  user: User;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onLogout: () => void;
  onAddExpense: () => void;
}

export default function AttractiveLayout({ 
  children, 
  user, 
  activeTab, 
  onTabChange, 
  onLogout,
  onAddExpense 
}: AttractiveLayoutProps) {
  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'dashboard' as TabType, label: 'Analytics', icon: TrendingUp },
    { id: 'expenses' as TabType, label: 'Expenses', icon: List },
    { id: 'add' as TabType, label: 'Add', icon: Plus },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Beautiful Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-white/20 shadow-lg">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-2 rounded-xl">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Smart Expense
              </h1>
            </div>
            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <div className="bg-gradient-to-br from-indigo-100 to-purple-100 p-2 rounded-xl">
                <UserIcon className="w-5 h-5 text-indigo-600" />
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Navigation Tabs */}
      <div className="bg-white/60 backdrop-blur-xl border-b border-white/20 shadow-sm">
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
