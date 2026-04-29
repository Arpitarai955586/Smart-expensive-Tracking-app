'use client';

import { useState, useMemo } from 'react';
import { Expense, Category } from '@/types/expense';
import { formatCurrency } from '@/utils/expense-utils';
import { format, isToday, isYesterday, startOfWeek, startOfMonth, isThisMonth } from 'date-fns';
import { Trash2, Edit, Filter, ChevronDown, X } from 'lucide-react';

interface EnhancedExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
}

interface GroupedExpenses {
  [key: string]: Expense[];
}

export default function EnhancedExpenseList({ 
  expenses, 
  categories, 
  onDelete, 
  onEdit 
}: EnhancedExpenseListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [swipedExpenseId, setSwipedExpenseId] = useState<string | null>(null);

  // Group expenses by date
  const groupedExpenses = useMemo(() => {
    const filteredExpenses = selectedCategory === 'all' 
      ? expenses 
      : expenses.filter(expense => expense.category === selectedCategory);

    const grouped: GroupedExpenses = {};
    
    filteredExpenses.forEach(expense => {
      const date = expense.date;
      let groupKey = '';
      
      if (isToday(date)) {
        groupKey = 'Today';
      } else if (isYesterday(date)) {
        groupKey = 'Yesterday';
      } else if (isThisMonth(date)) {
        const weekStart = startOfWeek(date);
        const weekNumber = Math.floor((date.getTime() - weekStart.getTime()) / (7 * 24 * 60 * 60 * 1000));
        groupKey = `This Week - Week ${weekNumber + 1}`;
      } else {
        groupKey = format(date, 'MMM yyyy');
      }
      
      if (!grouped[groupKey]) {
        grouped[groupKey] = [];
      }
      grouped[groupKey].push(expense);
    });

    // Sort expenses within each group by date (newest first)
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) => b.date.getTime() - a.date.getTime());
    });

    return grouped;
  }, [expenses, selectedCategory]);

  const getCategoryInfo = (categoryName: string) => {
    return categories.find(cat => cat.name === categoryName);
  };

  const handleSwipeStart = (expenseId: string) => {
    setSwipedExpenseId(expenseId);
  };

  const handleSwipeEnd = () => {
    setSwipedExpenseId(null);
  };

  const handleDelete = (id: string) => {
    onDelete(id);
    setSwipedExpenseId(null);
  };

  const handleEdit = (expense: Expense) => {
    onEdit(expense);
    setSwipedExpenseId(null);
  };

  const getCategoryOptions = () => [
    { value: 'all', label: 'All Categories', color: '#6b7280', icon: '📊' },
    ...categories.map(cat => ({
      value: cat.name,
      label: cat.name,
      color: cat.color,
      icon: cat.icon
    }))
  ];

  const selectedCategoryInfo = getCategoryOptions().find(opt => opt.value === selectedCategory);

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-gray-500">No expenses yet</p>
        <p className="text-sm text-gray-400 mt-2">Start tracking your expenses by adding your first one</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by Category</span>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center space-x-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span className="text-lg">{selectedCategoryInfo?.icon}</span>
                <span className="text-sm font-medium text-gray-700">
                  {selectedCategoryInfo?.label}
                </span>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${
                showFilterDropdown ? 'rotate-180' : ''
              }`} />
            </button>

            {showFilterDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <div className="max-h-64 overflow-y-auto">
                  {getCategoryOptions().map((option) => (
                    <button
                      key={option.value}
                      onClick={() => {
                        setSelectedCategory(option.value);
                        setShowFilterDropdown(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                        selectedCategory === option.value ? 'bg-blue-50' : ''
                      }`}
                    >
                      <span className="text-lg">{option.icon}</span>
                      <span className="text-sm font-medium text-gray-700">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grouped Expense List */}
      <div className="space-y-4">
        {Object.entries(groupedExpenses).map(([groupKey, groupExpenses]) => (
          <div key={groupKey} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {/* Group Header */}
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">{groupKey}</h3>
                <span className="text-sm text-gray-500">
                  {groupExpenses.length} transaction{groupExpenses.length !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Expense Items */}
            <div className="divide-y divide-gray-100">
              {groupExpenses.map((expense) => {
                const categoryInfo = getCategoryInfo(expense.category);
                const isSwiped = swipedExpenseId === expense.id;
                
                return (
                  <div
                    key={expense.id}
                    className={`relative overflow-hidden transition-all duration-200 ${
                      isSwiped ? 'bg-red-50' : 'hover:bg-gray-50'
                    }`}
                    onTouchStart={() => handleSwipeStart(expense.id)}
                    onTouchEnd={handleSwipeEnd}
                    onMouseEnter={() => handleSwipeStart(expense.id)}
                    onMouseLeave={handleSwipeEnd}
                  >
                    <div className={`flex items-center justify-between p-4 transition-transform duration-200 ${
                      isSwiped ? '-translate-x-20' : 'translate-x-0'
                    }`}>
                      <div className="flex items-center space-x-3 flex-1">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                          style={{ backgroundColor: categoryInfo?.color + '20' }}
                        >
                          {categoryInfo?.icon || '📦'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">
                            {expense.description}
                          </p>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <span>{categoryInfo?.name || expense.category}</span>
                            <span>•</span>
                            <span>{format(expense.date, 'MMM d, yyyy')}</span>
                          </div>
                          {expense.notes && (
                            <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                              {expense.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(expense.amount)}
                        </span>
                        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEdit(expense)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(expense.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Swipe Actions */}
                    <div className={`absolute right-0 top-0 bottom-0 flex items-center space-x-1 pr-2 bg-red-500 transition-opacity duration-200 ${
                      isSwiped ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}>
                      <button
                        onClick={() => handleEdit(expense)}
                        className="p-2 text-white hover:bg-red-600 rounded transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(expense.id)}
                        className="p-2 text-white hover:bg-red-700 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State for Filter */}
      {Object.keys(groupedExpenses).length === 0 && expenses.length > 0 && (
        <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
          <div className="text-gray-400 mb-4">
            <Filter className="w-16 h-16 mx-auto" />
          </div>
          <p className="text-gray-500">No expenses found</p>
          <p className="text-sm text-gray-400 mt-2">
            Try changing the category filter or add new expenses
          </p>
          <button
            onClick={() => setSelectedCategory('all')}
            className="mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            Clear Filter
          </button>
        </div>
      )}
    </div>
  );
}
