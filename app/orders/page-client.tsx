'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import TrackOrder from '@/components/TrackOrder';

const ADMIN_PHONE = process.env.NEXT_PUBLIC_ADMIN_PHONE_NUMBER || '8948220603';

export default function OrdersPageClient() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [provider, setProvider] = useState('local');
  const [isAuthorized, setIsAuthorized] = useState(false);

  const syncAuth = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const storedUser = window.localStorage.getItem('foodhubUser');
    if (!storedUser) {
      setUserId('');
      setCustomerPhone('');
      setIsAuthorized(false);
      router.replace('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      const idFromUser = parsedUser?._id ?? parsedUser?.id ?? '';
      const phoneFromUser = parsedUser?.phone ?? '';
      const userProvider = parsedUser?.provider ?? 'local';

      if (!idFromUser) {
        setUserId('');
        setCustomerPhone('');
        setProvider('local');
        setIsAuthorized(false);
        router.replace('/login');
        return;
      }

      setUserId(idFromUser);
      setCustomerPhone(phoneFromUser ?? '');
      setProvider(userProvider);
      setIsAuthorized(true);
    } catch {
      setUserId('');
      setCustomerPhone('');
      setProvider('local');
      setIsAuthorized(false);
      router.replace('/login');
    }
  }, [router]);

  useEffect(() => {
    syncAuth();

    if (typeof window === 'undefined') {
      return;
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'foodhubUser') {
        syncAuth();
      }
    };

    const handleAuthChange = () => {
      syncAuth();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('foodhub-auth-change', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('foodhub-auth-change', handleAuthChange);
    };
  }, [syncAuth]);

  if (!isAuthorized) {
    return null;
  }

  if (!userId) {
    router.replace('/login');
    return null;
  }

  if (!customerPhone && provider !== 'google') {
    return (
      <div className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 space-y-6 text-center">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center" style={{ backgroundColor: '#f4f5e7' }}>
              <svg className="w-8 h-8" style={{ color: '#7d853a' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Track Your Orders</h1>
              <p className="text-sm text-gray-600 leading-relaxed">
                We couldn&apos;t find contact details associated with your account. Please update your profile information and try again.
              </p>
            </div>
            <Button
              onClick={() => router.push('/')}
              className="w-full text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: '#7d853a' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
            >
              Back to Home
            </Button>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Order Queries?</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Need help with your order? Contact our support team directly:
            </p>
            <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-200">
              <p className="text-sm text-gray-600 mb-2">Support Phone Number</p>
              <a
                href={`tel:+91${ADMIN_PHONE}`}
                className="text-2xl font-bold text-gray-900 hover:text-[#7d853a] transition-colors"
                style={{ color: '#7d853a' }}
              >
                +91 {ADMIN_PHONE.replace(/(\d{4})(\d{4})(\d{2})/, '$1 $2 $3')}
              </a>
            </div>
            <p className="text-xs text-gray-500 text-center">
              Available during business hours
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TrackOrder
      userId={userId}
      initialPhone={customerPhone}
      onBack={() => router.push('/')}
    />
  );
}
