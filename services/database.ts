import initSqlJs, { Database } from 'sql.js';
import { Expense, Category } from '@/types/expense';
import { User } from '@/types/auth';

export class DatabaseService {
  private db: Database | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeDatabase();
  }

  private async initializeDatabase(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const SQL = await initSqlJs({
        locateFile: (file) => `https://sql.js.org/dist/${file}`
      });

      this.db = new SQL.Database();

      // Create tables
      this.createTables();
      this.isInitialized = true;

      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      // Fallback to localStorage if database fails
      this.isInitialized = false;
    }
  }

  private createTables(): void {
    if (!this.db) return;

    // Create users table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        created_at TEXT NOT NULL
      )
    `);

    // Create categories table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        color TEXT NOT NULL,
        icon TEXT NOT NULL,
        budget REAL,
        created_at TEXT NOT NULL
      )
    `);

    // Create expenses table
    this.db.run(`
      CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        description TEXT NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        user_id TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )
    `);

    // Create indexes for better performance
    this.db.run('CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses(user_id)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date)');
    this.db.run('CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category)');
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.initializeDatabase();
    }
  }

  // User operations
  async saveUser(user: User): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) return;

    try {
      this.db.run(`
        INSERT OR REPLACE INTO users (id, email, name, created_at)
        VALUES (?, ?, ?, ?)
      `, [user.id, user.email, user.name, user.createdAt.toISOString()]);
    } catch (error) {
      console.error('Error saving user:', error);
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    await this.ensureInitialized();
    if (!this.db) return null;

    try {
      const stmt = this.db.prepare(`
        SELECT * FROM users WHERE email = ?
      `);
      const result = stmt.get([email]) as any;
      stmt.free();

      if (result) {
        return {
          id: result.id,
          email: result.email,
          name: result.name,
          createdAt: new Date(result.created_at),
        };
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  }

  // Category operations
  async saveCategories(categories: Category[]): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) return;

    try {
      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO categories (id, name, color, icon, budget, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      categories.forEach(category => {
        stmt.run([
          category.id,
          category.name,
          category.color,
          category.icon,
          category.budget || null,
          category.createdAt.toISOString()
        ]);
      });

      stmt.free();
    } catch (error) {
      console.error('Error saving categories:', error);
    }
  }

  async getCategories(): Promise<Category[]> {
    await this.ensureInitialized();
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare('SELECT * FROM categories ORDER BY name');
      const results = stmt.all([]) as any[];
      stmt.free();

      return results.map(row => ({
        id: row.id,
        name: row.name,
        color: row.color,
        icon: row.icon,
        budget: row.budget,
        createdAt: new Date(row.created_at),
      }));
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }

  // Expense operations
  async saveExpense(expense: Expense, userId: string): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) return;

    try {
      this.db.run(`
        INSERT OR REPLACE INTO expenses 
        (id, amount, description, category, date, notes, created_at, updated_at, user_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        expense.id,
        expense.amount,
        expense.description,
        expense.category,
        expense.date.toISOString(),
        expense.notes || null,
        expense.createdAt.toISOString(),
        expense.updatedAt.toISOString(),
        userId
      ]);
    } catch (error) {
      console.error('Error saving expense:', error);
    }
  }

  async getExpenses(userId: string): Promise<Expense[]> {
    await this.ensureInitialized();
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare(`
        SELECT * FROM expenses 
        WHERE user_id = ? 
        ORDER BY date DESC, created_at DESC
      `);
      const results = stmt.getAsObject([userId]) as any[];
      stmt.free();

      return results.map(row => ({
        id: row.id,
        amount: row.amount,
        description: row.description,
        category: row.category,
        date: new Date(row.date),
        notes: row.notes,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    } catch (error) {
      console.error('Error getting expenses:', error);
      return [];
    }
  }

  async updateExpense(expense: Expense): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) return;

    try {
      this.db.run(`
        UPDATE expenses 
        SET amount = ?, description = ?, category = ?, date = ?, notes = ?, updated_at = ?
        WHERE id = ?
      `, [
        expense.amount,
        expense.description,
        expense.category,
        expense.date.toISOString(),
        expense.notes || null,
        new Date().toISOString(),
        expense.id
      ]);
    } catch (error) {
      console.error('Error updating expense:', error);
    }
  }

  async deleteExpense(expenseId: string): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) return;

    try {
      this.db.run('DELETE FROM expenses WHERE id = ?', [expenseId]);
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  }

  async searchExpenses(userId: string, query: string): Promise<Expense[]> {
    await this.ensureInitialized();
    if (!this.db) return [];

    try {
      const stmt = this.db.prepare(`
        SELECT * FROM expenses 
        WHERE user_id = ? AND (
          description LIKE ? OR 
          notes LIKE ? OR 
          category LIKE ?
        )
        ORDER BY date DESC, created_at DESC
      `);

      const searchTerm = `%${query}%`;
      const results = stmt.getAsObject([userId, searchTerm, searchTerm, searchTerm]) as any[];
      stmt.free();

      return results.map(row => ({
        id: row.id,
        amount: row.amount,
        description: row.description,
        category: row.category,
        date: new Date(row.date),
        notes: row.notes,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      }));
    } catch (error) {
      console.error('Error searching expenses:', error);
      return [];
    }
  }

  // Export functionality
  async exportExpensesToCSV(userId: string): Promise<string> {
    await this.ensureInitialized();
    if (!this.db) return '';

    try {
      const stmt = this.db.prepare(`
        SELECT 
          id,
          amount,
          description,
          category,
          date,
          notes,
          created_at,
          updated_at
        FROM expenses 
        WHERE user_id = ? 
        ORDER BY date DESC
      `);
      const results = stmt.getAsObject([userId]) as any[];
      stmt.free();

      if (results.length === 0) return '';

      // Create CSV content
      const headers = ['ID', 'Amount', 'Description', 'Category', 'Date', 'Notes', 'Created At', 'Updated At'];
      const csvRows = results.map(row => [
        row.id,
        row.amount,
        `"${row.description.replace(/"/g, '""')}"`, // Escape quotes in description
        row.category,
        new Date(row.date).toLocaleDateString(),
        `"${(row.notes || '').replace(/"/g, '""')}"`, // Escape quotes in notes
        new Date(row.created_at).toLocaleDateString(),
        new Date(row.updated_at).toLocaleDateString()
      ]);

      return [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');
    } catch (error) {
      console.error('Error exporting expenses:', error);
      return '';
    }
  }

  // Clear user data
  async clearUserData(userId: string): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) return;

    try {
      this.db.run('DELETE FROM expenses WHERE user_id = ?', [userId]);
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }

  // Get database statistics
  async getDatabaseStats(userId: string): Promise<any> {
    await this.ensureInitialized();
    if (!this.db) return null;

    try {
      const expenseCount = this.db.getAsObject([
        'SELECT COUNT(*) as count FROM expenses WHERE user_id = ?',
        [userId]
      ]) as any;

      const totalAmount = this.db.getAsObject([
        'SELECT SUM(amount) as total FROM expenses WHERE user_id = ?',
        [userId]
      ]) as any;

      return {
        expenseCount: expenseCount.count,
        totalAmount: totalAmount.total || 0
      };
    } catch (error) {
      console.error('Error getting database stats:', error);
      return null;
    }
  }

  // Close database
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.isInitialized = false;
    }
  }
}

// Singleton instance
export const databaseService = new DatabaseService();
