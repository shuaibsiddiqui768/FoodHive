'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';

type LoginResult = {
  success: boolean;
  message?: string;
  data?: {
    admin?: unknown;
    token?: string;
    expiresAt?: number;
  };
};

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      if (typeof window === 'undefined') {
        return;
      }

      const token = window.localStorage.getItem('adminToken');
      if (!token) {
        if (active) {
          setIsCheckingSession(false);
        }
        return;
      }

      try {
        const response = await fetch('/api/admin/auth', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ mode: 'verify', token }),
        });

        if (!active) {
          return;
        }

        if (response.ok) {
          const result: LoginResult = await response.json();
          if (result?.success) {
            router.replace('/admin');
            return;
          }
        }
      } catch {
      }

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('adminToken');
        window.localStorage.removeItem('adminTokenExpiresAt');
        window.localStorage.removeItem('adminData');
      }

      if (active) {
        setIsCheckingSession(false);
      }
    };

    verifySession();

    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mode: 'login',
          email,
          password,
        }),
      });

      const result: LoginResult = await response.json();

      if (!response.ok || !result?.success || !result?.data?.token || !result?.data?.admin) {
        throw new Error(result?.message || 'Login failed');
      }

      if (typeof window !== 'undefined') {
        window.localStorage.setItem('adminToken', result.data.token);
        if (result.data.expiresAt) {
          window.localStorage.setItem('adminTokenExpiresAt', result.data.expiresAt.toString());
        } else {
          window.localStorage.removeItem('adminTokenExpiresAt');
        }
        window.localStorage.setItem('adminData', JSON.stringify(result.data.admin));
        window.dispatchEvent(new Event('admin-login-change'));
      }

      const redirectTo = searchParams?.get('redirect') || '/admin';
      router.replace(redirectTo);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-5 w-5 animate-spin" style={{ color: '#7d853a' }} />
          <span>Checking session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16 overflow-hidden bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Animated Floating Icons */}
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
      </div>

      {/* Login Card */}
      <div className="relative w-full max-w-md bg-white shadow-2xl rounded-3xl border-2 border-gray-200 p-8 sm:p-10 space-y-8 z-10">
        {/* Logo/Header */}
        <div className="space-y-3 text-center">
          <div className="mx-auto mb-4 flex items-center justify-center">
            <Image
              src="https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771271386/emini_Generated_Image_sifu9hsifu9hsifu_1_snaazd.png"
              alt="FoodHive Logo"
              width={80}
              height={80}
              className="h-20 w-auto drop-shadow-md"
              priority
            />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">FoodHive Admin</h1>
          <p className="text-gray-600 font-medium">Restaurant & Cafe Management</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-700 font-semibold">Email Address</Label>
            <Input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@foodhive.com"
              required
              disabled={isSubmitting}
              autoComplete="email"
              className="h-12 border-2 border-gray-200 rounded-xl focus:border-gray-400 transition-all"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-gray-700 font-semibold">Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
                disabled={isSubmitting}
                autoComplete="current-password"
                className="h-12 pr-12 border-2 border-gray-200 rounded-xl focus:border-gray-400 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-700 transition-colors"
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 text-base"
            style={{ backgroundColor: '#7d853a' }}
            onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#6b7230')}
            onMouseLeave={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#7d853a')}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Signing in…</span>
              </div>
            ) : (
              'Sign In to Dashboard'
            )}
          </Button>

          {error ? (
            <div className="p-3 bg-[#f4f5e7] border-2 border-red-200 rounded-xl">
              <p className="text-sm text-red-600 text-center font-medium">{error}</p>
            </div>
          ) : null}
        </form>
      </div>

      {/* CSS for Floating Animation */}
      <style jsx>{`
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

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-float-slow {
          animation: float-slow 8s ease-in-out infinite;
        }

        .animate-float-slower {
          animation: float-slower 10s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
