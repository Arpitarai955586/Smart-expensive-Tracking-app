'use client';

import { useState } from 'react';
import { User } from '@/types/auth';
import { saveUserSession } from '@/utils/auth-utils';
import LoginForm from './login-form';
import RegisterForm from './register-form';

interface AuthContainerProps {
  onAuthSuccess: (user: User) => void;
}

export default function AuthContainer({ onAuthSuccess }: AuthContainerProps) {
  const [isLogin, setIsLogin] = useState(true);

  const handleAuthSuccess = (user: User) => {
    saveUserSession(user);
    onAuthSuccess(user);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {isLogin ? (
          <LoginForm
            onSuccess={handleAuthSuccess}
            onSwitchToRegister={() => setIsLogin(false)}
          />
        ) : (
          <RegisterForm
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setIsLogin(true)}
          />
        )}
      </div>
    </div>
  );
}
