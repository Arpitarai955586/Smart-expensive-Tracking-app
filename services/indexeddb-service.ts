import { Expense, Category } from '@/types/expense';
import { User } from '@/types/auth';

export class IndexedDBService {
  private dbName = 'SmartExpenseDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  constructor() {
    this.initDB();
  }

  private async initDB(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('Failed to open database');
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('Database initialized successfully');
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create users store
        if (!db.objectStoreNames.contains('users')) {
          const userStore = db.createObjectStore('users', { keyPath: 'id' });
          userStore.createIndex('email', 'email', { unique: true });
        }

        // Create categories store
        if (!db.objectStoreNames.contains('categories')) {
          db.createObjectStore('categories', { keyPath: 'id' });
        }

        // Create expenses store
        if (!db.objectStoreNames.contains('expenses')) {
          const expenseStore = db.createObjectStore('expenses', { keyPath: 'id' });
          expenseStore.createIndex('userId', 'userId', { unique: false });
          expenseStore.createIndex('date', 'date', { unique: false });
          expenseStore.createIndex('category', 'category', { unique: false });
        }
      };
    });
  }

  private async ensureDB(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.initDB();
    }
    if (!this.db) {
      throw new Error('Database not initialized');
    }
    return this.db;
  }

  // User operations
  async saveUser(user: User): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['users'], 'readwrite');
      const store = transaction.objectStore('users');
      const request = store.put({
        ...user,
        createdAt: user.createdAt.toISOString(),
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['users'], 'readonly');
      const store = transaction.objectStore('users');
      const index = store.index('email');
      const request = index.get(email);

      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          resolve({
            id: result.id,
            email: result.email,
            name: result.name,
            createdAt: new Date(result.createdAt),
          });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Category operations
  async saveCategories(categories: Category[]): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['categories'], 'readwrite');
      const store = transaction.objectStore('categories');
      
      let completed = 0;
      const total = categories.length;

      categories.forEach(category => {
        const request = store.put({
          ...category,
          createdAt: category.createdAt.toISOString(),
        });

        request.onsuccess = () => {
          completed++;
          if (completed === total) {
            resolve();
          }
        };
        request.onerror = () => reject(request.error);
      });
    });
  }

  async getCategories(): Promise<Category[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['categories'], 'readonly');
      const store = transaction.objectStore('categories');
      const request = store.getAll();

      request.onsuccess = () => {
        const results = request.result.map((row: any) => ({
          id: row.id,
          name: row.name,
          color: row.color,
          icon: row.icon,
          budget: row.budget,
          createdAt: new Date(row.createdAt),
        }));
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Expense operations
  async saveExpense(expense: Expense, userId: string): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['expenses'], 'readwrite');
      const store = transaction.objectStore('expenses');
      const request = store.put({
        ...expense,
        userId,
        date: expense.date.toISOString(),
        createdAt: expense.createdAt.toISOString(),
        updatedAt: expense.updatedAt.toISOString(),
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getExpenses(userId: string): Promise<Expense[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['expenses'], 'readonly');
      const store = transaction.objectStore('expenses');
      const index = store.index('userId');
      const request = index.getAll(userId);

      request.onsuccess = () => {
        const results = request.result
          .map((row: any) => ({
            id: row.id,
            amount: row.amount,
            description: row.description,
            category: row.category,
            date: new Date(row.date),
            notes: row.notes,
            createdAt: new Date(row.createdAt),
            updatedAt: new Date(row.updatedAt),
          }))
          .sort((a, b) => b.date.getTime() - a.date.getTime());
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async updateExpense(expense: Expense): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['expenses'], 'readwrite');
      const store = transaction.objectStore('expenses');
      const request = store.put({
        ...expense,
        date: expense.date.toISOString(),
        createdAt: expense.createdAt.toISOString(),
        updatedAt: new Date().toISOString(),
      });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteExpense(expenseId: string): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['expenses'], 'readwrite');
      const store = transaction.objectStore('expenses');
      const request = store.delete(expenseId);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async searchExpenses(userId: string, query: string): Promise<Expense[]> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['expenses'], 'readonly');
      const store = transaction.objectStore('expenses');
      const index = store.index('userId');
      const request = index.getAll(userId);

      request.onsuccess = () => {
        const searchTerm = query.toLowerCase();
        const results = request.result
          .filter((row: any) => 
            row.description.toLowerCase().includes(searchTerm) ||
            (row.notes && row.notes.toLowerCase().includes(searchTerm)) ||
            row.category.toLowerCase().includes(searchTerm)
          )
          .map((row: any) => ({
            id: row.id,
            amount: row.amount,
            description: row.description,
            category: row.category,
            date: new Date(row.date),
            notes: row.notes,
            createdAt: new Date(row.createdAt),
            updatedAt: new Date(row.updatedAt),
          }))
          .sort((a, b) => b.date.getTime() - a.date.getTime());
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Export functionality
  async exportExpensesToCSV(userId: string): Promise<string> {
    const expenses = await this.getExpenses(userId);
    
    if (expenses.length === 0) return '';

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

    return [headers.join(','), ...csvRows.map(row => row.join(','))].join('\n');
  }

  // Clear user data
  async clearUserData(userId: string): Promise<void> {
    const db = await this.ensureDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['expenses'], 'readwrite');
      const store = transaction.objectStore('expenses');
      const index = store.index('userId');
      const request = index.openCursor(IDBKeyRange.only(userId));

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        } else {
          resolve();
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Get database statistics
  async getDatabaseStats(userId: string): Promise<any> {
    const expenses = await this.getExpenses(userId);
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    return {
      expenseCount: expenses.length,
      totalAmount
    };
  }

  // Close database
  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

// Singleton instance
export const indexedDBService = new IndexedDBService();
