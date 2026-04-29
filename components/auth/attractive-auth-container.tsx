'use client';

import { useState } from 'react';
import { User } from '@/types/auth';
import { saveUserSession } from '@/utils/auth-utils';
import AttractiveLoginForm from './attractive-login-form';
import AttractiveRegisterForm from './attractive-register-form';
import { Sparkles, CreditCard, TrendingUp, Shield } from 'lucide-react';

interface AttractiveAuthContainerProps {
  onAuthSuccess: (user: User) => void;
}

export default function AttractiveAuthContainer({ onAuthSuccess }: AttractiveAuthContainerProps) {
  const [isLogin, setIsLogin] = useState(true);

  const handleAuthSuccess = (user: User) => {
    saveUserSession(user);
    onAuthSuccess(user);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-200 rounded-full opacity-20 blur-3xl transform -translate-x-1/2 -translate-y-1/2"></div>
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Left side - Marketing content */}
          <div className="hidden lg:block">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-2xl">
              <div className="flex items-center space-x-2 mb-6">
                <Sparkles className="w-6 h-6 text-yellow-300" />
                <h1 className="text-3xl font-bold">Smart Expense</h1>
              </div>
              
              <h2 className="text-4xl font-bold mb-6">
                Track Your Expenses
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">
                  Smartly
                </span>
              </h2>
              
              <p className="text-white/80 mb-8 text-lg">
                Take control of your finances with our beautiful and intuitive expense tracking app. 
                Monitor spending, analyze trends, and make smarter financial decisions.
              </p>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <CreditCard className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Smart Tracking</h3>
                    <p className="text-white/70 text-sm">Categorize and organize expenses effortlessly</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Beautiful Analytics</h3>
                    <p className="text-white/70 text-sm">Visual insights into your spending patterns</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Secure & Private</h3>
                    <p className="text-white/70 text-sm">Your data stays safe and private</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-white/20">
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">10K+</div>
                    <div className="text-xs text-white/70">Users</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">4.8★</div>
                    <div className="text-xs text-white/70">Rating</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">$2M+</div>
                    <div className="text-xs text-white/70">Tracked</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side - Auth forms */}
          <div className="w-full max-w-md mx-auto">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20">
              {/* Mobile header */}
              <div className="lg:hidden text-center mb-8">
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Sparkles className="w-6 h-6 text-indigo-600" />
                  <h1 className="text-2xl font-bold text-gray-900">Smart Expense</h1>
                </div>
                <p className="text-gray-600">Track your expenses beautifully</p>
              </div>

              {/* Tab switcher */}
              <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
                <button
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
                    isLogin
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
                    !isLogin
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {/* Forms */}
              <div className="transition-all duration-300">
                {isLogin ? (
                  <AttractiveLoginForm
                    onSuccess={handleAuthSuccess}
                    onSwitchToRegister={() => setIsLogin(false)}
                  />
                ) : (
                  <AttractiveRegisterForm
                    onSuccess={handleAuthSuccess}
                    onSwitchToLogin={() => setIsLogin(true)}
                  />
                )}
              </div>
            </div>

                      </div>
        </div>
      </div>
    </div>
  );
}
