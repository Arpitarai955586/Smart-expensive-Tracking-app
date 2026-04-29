'use client';

import { Expense, Category } from '@/types/expense';
import { formatCurrency } from '@/utils/expense-utils';
import { format } from 'date-fns';
import { Trash2, Edit } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  categories: Category[];
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
}

export default function ExpenseList({ expenses, categories, onDelete, onEdit }: ExpenseListProps) {
  const getCategoryInfo = (categoryName: string) => {
    return categories.find(cat => cat.name === categoryName);
  };

  const sortedExpenses = [...expenses].sort((a, b) => b.date.getTime() - a.date.getTime());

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
    <div className="space-y-2">
      {sortedExpenses.map((expense) => {
        const categoryInfo = getCategoryInfo(expense.category);
        
        return (
          <div
            key={expense.id}
            className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                  style={{ backgroundColor: categoryInfo?.color + '20' }}
                >
                  {categoryInfo?.icon || '📦'}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{expense.description}</p>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span>{categoryInfo?.name || expense.category}</span>
                    <span>•</span>
                    <span>{format(expense.date, 'MMM d, yyyy')}</span>
                  </div>
                  {expense.notes && (
                    <p className="text-sm text-gray-400 mt-1">{expense.notes}</p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className="font-semibold text-gray-900">
                  {formatCurrency(expense.amount)}
                </span>
                <div className="flex space-x-1">
                  <button
                    onClick={() => onEdit(expense)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(expense.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
