export interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  budget?: number;
  createdAt: Date;
}

export interface ExpenseSummary {
  totalExpenses: number;
  totalByCategory: Record<string, number>;
  averageDailyExpense: number;
  monthOverMonthChange: number;
}

export interface MonthlyData {
  month: string;
  amount: number;
  category: string;
}
