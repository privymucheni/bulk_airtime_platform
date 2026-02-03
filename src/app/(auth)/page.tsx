'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import AirFlowLogo from '@/components/AirFlowLogo';

export default function LoginPage() {
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'company'>('company');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const { login, signup } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }

      if (!acceptTerms) {
        setError('Please accept the Terms & Conditions');
        setLoading(false);
        return;
      }

      const result = await signup(email, password, name, role, role === 'company' ? companyName : undefined);
      setLoading(false);

      if (result.success) {
        setSuccess(result.message);
        setTimeout(() => {
          setIsSignUp(false);
          setPassword('');
          setConfirmPassword('');
          setSuccess('');
          setCompanyName('');
        }, 3000);
      } else {
        setError(result.message);
      }
    } else {
      if (role === 'admin' && !email.endsWith('@airflow.co.zw')) {
        setLoading(false);
        setError('Wrong credentials. You must be an admin to sign in.');
        return;
      }

      const success = await login(email, password, role);
      setLoading(false);

      if (!success) {
        setError('Invalid email or password');
      }
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#2d2440] via-[#1f1a2e] to-[#1a1625] flex items-center justify-center p-4 sm:p-6 lg:p-8 relative overflow-hidden">
      {/* Enhanced background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(139,92,246,0.12),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(99,102,241,0.12),transparent_50%)]" />

      {/* Animated gradient orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl animate-pulse delay-1000" />

      <div className="w-full max-w-md relative z-10">
        {/* Main Card with improved styling */}
        <div className="bg-gradient-to-br from-[#2a2438]/95 to-[#1f1a2e]/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-[#3d3550]/50 overflow-hidden">
          {/* Card Content */}
          <div className="p-8 sm:p-10">
            {/* Branding with better spacing */}
            <div className="flex justify-center mb-8">
              <AirFlowLogo variant="light" size={48} showText={true} />
            </div>

            {/* Role Selector with improved design */}
            <div className="mb-8">
              <div className="bg-[#1a1625]/60 p-1.5 rounded-xl flex gap-1.5 border border-[#3d3550]/30">
                <button
                  type="button"
                  onClick={() => setRole('company')}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 ${role === 'company'
                    ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/30 scale-105'
                    : 'text-gray-400 hover:text-gray-300 hover:bg-[#2a2438]/50'
                    }`}
                >
                  Company
                </button>
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 ${role === 'admin'
                    ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white shadow-lg shadow-purple-500/30 scale-105'
                    : 'text-gray-400 hover:text-gray-300 hover:bg-[#2a2438]/50'
                    }`}
                >
                  Admin
                </button>
              </div>
            </div>

            {/* Card Title with better typography */}
            <div className="text-center mb-8">
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2">
                {isSignUp ? 'Join us in a Snap' : 'Welcome Back'}
              </h1>
              <p className="text-gray-400 text-sm">
                {isSignUp ? 'Create your account to get started' : 'Sign in to continue to AirFlow'}
              </p>
            </div>

            {/* Form with improved spacing */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {isSignUp && (
                <>
                  {/* Full Name */}
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-200 mb-2.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3.5 bg-[#1a1625]/80 text-white placeholder-gray-500 border border-[#3d3550]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 hover:border-[#3d3550]"
                      required
                    />
                  </div>

                  {/* Company Name (if company role) */}
                  {role === 'company' && (
                    <div>
                      <label htmlFor="company" className="block text-sm font-semibold text-gray-200 mb-2.5">
                        Company Name
                      </label>
                      <input
                        type="text"
                        id="company"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Your Company"
                        className="w-full px-4 py-3.5 bg-[#1a1625]/80 text-white placeholder-gray-500 border border-[#3d3550]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 hover:border-[#3d3550]"
                        required
                      />
                    </div>
                  )}
                </>
              )}

              {/* Email Address */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-200 mb-2.5">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@site.com"
                  className="w-full px-4 py-3.5 bg-[#1a1625]/80 text-white placeholder-gray-500 border border-[#3d3550]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 hover:border-[#3d3550]"
                  required
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-semibold text-gray-200 mb-2.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full px-4 py-3.5 bg-[#1a1625]/80 text-white placeholder-gray-500 border border-[#3d3550]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 hover:border-[#3d3550] pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-400 hover:text-purple-300 transition-colors p-1"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password (Sign Up Only) */}
              {isSignUp && (
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-200 mb-2.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className="w-full px-4 py-3.5 bg-[#1a1625]/80 text-white placeholder-gray-500 border border-[#3d3550]/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-200 hover:border-[#3d3550] pr-12"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400 transition-colors p-1"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Terms & Conditions (Sign Up Only) */}
              {isSignUp && (
                <div className="flex items-start gap-3 pt-2">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-[#3d3550] bg-[#1a1625] text-purple-600 focus:ring-2 focus:ring-purple-500 cursor-pointer"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-300 leading-relaxed cursor-pointer">
                    <span className="font-semibold text-white">Terms & Conditions</span>
                    <br />
                    <span className="text-xs">
                      Accept our{' '}
                      <a href="#" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">
                        Terms of Service
                      </a>{' '}
                      and{' '}
                      <a href="#" className="text-purple-400 hover:text-purple-300 underline underline-offset-2">
                        Privacy Policy
                      </a>
                    </span>
                  </label>
                </div>
              )}

              {/* Error/Success Messages */}
              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl backdrop-blur-sm">
                  <p className="text-sm text-red-400 font-medium">{error}</p>
                </div>
              )}

              {success && (
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-xl backdrop-blur-sm">
                  <p className="text-sm text-green-400 font-medium">{success}</p>
                </div>
              )}

              {/* Submit Button with improved styling */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-purple-500 text-white text-base font-bold rounded-xl shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 hover:from-purple-500 hover:to-purple-400 active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-lg"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Please wait...
                    </span>
                  ) : (
                    isSignUp ? 'Begin Your Journey' : 'Sign In'
                  )}
                </button>
              </div>

              {/* Footer Links */}
              <div className="text-center pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                    setSuccess('');
                    setPassword('');
                    setConfirmPassword('');
                    setAcceptTerms(false);
                  }}
                  className="text-sm text-purple-400 hover:text-purple-300 font-medium hover:underline underline-offset-4 transition-colors"
                >
                  {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Join us"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Footer text */}
        <p className="text-center text-gray-500 text-xs mt-6">
          © 2026 AirFlow. All rights reserved.
        </p>
      </div>
    </div>
  );
}

