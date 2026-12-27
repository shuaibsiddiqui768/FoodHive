'use client';

import { Gift, Tag, X, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export interface CouponOption {
  id: string;
  code: string;
  name?: string;
  description?: string;
  discount: number;
  type: 'percentage' | 'fixed';
  minOrder?: number;
  expiryDate?: string;
  isActive?: boolean;
  usageLimit?: number;
  usedCount?: number;
}

interface CouponInputProps {
  couponCode: string;
  setCouponCode: (value: string) => void;
  appliedCoupon: CouponOption | null;
  showCouponModal: boolean;
  setShowCouponModal: (value: boolean) => void;
  couponError: string;
  handleApplyCoupon: () => void;
  handleSelectCoupon: (coupon: CouponOption) => void;
  handleRemoveCoupon: () => void;
  subtotalWithGST: number;
  availableCoupons: CouponOption[];
  isCouponLoading: boolean;
  couponFetchError: string;
  onRefreshCoupons: () => void;
}

export default function CouponInput({
  couponCode,
  setCouponCode,
  appliedCoupon,
  showCouponModal,
  setShowCouponModal,
  couponError,
  handleApplyCoupon,
  handleSelectCoupon,
  handleRemoveCoupon,
  subtotalWithGST,
  availableCoupons,
  isCouponLoading,
  couponFetchError,
  onRefreshCoupons,
}: CouponInputProps) {
  return (
    <div className="mb-6 pb-6 border-b-2 border-gray-200 space-y-3">
      <label className="block text-xs sm:text-sm font-semibold text-gray-900">Have a Coupon?</label>
      {!appliedCoupon ? (
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value.toUpperCase());
              }}
              onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
              className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 transition-all text-sm uppercase placeholder:normal-case"
            />
          </div>
          <Button
            onClick={handleApplyCoupon}
            size="sm"
            className="text-white font-semibold shadow-md hover:shadow-lg transition-all rounded-xl"
            style={{ backgroundColor: '#7d853a' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
          >
            Apply
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between bg-green-50 p-3 rounded-xl border-2 border-green-200">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <Tag className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="font-bold text-sm text-gray-900">{appliedCoupon.code}</p>
              <p className="text-xs text-green-700 font-medium">{appliedCoupon.description || appliedCoupon.name || 'Coupon applied successfully!'}</p>
            </div>
          </div>

          <button
            onClick={handleRemoveCoupon}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            aria-label="Remove coupon"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {couponError && (
        <div className="p-2 bg-red-50 border-2 border-red-200 rounded-lg">
          <p className="text-xs text-red-600 font-medium">{couponError}</p>
        </div>
      )}
      <Dialog open={showCouponModal} onOpenChange={setShowCouponModal}>
        <DialogTrigger asChild>
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full text-xs sm:text-sm border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-xl font-semibold transition-all"
          >
            <Gift className="h-4 w-4 mr-2" />
            View Available Coupons
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">Available Coupons</DialogTitle>
            <DialogDescription className="text-gray-600">Select a coupon to apply discount to your order</DialogDescription>
          </DialogHeader>
          <div className="flex justify-between items-center mb-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onRefreshCoupons}
              disabled={isCouponLoading}
              className="flex items-center gap-2 hover:bg-gray-100 rounded-lg"
            >
              <RefreshCw className={`h-4 w-4 ${isCouponLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            {couponFetchError && (
              <p className="text-xs text-red-500 font-medium">{couponFetchError}</p>
            )}
          </div>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {availableCoupons.length === 0 ? (
              <div className="text-sm text-gray-500 text-center py-8 bg-gray-50 rounded-xl border-2 border-gray-200">
                {isCouponLoading ? (
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="h-6 w-6 animate-spin text-gray-400" />
                    <span>Loading coupons...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <Gift className="h-8 w-8 text-gray-300" />
                    <span>No coupons available at the moment</span>
                  </div>
                )}
              </div>
            ) : (
              availableCoupons.map((coupon) => {
                const minOrderValue = typeof coupon.minOrder === 'number' ? coupon.minOrder : Number(coupon.minOrder) || 0;
                const isEligible = minOrderValue <= 0 || subtotalWithGST >= minOrderValue;
                const remainingAmount = Math.max(0, minOrderValue - subtotalWithGST);
                const expiresAt = coupon.expiryDate ? new Date(coupon.expiryDate) : null;
                return (
                  <button
                    key={coupon.id}
                    onClick={() => isEligible && handleSelectCoupon(coupon)}
                    disabled={!isEligible || appliedCoupon?.code === coupon.code}
                    aria-disabled={!isEligible}
                    className={`w-full p-4 border-2 rounded-xl text-left transition-all ${
                      appliedCoupon?.code === coupon.code
                        ? 'border-green-500 bg-green-50 shadow-sm'
                        : isEligible
                        ? 'border-gray-200 hover:shadow-md'
                        : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                    }`}
                    style={
                      isEligible && appliedCoupon?.code !== coupon.code
                        ? {
                            borderColor: '#e5e7eb',
                          }
                        : {}
                    }
                    onMouseEnter={(e) => {
                      if (isEligible && appliedCoupon?.code !== coupon.code) {
                        e.currentTarget.style.borderColor = '#7d853a';
                        e.currentTarget.style.backgroundColor = '#f4f5e7';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (isEligible && appliedCoupon?.code !== coupon.code) {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.backgroundColor = 'white';
                      }
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="px-2 py-0.5 bg-gray-100 rounded-md">
                            <p className="font-bold text-xs text-gray-900">{coupon.code}</p>
                          </div>
                          {appliedCoupon?.code === coupon.code && (
                            <span className="px-2 py-0.5 bg-green-100 rounded-md">
                              <p className="text-xs text-green-700 font-semibold">Applied</p>
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 font-medium mt-2">{coupon.description || 'Special discount coupon'}</p>
                        {minOrderValue > 0 && (
                          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                            <span className="font-medium">Min order:</span> ₹{minOrderValue}
                          </p>
                        )}
                        {!isEligible && minOrderValue > 0 && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-xs text-red-600 font-semibold">
                              Add ₹{Math.max(0, Math.ceil(remainingAmount))} more to unlock this coupon
                            </p>
                          </div>
                        )}
                        {expiresAt && !Number.isNaN(expiresAt.getTime()) && (
                          <p className="text-xs text-gray-500 mt-2">
                            <span className="font-medium">Expires:</span> {expiresAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div 
                          className="px-3 py-2 rounded-lg font-bold text-base"
                          style={{ 
                            backgroundColor: appliedCoupon?.code === coupon.code ? '#dcfce7' : '#f4f5e7',
                            color: appliedCoupon?.code === coupon.code ? '#16a34a' : '#7d853a'
                          }}
                        >
                          {coupon.type === 'percentage' ? `${coupon.discount}%` : `₹${coupon.discount}`}
                        </div>
                        <p className="text-xs text-gray-500 mt-1 font-medium">
                          {coupon.type === 'percentage' ? 'OFF' : 'Flat'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
