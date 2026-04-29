import ExpenseTracker from '@/components/expense-tracker';
import { ExpenseProvider } from '@/contexts/expense-context';
import { ThemeProvider } from '@/contexts/theme-context';

export default function Home() {
  return (
    <ThemeProvider>
      <ExpenseProvider>
        <ExpenseTracker />
      </ExpenseProvider>
    </ThemeProvider>
  );
}
