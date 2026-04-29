import { User, LoginCredentials, RegisterData } from '@/types/auth';

// No mock users - all users must register through the system

// Login function with API call
export async function mockLogin(credentials: LoginCredentials): Promise<User> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (!validatePassword(credentials.password)) {
    throw new Error('Invalid email or password');
  }

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Login failed');
    }

    return data.user;
  } catch (error) {
    throw new Error('Login failed. Please check your connection and try again.');
  }
};

export const mockRegister = async (data: RegisterData): Promise<User> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  try {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.error || 'Registration failed');
    }

    return responseData.user;
  } catch (error) {
    throw new Error('Registration failed. Please check your connection and try again.');
  }
};

export const saveUserSession = (user: User): void => {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('loginTime', new Date().toISOString());
};

export const getUserSession = (): User | null => {
  const userStr = localStorage.getItem('user');
  const loginTime = localStorage.getItem('loginTime');

  if (!userStr || !loginTime) {
    return null;
  }

  // Check if session is older than 24 hours
  const sessionAge = new Date().getTime() - new Date(loginTime).getTime();
  const maxSessionAge = 24 * 60 * 60 * 1000; // 24 hours

  if (sessionAge > maxSessionAge) {
    clearUserSession();
    return null;
  }

  try {
    const user = JSON.parse(userStr);
    return {
      ...user,
      createdAt: new Date(user.createdAt),
    };
  } catch (error) {
    clearUserSession();
    return null;
  }
};

export const clearUserSession = (): void => {
  localStorage.removeItem('user');
  localStorage.removeItem('loginTime');
  localStorage.removeItem('expenses'); // Clear user-specific data
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): boolean => {
  return password.length >= 6;
};
