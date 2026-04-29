import { saveAs } from 'file-saver';
import { Expense } from '@/types/expense';

export const exportToCSV = (expenses: Expense[], filename: string = 'expenses.csv') => {
  if (expenses.length === 0) {
    alert('No expenses to export');
    return;
  }

  // Create CSV content
  const headers = ['ID', 'Amount', 'Description', 'Category', 'Date', 'Notes', 'Created At', 'Updated At'];
  const csvRows = expenses.map(expense => [
    expense.id,
    expense.amount.toString(),
    `"${expense.description.replace(/"/g, '""')}"`, // Escape quotes in description
    expense.category,
    expense.date.toLocaleDateString(),
    `"${(expense.notes || '').replace(/"/g, '""')}"`, // Escape quotes in notes
    expense.createdAt.toLocaleDateString(),
    expense.updatedAt.toLocaleDateString()
  ]);

  const csvContent = [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, filename);
};

export const exportToJSON = (expenses: Expense[], filename: string = 'expenses.json') => {
  if (expenses.length === 0) {
    alert('No expenses to export');
    return;
  }

  const jsonContent = JSON.stringify(expenses, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  saveAs(blob, filename);
};
