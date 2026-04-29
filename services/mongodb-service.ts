import { MongoClient, Db, Collection, ObjectId } from 'mongodb';
import { Expense, Category } from '@/types/expense';
import { User } from '@/types/auth';

export class MongoDBService {
  private static instance: MongoDBService;
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private isConnected = false;

  private constructor() {
    this.connect();
  }

  static getInstance(): MongoDBService {
    if (!MongoDBService.instance) {
      MongoDBService.instance = new MongoDBService();
    }
    return MongoDBService.instance;
  }

  private async connect(): Promise<void> {
    try {
      const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_expense_tracker';
      console.log('Attempting to connect to MongoDB with URI:', uri);

      this.client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000, // 5 second timeout
        connectTimeoutMS: 5000,
      });

      await this.client.connect();

      // Extract database name from URI or use default
      const dbName = this.extractDatabaseName(uri);
      this.db = this.client.db(dbName);

      this.isConnected = true;
      console.log(`Connected to MongoDB successfully - Database: ${dbName}`);
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      this.isConnected = false;
      // Don't throw error, just mark as not connected
      // Application will work with localStorage fallback
    }
  }

  private extractDatabaseName(uri: string): string {
    try {
      // Extract database name from MongoDB URI
      // mongodb://localhost:27017/smart_expense_tracker -> smart_expense_tracker
      const parts = uri.split('/');
      const lastPart = parts[parts.length - 1];

      if (lastPart && lastPart !== '') {
        // Remove any query parameters
        const dbName = lastPart.split('?')[0];
        return dbName;
      }

      return 'smart_expense_tracker'; // Default database name
    } catch (error) {
      console.error('Error extracting database name:', error);
      return 'smart_expense_tracker';
    }
  }

  private async ensureConnected(): Promise<boolean> {
    if (!this.isConnected) {
      await this.connect();
    }
    return this.isConnected && this.db !== null;
  }

  // User operations
  async saveUser(user: User): Promise<boolean> {
    const isConnected = await this.ensureConnected();
    if (!isConnected || !this.db) return false;

    try {
      const usersCollection = this.db.collection('users');
      await usersCollection.updateOne(
        { email: user.email },
        {
          $set: {
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
            updatedAt: new Date()
          }
        },
        { upsert: true }
      );
      return true;
    } catch (error) {
      console.error('Error saving user:', error);
      return false;
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    const isConnected = await this.ensureConnected();
    if (!isConnected || !this.db) return null;

    try {
      const usersCollection = this.db.collection('users');
      const user = await usersCollection.findOne({ email });

      if (user) {
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: new Date(user.createdAt)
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
    await this.ensureConnected();
    if (!this.db) return;

    try {
      const categoriesCollection = this.db.collection('categories');

      for (const category of categories) {
        await categoriesCollection.updateOne(
          { id: category.id },
          {
            $set: {
              id: category.id,
              name: category.name,
              color: category.color,
              icon: category.icon,
              budget: category.budget,
              createdAt: category.createdAt,
              updatedAt: new Date()
            }
          },
          { upsert: true }
        );
      }
    } catch (error) {
      console.error('Error saving categories:', error);
      throw error;
    }
  }

  async getCategories(): Promise<Category[]> {
    await this.ensureConnected();
    if (!this.db) return [];

    try {
      const categoriesCollection = this.db.collection('categories');
      const categories = await categoriesCollection.find({}).toArray();

      return categories.map((cat: any) => ({
        id: cat.id,
        name: cat.name,
        color: cat.color,
        icon: cat.icon,
        budget: cat.budget,
        createdAt: new Date(cat.createdAt)
      }));
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }

  // Expense operations
  async saveExpense(expense: Expense, userId: string): Promise<void> {
    await this.ensureConnected();
    if (!this.db) return;

    try {
      const expensesCollection = this.db.collection('expenses');
      await expensesCollection.updateOne(
        { id: expense.id },
        {
          $set: {
            id: expense.id,
            amount: expense.amount,
            description: expense.description,
            category: expense.category,
            date: expense.date,
            notes: expense.notes,
            createdAt: expense.createdAt,
            updatedAt: new Date(),
            userId: userId
          }
        },
        { upsert: true }
      );
    } catch (error) {
      console.error('Error saving expense:', error);
      throw error;
    }
  }

  async getExpenses(userId: string): Promise<Expense[]> {
    await this.ensureConnected();
    if (!this.db) return [];

    try {
      const expensesCollection = this.db.collection('expenses');
      const expenses = await expensesCollection
        .find({ userId: userId })
        .sort({ date: -1, createdAt: -1 })
        .toArray();

      return expenses.map((exp: any) => ({
        id: exp.id,
        amount: exp.amount,
        description: exp.description,
        category: exp.category,
        date: new Date(exp.date),
        notes: exp.notes,
        createdAt: new Date(exp.createdAt),
        updatedAt: new Date(exp.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting expenses:', error);
      return [];
    }
  }

  async updateExpense(expense: Expense): Promise<void> {
    await this.ensureConnected();
    if (!this.db) return;

    try {
      const expensesCollection = this.db.collection('expenses');
      await expensesCollection.updateOne(
        { id: expense.id },
        {
          $set: {
            amount: expense.amount,
            description: expense.description,
            category: expense.category,
            date: expense.date,
            notes: expense.notes,
            updatedAt: new Date()
          }
        }
      );
    } catch (error) {
      console.error('Error updating expense:', error);
      throw error;
    }
  }

  async deleteExpense(expenseId: string): Promise<void> {
    await this.ensureConnected();
    if (!this.db) return;

    try {
      const expensesCollection = this.db.collection('expenses');
      await expensesCollection.deleteOne({ id: expenseId });
    } catch (error) {
      console.error('Error deleting expense:', error);
      throw error;
    }
  }

  async searchExpenses(userId: string, query: string): Promise<Expense[]> {
    await this.ensureConnected();
    if (!this.db) return [];

    try {
      const expensesCollection = this.db.collection('expenses');
      const expenses = await expensesCollection
        .find({
          userId: userId,
          $or: [
            { description: { $regex: query, $options: 'i' } },
            { notes: { $regex: query, $options: 'i' } },
            { category: { $regex: query, $options: 'i' } }
          ]
        })
        .sort({ date: -1, createdAt: -1 })
        .toArray();

      return expenses.map((exp: any) => ({
        id: exp.id,
        amount: exp.amount,
        description: exp.description,
        category: exp.category,
        date: new Date(exp.date),
        notes: exp.notes,
        createdAt: new Date(exp.createdAt),
        updatedAt: new Date(exp.updatedAt)
      }));
    } catch (error) {
      console.error('Error searching expenses:', error);
      return [];
    }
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
    await this.ensureConnected();
    if (!this.db) return;

    try {
      const expensesCollection = this.db.collection('expenses');
      await expensesCollection.deleteMany({ userId: userId });
    } catch (error) {
      console.error('Error clearing user data:', error);
      throw error;
    }
  }

  // Get database statistics
  async getDatabaseStats(userId: string): Promise<any> {
    await this.ensureConnected();
    if (!this.db) return null;

    try {
      const expensesCollection = this.db.collection('expenses');
      const [expenseCount, totalAmount] = await Promise.all([
        expensesCollection.countDocuments({ userId: userId }),
        expensesCollection.aggregate([
          { $match: { userId: userId } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]).toArray()
      ]);

      return {
        expenseCount,
        totalAmount: totalAmount[0]?.total || 0
      };
    } catch (error) {
      console.error('Error getting database stats:', error);
      return null;
    }
  }

  // Close connection
  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      this.isConnected = false;
    }
  }

  // Check connection status
  isConnectionActive(): boolean {
    return this.isConnected;
  }
}

// Singleton instance
export const mongoDBService = MongoDBService.getInstance();
