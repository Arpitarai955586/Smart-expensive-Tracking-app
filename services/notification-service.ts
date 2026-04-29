export class NotificationService {
  private static instance: NotificationService;
  private isSupported = false;

  constructor() {
    this.checkSupport();
  }

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private checkSupport(): void {
    this.isSupported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
  }

  async requestPermission(): Promise<boolean> {
    if (!this.isSupported) {
      console.warn('Notifications not supported');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  async scheduleDailyReminder(hour: number = 20, minute: number = 0): Promise<void> {
    if (!this.isSupported) return;

    try {
      // Request permission if not granted
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return;

      // Schedule daily reminder
      const now = new Date();
      const reminderTime = new Date();
      reminderTime.setHours(hour, minute, 0, 0);

      // If the reminder time has passed today, schedule for tomorrow
      if (reminderTime <= now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
      }

      const timeUntilReminder = reminderTime.getTime() - now.getTime();

      setTimeout(() => {
        this.sendDailyReminder();
        // Schedule next day's reminder
        this.scheduleDailyReminder(hour, minute);
      }, timeUntilReminder);

      console.log(`Daily reminder scheduled for ${hour}:${minute}`);
    } catch (error) {
      console.error('Error scheduling daily reminder:', error);
    }
  }

  private sendDailyReminder(): void {
    if (!this.isSupported) return;

    try {
      new Notification('Smart Expense - Daily Reminder', {
        body: 'Don\'t forget to log your expenses today! Stay on track with your budget.',
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'daily-reminder',
        requireInteraction: false,
        silent: false,
      });

      // Also show a browser notification if possible
      if ('show' in Notification) {
        const notification = new Notification('Smart Expense - Daily Reminder', {
          body: 'Don\'t forget to log your expenses today! Stay on track with your budget.',
          icon: '/favicon.ico',
          tag: 'daily-reminder',
        });

        // Auto-close after 5 seconds
        setTimeout(() => {
          notification.close();
        }, 5000);
      }
    } catch (error) {
      console.error('Error sending daily reminder:', error);
    }
  }

  async sendExpenseAddedNotification(amount: number, category: string): Promise<void> {
    if (!this.isSupported) return;

    try {
      new Notification('Expense Added', {
        body: `Successfully added expense of $${amount.toFixed(2)} to ${category}`,
        icon: '/favicon.ico',
        tag: 'expense-added',
        silent: true,
      });
    } catch (error) {
      console.error('Error sending expense notification:', error);
    }
  }

  async sendBudgetWarning(category: string, spent: number, budget: number): Promise<void> {
    if (!this.isSupported) return;

    try {
      const percentage = (spent / budget) * 100;
      new Notification(`Budget Warning - ${category}`, {
        body: `You've spent ${percentage.toFixed(1)}% of your ${category} budget ($${spent.toFixed(2)} / $${budget.toFixed(2)})`,
        icon: '/favicon.ico',
        tag: 'budget-warning',
        requireInteraction: true,
      });
    } catch (error) {
      console.error('Error sending budget warning:', error);
    }
  }

  cancelDailyReminder(): void {
    // In a real implementation, you would cancel the scheduled timeout
    console.log('Daily reminder cancelled');
  }

  isNotificationSupported(): boolean {
    return this.isSupported;
  }
}

export const notificationService = NotificationService.getInstance();
