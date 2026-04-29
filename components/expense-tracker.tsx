'use client';

import { useState, useEffect } from 'react';
import { Expense, Category } from '@/types/expense';
import { User } from '@/types/auth';
import { getUserSession, clearUserSession } from '@/utils/auth-utils';
import { useExpenseContext } from '@/contexts/expense-context';
import AttractiveExpenseForm from './attractive-expense-form';
import EnhancedExpenseList from './enhanced-expense-list';
import EnhancedAnalytics from './enhanced-analytics';
import MobileEnhancedHomeScreen from './mobile-enhanced-home-screen';
import AttractiveAuthContainer from './auth/attractive-auth-container';
import MobileEnhancedLayout from './mobile-enhanced-layout';
import { indexedDBService } from '@/services/indexeddb-service';
import { notificationService } from '@/services/notification-service';
import { Plus } from 'lucide-react';

type TabType = 'home' | 'dashboard' | 'expenses' | 'add';

export default function ExpenseTracker() {
  const { state, addExpense, updateExpense, deleteExpense, setUser: setContextUser, loadData } = useExpenseContext();
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Check authentication state on mount
  useEffect(() => {
    const currentUser = getUserSession();
    if (currentUser) {
      setUser(currentUser);
    }
  }, []);

  // Filter expenses based on search
  const filteredExpenses = state.expenses.filter(expense =>
    expense.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    expense.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    expense.amount.toString().includes(searchQuery)
  );

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleAuthSuccess = (currentUser: User) => {
    setUser(currentUser);
    setContextUser(currentUser);
    loadData();
  };

  const handleLogout = () => {
    clearUserSession();
    setUser(null);
    setActiveTab('home');
  };

  const handleAddExpense = (expenseData: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    addExpense(expenseData);
    setShowExpenseForm(false);
    setEditingExpense(null);
  };

  const handleUpdateExpense = (updatedExpense: Expense) => {
    updateExpense(updatedExpense);
    setEditingExpense(null);
    setShowExpenseForm(false);
  };

  const handleDeleteExpense = (id: string) => {
    deleteExpense(id);
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setShowExpenseForm(true);
  };

  // Show authentication screen if not logged in
  if (!user) {
    return <AttractiveAuthContainer onAuthSuccess={handleAuthSuccess} />;
  }

  // Show loading state
  if (state.isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <MobileEnhancedLayout
      user={user}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={handleLogout}
      onAddExpense={() => setShowExpenseForm(true)}
      onSearch={handleSearch}
      expenses={filteredExpenses}
    >
      {activeTab === 'home' && (
        <MobileEnhancedHomeScreen
          expenses={filteredExpenses}
          categories={state.categories}
          summary={state.summary}
        />
      )}
      
      {activeTab === 'dashboard' && (
        <EnhancedAnalytics 
          summary={state.summary} 
          monthlyData={state.monthlyData} 
          categories={state.categories} 
        />
      )}
      
      {activeTab === 'expenses' && (
        <EnhancedExpenseList
          expenses={state.expenses}
          categories={state.categories}
          onDelete={handleDeleteExpense}
          onEdit={handleEditExpense}
        />
      )}
      
      {activeTab === 'add' && (
        <div className="text-center py-12">
          <button
            onClick={() => setShowExpenseForm(true)}
            className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white px-8 py-6 rounded-3xl font-medium shadow-2xl inline-flex items-center gap-3 transform hover:scale-105 transition-all duration-300"
          >
            <Plus className="w-6 h-6" />
            Add New Expense
          </button>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Or click the floating + button
          </p>
        </div>
      )}

      {/* Expense Form Modal */}
      {showExpenseForm && (
        <AttractiveExpenseForm
          onSubmit={editingExpense ? 
            (expenseData: any) => handleUpdateExpense({ 
              ...expenseData, 
              id: editingExpense.id,
              createdAt: editingExpense.createdAt,
              updatedAt: new Date()
            }) : 
            handleAddExpense
          }
          categories={state.categories}
          editingExpense={editingExpense || undefined}
          onClose={() => {
            setShowExpenseForm(false);
            setEditingExpense(null);
          }}
        />
      )}
    </MobileEnhancedLayout>
  );
}
