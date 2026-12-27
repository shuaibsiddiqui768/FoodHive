'use client';

import { useState } from 'react';
import { CouponForm } from '../components/CouponForm';
import { CouponTable } from '../components/CouponTable';

export default function CouponPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleCouponAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="relative">
          <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6 sm:p-8">
            <div className="mb-4">
              <div>
                <h1 
                  className="text-2xl sm:text-4xl font-bold tracking-tight mb-2"
                  style={{ color: '#7d853a' }}
                >
                  Coupon Management
                </h1>
                <p className="text-gray-600 text-sm sm:text-base font-medium">
                  Create and manage discount coupons for your customers
                </p>
              </div>
            </div>

            {/* Info Pills */}
            <div className="flex flex-wrap gap-2 mt-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                <svg 
                  className="w-3 h-3" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  style={{ color: '#7d853a' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                <span className="text-xs font-semibold text-gray-700">Discount Codes</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                <svg 
                  className="w-3 h-3" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  style={{ color: '#7d853a' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-xs font-semibold text-gray-700">Active Promotions</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                <svg 
                  className="w-3 h-3" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  style={{ color: '#7d853a' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-xs font-semibold text-gray-700">Time-Limited Offers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Form Section */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-5 sm:p-6">
              <div className="mb-4 pb-4 border-b-2 border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg 
                    className="w-5 h-5" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    style={{ color: '#7d853a' }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <h2 className="text-lg font-bold text-gray-900">
                    Create Coupon
                  </h2>
                </div>
                <p className="text-xs text-gray-500 font-medium ml-7">Add new coupon codes and rules</p>
              </div>
              <CouponForm onCouponAdded={handleCouponAdded} />
            </div>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-5 sm:p-6">
              <div className="mb-4 pb-4 border-b-2 border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg 
                    className="w-5 h-5" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    style={{ color: '#7d853a' }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <h2 className="text-lg font-bold text-gray-900">
                    Coupons List
                  </h2>
                </div>
                <span className="text-[10px] sm:text-xs text-gray-500 font-medium bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
                  Manage coupons
                </span>
              </div>
              <div className="transform transition-all duration-200">
                <CouponTable refreshTrigger={refreshTrigger} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
