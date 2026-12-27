'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const initialVariant = useMemo(() => (searchParams.get('mode') === 'signup' ? 'signup' : 'login'), [searchParams]);
  // State for handling form variant, password visibility, loading state, and error messages
  const [variant, setVariant] = useState<'login' | 'signup'>(initialVariant);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Function to validate that the phone number is exactly 10 digits
  const validatePhone = (phone: string): boolean => {
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length === 0) {
      setPhoneError('Phone number is required');
      return false;
    }
    if (digitsOnly.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      return false;
    }
    setPhoneError(null);
    return true;
  };

  // Function to validate the email format using regex
  const validateEmail = (email: string): boolean => {
    if (!email.trim()) {
      setEmailError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError(null);
    return true;
  };

  // Function to validate that the password is at least 8 characters long
  const validatePassword = (password: string): boolean => {
    if (!password) {
      setPasswordError('Password is required');
      return false;
    }
    if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters long');
      return false;
    }
    setPasswordError(null);
    return true;
  };

  // Main form submission handler for both login and signup
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setPhoneError(null);
    setEmailError(null);
    setPasswordError(null);

    try {
      const formData = new FormData(event.currentTarget);
      const email = formData.get('email')?.toString().trim();
      const password = formData.get('password')?.toString();

      // Validate email and password before proceeding
      if (!validateEmail(email || '')) {
        return;
      }

      if (!validatePassword(password || '')) {
        return;
      }

      const payload: Record<string, unknown> = {
        mode: variant,
        email,
        password,
      };

      let phone: string | undefined;
      // For signup variant, additional validation for name and phone number
      if (variant === 'signup') {
        const name = formData.get('name')?.toString().trim();
        phone = formData.get('phone')?.toString().trim();

        if (!validatePhone(phone || '')) {
          return;
        }

        payload.name = name;
        payload.phone = phone;
      }

      // Check if user already exists during signup process
      if (variant === 'signup') {
        const search = new URLSearchParams();
        if (phone) {
          search.set('phone', phone);
        }
        if (email) {
          search.set('email', email);
        }
        const query = search.toString();
        if (query) {
          const existingResponse = await fetch(`/api/users?${query}`);
          const existingData = await existingResponse.json();
          if (existingResponse.ok && existingData.success && existingData.count > 0) {
            setError('Account already exists. Please log in.');
            setVariant('login');
            setLoading(false);
            return;
          }
        }
      }

      // Handle table number persistence if coming from a QR code scan
      const storedTableNumber = localStorage.getItem('selectedTableNumber');
      if (storedTableNumber) {
        const parsedTableNumber = parseInt(storedTableNumber, 10);
        if (!Number.isNaN(parsedTableNumber) && parsedTableNumber > 0) {
          payload.tableNumber = parsedTableNumber;
        } else {
          payload.tableNumber = null;
        }
      } else {
        payload.tableNumber = null;
      }

      // API call to register or login the user
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to authenticate');
      }

      // Update local storage and notify system of authentication change
      if (typeof window !== 'undefined' && data.data) {
        const userData = { ...data.data };
        if (storedTableNumber) {
          const parsedTableNumber = parseInt(storedTableNumber, 10);
          if (!Number.isNaN(parsedTableNumber) && parsedTableNumber > 0) {
            userData.tableNumber = parsedTableNumber;
          } else {
            userData.tableNumber = null;
          }
        } else {
          userData.tableNumber = null;
        }
        localStorage.setItem('foodhubUser', JSON.stringify(userData));
        window.dispatchEvent(new Event('foodhub-auth-change'));
      }

      router.push('/');
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : 'Something went wrong';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Hook to handle redirection and storage when a Google session is detected
  useEffect(() => {
    if (status === 'authenticated' && session) {
      const userData = {
        _id: (session.user as any).id,
        name: session.user?.name,
        email: session.user?.email,
        tableNumber: (session.user as any)?.tableNumber,
        provider: 'google',
      };
      localStorage.setItem('foodhubUser', JSON.stringify(userData));
      window.dispatchEvent(new Event('foodhub-auth-change'));
      router.push('/');
    }
  }, [session, status, router]);

  const heading = variant === 'signup' ? 'Join FoodHive ' : 'Welcome Back';
  const description =
    variant === 'signup'
      ? 'Create your account and start exploring delicious food!'
      : 'Sign in to continue your culinary journey';

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16 overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Animated Floating Food Emojis for visual background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Coffee Cup - Top Left */}
        <div className="absolute top-10 left-10 animate-float-slow opacity-20">
          <div className="text-6xl">☕</div>
        </div>

        {/* Pizza - Top Right */}
        <div className="absolute top-20 right-20 animate-float-slower opacity-20">
          <div className="text-7xl">🍕</div>
        </div>

        {/* Burger - Middle Left */}
        <div className="absolute top-1/3 left-1/4 animate-float opacity-15">
          <div className="text-5xl">🍔</div>
        </div>

        {/* Cake - Middle Right */}
        <div className="absolute top-1/2 right-1/3 animate-float-slow opacity-20">
          <div className="text-6xl">🍰</div>
        </div>

        {/* Croissant - Bottom Left */}
        <div className="absolute bottom-20 left-16 animate-float-slower opacity-15">
          <div className="text-5xl">🥐</div>
        </div>

        {/* Ice Cream - Bottom Right */}
        <div className="absolute bottom-32 right-24 animate-float opacity-20">
          <div className="text-6xl">🍦</div>
        </div>

        {/* Donut - Top Center */}
        <div className="absolute top-16 left-1/2 animate-float-slow opacity-15">
          <div className="text-5xl">🍩</div>
        </div>

        {/* Cupcake - Bottom Center */}
        <div className="absolute bottom-24 left-1/3 animate-float-slower opacity-20">
          <div className="text-5xl">🧁</div>
        </div>

        {/* Cookie - Middle */}
        <div className="absolute top-2/3 right-1/4 animate-float opacity-15">
          <div className="text-4xl">🍪</div>
        </div>

        {/* Latte - Upper Middle */}
        <div className="absolute top-1/4 right-1/2 animate-float-slow opacity-20">
          <div className="text-5xl">🥤</div>
        </div>

        {/* Taco - Lower Left */}
        <div className="absolute bottom-1/3 left-20 animate-float-slower opacity-18">
          <div className="text-5xl">🌮</div>
        </div>

        {/* Sushi - Top Right Quarter */}
        <div className="absolute top-1/4 right-16 animate-float opacity-17">
          <div className="text-4xl">🍣</div>
        </div>

        {/* Hot Dog - Middle Bottom */}
        <div className="absolute bottom-40 left-1/2 animate-float-slow opacity-16">
          <div className="text-5xl">🌭</div>
        </div>

        {/* Fries - Upper Right */}
        <div className="absolute top-32 right-1/3 animate-float-slower opacity-19">
          <div className="text-4xl">🍟</div>
        </div>

        {/* Popcorn - Lower Right */}
        <div className="absolute bottom-1/4 right-12 animate-float opacity-18">
          <div className="text-5xl">🍿</div>
        </div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white shadow-2xl rounded-3xl border-2 border-gray-200 p-8 space-y-6 animate-fade-in-up">
          {/* Logo */}
          <div className="flex justify-center mb-4 animate-scale-in">
            <Image
              src="https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771251924/logo1_glrj1h.png"
              alt="FoodHive Logo"
              width={250}
              height={160}
              className="h-28 w-auto drop-shadow-md hover:scale-110 transition-transform duration-300"
            />
          </div>

          {/* Brand / Heading */}
          <div className="space-y-2 text-center animate-fade-in">
            <h1
              className="text-4xl font-extrabold tracking-tight"
              style={{ color: '#7d853a' }}
            >
              {heading}
            </h1>
            <p className="text-gray-600 text-sm">{description}</p>
          </div>

          {/* Google Sign In */}
          <Button
            type="button"
            className="w-full h-12 relative overflow-hidden group border-0 bg-white shadow-lg hover:shadow-xl rounded-xl transition-all duration-300 hover:scale-105 animate-slide-in"
            style={{
              background: 'linear-gradient(to right, #ffffff 0%, #f8f9fa 100%)',
              border: '2px solid #dadce0'
            }}
            onClick={() => signIn('google')}
            disabled={loading}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(to right, #f8f9fa 0%, #ffffff 100%)';
              e.currentTarget.style.borderColor = '#5f6368';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(to right, #ffffff 0%, #f8f9fa 100%)';
              e.currentTarget.style.borderColor = '#dadce0';
            }}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-blue-50/0 via-blue-50/30 to-red-50/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
            <span className="relative flex items-center justify-center gap-3">
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition-colors text-base">
                {variant === 'signup' ? 'Sign up with Google' : 'Sign in with Google'}
              </span>
            </span>
          </Button>

          {/* Divider */}
          <div className="relative my-6 animate-fade-in">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 text-gray-500 bg-white font-medium">or continue with email</span>
            </div>
          </div>

          {/* Main Authentication Form: Conditional fields based on login/signup variant */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {variant === 'signup' && (
              <div className="space-y-2 animate-slide-in">
                <Label htmlFor="name" className="text-gray-700 font-medium">
                  Full Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your name"
                  required
                  disabled={loading}
                  className="h-12 rounded-xl border-2 border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-100 transition-all duration-300"
                />
              </div>
            )}
            {variant === 'signup' && (
              <div className="space-y-2 animate-slide-in delay-100">
                <Label htmlFor="phone" className="text-gray-700 font-medium">
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Enter your 10-digit phone"
                  maxLength={10}
                  onChange={(e) => {
                    const value = e.currentTarget.value;
                    const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
                    e.currentTarget.value = digitsOnly;
                  }}
                  onBlur={(e) => {
                    if (e.currentTarget.value.trim()) {
                      validatePhone(e.currentTarget.value);
                    } else {
                      setPhoneError(null);
                    }
                  }}
                  required
                  disabled={loading}
                  className={`h-12 rounded-xl border-2 transition-all duration-300 ${phoneError ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-100' : 'border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-100'
                    }`}
                />
                {phoneError && <p className="text-red-500 text-sm">{phoneError}</p>}
              </div>
            )}
            <div className="space-y-2 animate-slide-in delay-200">
              <Label htmlFor="email" className="text-gray-700 font-medium">
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="your@email.com"
                onBlur={(e) => {
                  if (e.currentTarget.value.trim()) {
                    validateEmail(e.currentTarget.value);
                  } else {
                    setEmailError(null);
                  }
                }}
                required
                disabled={loading}
                className={`h-12 rounded-xl border-2 transition-all duration-300 ${emailError ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-100' : 'border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-100'
                  }`}
              />
              {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
            </div>
            <div className="space-y-2 animate-slide-in delay-300">
              <Label htmlFor="password" className="text-gray-700 font-medium">
                Password {variant === 'signup' && <span className="text-gray-500 text-xs font-normal">(Minimum 8 characters)</span>}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={variant === 'signup' ? 'At least 8 characters' : 'Enter your password'}
                  onBlur={(e) => {
                    if (e.currentTarget.value.trim()) {
                      validatePassword(e.currentTarget.value);
                    } else {
                      setPasswordError(null);
                    }
                  }}
                  required
                  disabled={loading}
                  className={`h-12 pr-12 rounded-xl border-2 transition-all duration-300 ${passwordError ? 'border-red-500 focus:border-red-500 focus:ring-4 focus:ring-red-100' : 'border-gray-200 focus:border-gray-400 focus:ring-4 focus:ring-gray-100'
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={loading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {passwordError && <p className="text-red-500 text-sm">{passwordError}</p>}
            </div>

            {/* Primary submit CTA */}
            <Button
              type="submit"
              className="w-full h-12 rounded-xl text-white font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 disabled:opacity-60 disabled:hover:scale-100 animate-slide-in delay-400"
              style={{ backgroundColor: '#7d853a' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
              onMouseLeave={(e) => !loading && (e.currentTarget.style.backgroundColor = '#7d853a')}
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  {variant === 'signup' ? 'Creating account…' : 'Signing in…'}
                </span>
              ) : variant === 'signup' ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </Button>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 animate-shake">
                <p className="text-sm text-red-600 text-center font-medium">{error}</p>
              </div>
            )}
          </form>

          {/* Footer links */}
          <div className="text-center text-sm text-gray-600 animate-fade-in delay-700">
            {variant === 'signup' ? (
              <>
                <span>Already have an account? </span>
                <button
                  type="button"
                  onClick={() => {
                    setVariant('login');
                    setError(null);
                    router.replace('/login');
                  }}
                  className="font-bold hover:underline transition-colors"
                  style={{ color: '#a6ba3f' }}
                  disabled={loading}
                >
                  Log in
                </button>
              </>
            ) : (
              <>
                <span>New to FoodHive? </span>
                <button
                  type="button"
                  onClick={() => {
                    setVariant('signup');
                    setError(null);
                    router.replace('/login?mode=signup');
                  }}
                  className="font-bold hover:underline transition-colors"
                  style={{ color: '#a6ba3f' }}
                  disabled={loading}
                >
                  Create an account
                </button>
              </>
            )}
          </div>

          <div className="text-center animate-fade-in delay-800">
            <Button
              variant="ghost"
              asChild
              disabled={loading}
              className="hover:bg-gray-50 text-gray-700 hover:text-gray-900 transition-all duration-300 rounded-xl"
            >
              <Link href="/" className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to home
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* CSS for Floating Animation */}
      <style jsx global>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(5deg);
          }
        }

        @keyframes float-slow {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-30px) rotate(-5deg);
          }
        }

        @keyframes float-slower {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-25px) rotate(3deg);
          }
        }

        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          25% {
            transform: translateX(-10px);
          }
          75% {
            transform: translateX(10px);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-slide-in {
          animation: slide-in 0.5s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.5s ease-out;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-float-slow {
          animation: float-slow 8s ease-in-out infinite;
        }

        .animate-float-slower {
          animation: float-slower 10s ease-in-out infinite;
        }

        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        .delay-100 {
          animation-delay: 0.1s;
        }

        .delay-200 {
          animation-delay: 0.2s;
        }

        .delay-300 {
          animation-delay: 0.3s;
        }

        .delay-400 {
          animation-delay: 0.4s;
        }

        .delay-500 {
          animation-delay: 0.5s;
        }

        .delay-600 {
          animation-delay: 0.6s;
        }

        .delay-700 {
          animation-delay: 0.7s;
        }

        .delay-800 {
          animation-delay: 0.8s;
        }

        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}
