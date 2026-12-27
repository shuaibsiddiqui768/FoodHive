'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, ArrowLeft, X, Gift } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import CouponInput, { CouponOption } from '@/components/CouponInput';

export default function CartPageClient() {
  const { cart, getTotalItems, getTotalPrice, updateQuantity, removeFromCart, clearCart, isLoading } = useCart();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [orderType, setOrderType] = useState('dine-in');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponOption | null>(null);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<CouponOption[]>([]);
  const [isCouponLoading, setIsCouponLoading] = useState(false);
  const [couponFetchError, setCouponFetchError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [tableError, setTableError] = useState('');
  const previousUserHadAccount = useRef(false);
  const APPLIED_COUPON_STORAGE_KEY = 'cartAppliedCoupon';
  const SELECTED_TABLE_STORAGE_KEY = 'selectedTableNumber';

  const syncUser = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const stored = window.localStorage.getItem('foodhubUser');
    if (!stored) {
      setUser(null);
      return;
    }
    try {
      const parsed = JSON.parse(stored);
      setUser(parsed);
    } catch {
      setUser(null);
    }
  }, []);

  const getStoredTableNumber = useCallback(() => {
    if (typeof window === 'undefined') {
      return null;
    }
    const stored = window.localStorage.getItem(SELECTED_TABLE_STORAGE_KEY);
    if (!stored) {
      return null;
    }
    const parsed = parseInt(stored, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      return null;
    }
    return parsed.toString();
  }, []);

  const clearStoredCoupon = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.removeItem(APPLIED_COUPON_STORAGE_KEY);
  }, [APPLIED_COUPON_STORAGE_KEY]);

  const applyCouponSelection = useCallback((coupon: CouponOption) => {
    setAppliedCoupon(coupon);
    clearStoredCoupon();
    setCouponCode('');
    setCouponError('');
  }, [clearStoredCoupon]);

  const clearAppliedCoupon = useCallback(() => {
    setAppliedCoupon(null);
    clearStoredCoupon();
    setCouponCode('');
    setCouponError('');
  }, [clearStoredCoupon]);

  const validatePhoneNumber = useCallback((phone: string) => {
    const phoneDigitsOnly = phone.replace(/\D/g, '');
    if (phoneDigitsOnly.length === 0) {
      setPhoneError('');
      return true;
    }
    if (phoneDigitsOnly.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      return false;
    }
    setPhoneError('');
    return true;
  }, []);

  const validateEmail = useCallback((email: string) => {
    if (email.trim() === '') {
      setEmailError('');
      return true;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setEmailError('Please enter a valid email address');
      return false;
    }
    setEmailError('');
    return true;
  }, []);

  const validateTableNumber = useCallback((table: string) => {
    if (table.trim() === '') {
      setTableError('');
      return true;
    }
    if (!/^\d+$/.test(table)) {
      setTableError('Table number must contain only digits');
      return false;
    }
    setTableError('');
    return true;
  }, []);

  const syncTableFromStorage = useCallback(() => {
    if (!isHydrated || orderType !== 'dine-in') {
      return;
    }
    const storedTable = getStoredTableNumber();
    const userTable = user?.tableNumber ? user.tableNumber.toString() : null;
    const nextTable = storedTable || userTable;
    if (nextTable) {
      setTableNumber((current) => (current === nextTable ? current : nextTable));
    } else {
      setTableNumber((current) => (current === '' ? current : ''));
    }
  }, [getStoredTableNumber, isHydrated, orderType, user?.tableNumber]);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    syncUser();
    syncTableFromStorage();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'foodhubUser') {
        syncUser();
      }
      if (!event.key || event.key === SELECTED_TABLE_STORAGE_KEY) {
        syncTableFromStorage();
      }
    };

    const handleAuthChange = () => {
      syncUser();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('foodhub-auth-change', handleAuthChange);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('foodhub-auth-change', handleAuthChange);
    };
  }, [isHydrated, syncTableFromStorage, syncUser]);

  const fetchAvailableCoupons = useCallback(async () => {
    if (!isHydrated) {
      return;
    }

    setIsCouponLoading(true);
    setCouponFetchError('');

    try {
      const response = await fetch('/api/coupons?activeOnly=true');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load coupons');
      }

      const couponsFromServer = Array.isArray(data.coupons) ? data.coupons : [];
      const mappedCoupons: CouponOption[] = couponsFromServer.map((coupon: any) => {
        const discountValue = typeof coupon.value === 'number' ? coupon.value : Number(coupon.value) || 0;
        return {
          id: coupon._id?.toString?.() ?? coupon.id ?? coupon.code,
          code: coupon.code,
          name: coupon.description || (coupon.discountType === 'percentage' ? `${discountValue}% Off` : `₹${discountValue} Off`),
          description: coupon.description || undefined,
          discount: discountValue,
          type: coupon.discountType,
          minOrder: coupon.minimumOrderAmount,
          expiryDate: typeof coupon.expiryDate === 'string' ? coupon.expiryDate : new Date(coupon.expiryDate).toISOString(),
          isActive: coupon.isActive,
          usageLimit: coupon.usageLimit,
          usedCount: coupon.usedCount,
        } as CouponOption;
      });

      setAvailableCoupons(mappedCoupons);
      setAppliedCoupon((current) => {
        if (!current) {
          clearStoredCoupon();
          return null;
        }
        const next = mappedCoupons.find((coupon) => coupon.code === current.code) || null;
        if (!next) {
          setCouponError('Previously applied coupon is no longer available.');
          clearStoredCoupon();
        }
        return next;
      });
    } catch (error: any) {
      console.error('Failed to load coupons:', error);
      setCouponFetchError(error.message || 'Failed to load coupons');
    } finally {
      setIsCouponLoading(false);
    }
  }, [isHydrated, clearStoredCoupon]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    fetchAvailableCoupons();
  }, [isHydrated, fetchAvailableCoupons]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (!user) {
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setAddress('');
      if (!getStoredTableNumber()) {
        setTableNumber('');
      }
      return;
    }

    setCustomerName(user.name ?? '');
    setCustomerPhone(user.phone ?? '');
    setCustomerEmail(user.email ?? '');

    if (user.address) {
      setAddress(user.address);
    }
  }, [isHydrated, user?.name, user?.phone, user?.email, user?.address, user, getStoredTableNumber, orderType]);

  useEffect(() => {
    syncTableFromStorage();
  }, [syncTableFromStorage]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    if (!user) {
      if (previousUserHadAccount.current) {
        clearCart();
      }
      previousUserHadAccount.current = false;
      return;
    }

    previousUserHadAccount.current = true;
  }, [isHydrated, user, clearCart]);

  const subtotal = getTotalPrice();
  const gst = subtotal * 0.05;
  const subtotalWithGST = subtotal + gst;

  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'percentage'
      ? (subtotalWithGST * appliedCoupon.discount) / 100
      : appliedCoupon.discount
    : 0;

  const total = Math.max(0, subtotalWithGST - discountAmount);

  const normalizeCode = useCallback((value: string) => value.trim().toUpperCase(), []);

  const findCouponByCode = useCallback(
    (code: string) => {
      const normalized = normalizeCode(code);
      return availableCoupons.find((coupon) => normalizeCode(coupon.code) === normalized) || null;
    },
    [availableCoupons, normalizeCode]
  );

  const isCouponValidForOrder = useCallback(
    (coupon: CouponOption | null) => {
      if (!coupon) {
        setCouponError('Invalid coupon code');
        return false;
      }

      if (coupon.minOrder && subtotalWithGST < coupon.minOrder) {
        setCouponError(`Minimum order amount ₹${coupon.minOrder} required`);
        return false;
      }

      const expiryDate = coupon.expiryDate ? new Date(coupon.expiryDate) : null;
      if (expiryDate && !Number.isNaN(expiryDate.getTime()) && expiryDate <= new Date()) {
        setCouponError('This coupon has expired');
        return false;
      }

      if (coupon.isActive === false) {
        setCouponError('This coupon is not active');
        return false;
      }

      if (coupon.usageLimit && coupon.usedCount && coupon.usedCount >= coupon.usageLimit) {
        setCouponError('This coupon usage limit has been reached');
        return false;
      }

      return true;
    },
    [subtotalWithGST]
  );

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    clearStoredCoupon();
  }, [isHydrated, clearStoredCoupon]);

  const handleApplyCoupon = useCallback(async () => {
    setCouponError('');
    const normalized = normalizeCode(couponCode);
    if (!normalized) {
      setCouponError('Please enter a coupon code');
      return;
    }

    let coupon = findCouponByCode(normalized);

    if (!coupon) {
      try {
        const response = await fetch(`/api/coupons?code=${encodeURIComponent(normalized)}&activeOnly=true`);
        const data = await response.json();
        if (response.ok && Array.isArray(data.coupons) && data.coupons.length > 0) {
          const mapped = data.coupons.map((serverCoupon: any) => {
            const serverDiscount = typeof serverCoupon.value === 'number' ? serverCoupon.value : Number(serverCoupon.value) || 0;
            return {
              id: serverCoupon._id?.toString?.() ?? serverCoupon.id ?? serverCoupon.code,
              code: serverCoupon.code,
              name: serverCoupon.description || (serverCoupon.discountType === 'percentage' ? `${serverDiscount}% Off` : `₹${serverDiscount} Off`),
              discount: serverDiscount,
              type: serverCoupon.discountType,
              description: serverCoupon.description,
              minOrder: serverCoupon.minimumOrderAmount,
              expiryDate: typeof serverCoupon.expiryDate === 'string' ? serverCoupon.expiryDate : new Date(serverCoupon.expiryDate).toISOString(),
              isActive: serverCoupon.isActive,
              usageLimit: serverCoupon.usageLimit,
              usedCount: serverCoupon.usedCount,
            } as CouponOption;
          });
          setAvailableCoupons((prev) => {
            const merged = [...prev];
            mapped.forEach((item: CouponOption) => {
              if (!merged.some((existing) => normalizeCode(existing.code) === normalizeCode(item.code))) {
                merged.push(item);
              }
            });
            return merged;
          });
          coupon = mapped[0];
        }
      } catch (error: any) {
        console.error('Failed to verify coupon:', error);
        setCouponError(error.message || 'Failed to verify coupon');
      }
    }

    if (!isCouponValidForOrder(coupon)) {
      return;
    }

    applyCouponSelection(coupon as CouponOption);
  }, [couponCode, normalizeCode, findCouponByCode, isCouponValidForOrder, applyCouponSelection]);

  const handleSelectCoupon = useCallback(
    (coupon: CouponOption) => {
      if (!isCouponValidForOrder(coupon)) {
        return;
      }
      applyCouponSelection(coupon);
      setShowCouponModal(false);
    },
    [isCouponValidForOrder, applyCouponSelection]
  );

  const handleRefreshCoupons = useCallback(() => {
    fetchAvailableCoupons();
  }, [fetchAvailableCoupons]);

  useEffect(() => {
    if (appliedCoupon && appliedCoupon.minOrder && subtotalWithGST < appliedCoupon.minOrder) {
      setAppliedCoupon(null);
      clearStoredCoupon();
      setCouponCode('');
      setCouponError(`Coupon removed: Minimum order amount ₹${appliedCoupon.minOrder} required`);
    } else if (couponError && appliedCoupon && subtotalWithGST >= (appliedCoupon.minOrder || 0)) {
      setCouponError('');
    }
  }, [appliedCoupon, couponError, subtotalWithGST, clearStoredCoupon]);

  if (!isHydrated) {
    return null;
  }

  const handleRemoveCoupon = () => {
    clearAppliedCoupon();
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
    setCustomerPhone(digitsOnly);
    validatePhoneNumber(digitsOnly);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomerEmail(value);
    validateEmail(value);
  };

  const handleTableNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const digitsOnly = value.replace(/\D/g, '');
    setTableNumber(digitsOnly);
    validateTableNumber(digitsOnly);
  };

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;
    
    setOrderError('');
    let hasErrors = false;

    if (!customerName.trim() || !customerPhone.trim()) {
      setOrderError('Please fill in all required fields');
      return;
    }

    const phoneDigitsOnly = customerPhone.replace(/\D/g, '');
    if (phoneDigitsOnly.length !== 10) {
      setPhoneError('Phone number must be exactly 10 digits');
      hasErrors = true;
    }

    if (customerEmail.trim() && !validateEmail(customerEmail)) {
      hasErrors = true;
    }

    if (orderType === 'dine-in') {
      if (!tableNumber.trim()) {
        setTableError('Please enter table number');
        hasErrors = true;
      } else if (!validateTableNumber(tableNumber)) {
        hasErrors = true;
      }
    }

    if (orderType === 'delivery' && !address.trim()) {
      setOrderError('Please enter delivery address');
      return;
    }

    if (hasErrors) {
      return;
    }

    try {
      setIsSubmitting(true);
      
      const userId = user?._id ?? user?.id;
      const completeOrderData = {
        userId,
        name: customerName,
        phone: customerPhone,
        email: customerEmail || undefined,
        orderType: orderType as 'dine-in' | 'takeaway' | 'delivery',
        tableNumber: orderType === 'dine-in' ? tableNumber : undefined,
        deliveryAddress: orderType === 'delivery' ? address : undefined,
        deliveryNotes: orderType === 'delivery' ? deliveryNotes : undefined,
        items: cart,
        subtotal,
        gst,
        discountAmount,
        total,
        couponCode: appliedCoupon?.code,
        couponId: appliedCoupon?.id,
        couponDiscountType: appliedCoupon?.type,
        couponDiscountValue: appliedCoupon?.discount,
      };
      
      localStorage.setItem('pendingOrder', JSON.stringify(completeOrderData));
      localStorage.setItem('userPhone', customerPhone);
      if (userId) {
        localStorage.setItem('userId', userId);
      } else {
        localStorage.removeItem('userId');
      }
      clearAppliedCoupon();
      router.push('/checkout');
    } catch (error: any) {
      console.error('Error preparing order:', error);
      setOrderError(error.message || 'Failed to prepare order. Please try again.');
      alert(`Error: ${error.message || 'Failed to prepare order. Please try again.'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8">
      <Link 
        href="/" 
        className="flex items-center text-gray-700 hover:text-gray-900 mb-6 font-semibold transition-colors"
        style={{ 
          color: '#7d853a'
        }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#6b7230'}
        onMouseLeave={(e) => e.currentTarget.style.color = '#7d853a'}
      >
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back to Menu
      </Link>

      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-6 md:mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
        <div>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl shadow-md border-2 border-gray-200 p-4 sm:p-6 animate-pulse">
                  <div className="flex gap-4">
                    <div className="h-20 w-20 sm:h-24 sm:w-24 bg-gray-200 rounded-xl flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-4 bg-gray-200 rounded w-1/4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : cart.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 flex flex-col items-center justify-center text-center">
              <ShoppingCart className="h-16 w-16 text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg mb-4">Your cart is empty</p>
              <Link href="/">
                <Button 
                  className="text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  Continue Shopping
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={`${item.id}-${item.selectedVariant?.label || 'no-variant'}`} className="bg-white rounded-2xl shadow-md border-2 border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all p-4 sm:p-6">
                  <div className="flex gap-4">
                    <img
                      src={item.image_url || '/placeholder.jpg'}
                      alt={item.name}
                      className="h-20 w-20 sm:h-24 sm:w-24 object-cover rounded-xl flex-shrink-0 border border-gray-200"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg text-gray-900 truncate">{item.name}</h3>
                      {item.selectedVariant && (
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">
                          <span className="font-medium">Size/Option:</span> {item.selectedVariant.label}
                        </p>
                      )}
                      <p 
                        className="font-bold text-lg mt-2"
                        style={{ color: '#7d853a' }}
                      >
                        ₹{(item.price || 0).toFixed(0)}
                      </p>
                      <div className="flex items-center gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity - 1, item.selectedVariant?.label)}
                          className="h-8 w-8 p-0 border-2 border-gray-200 hover:border-gray-400 rounded-lg transition-all"
                        >
                          -
                        </Button>
                        <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.id, item.quantity + 1, item.selectedVariant?.label)}
                          className="h-8 w-8 p-0 border-2 border-gray-200 hover:border-gray-400 rounded-lg transition-all"
                        >
                          +
                        </Button>
                        <span className="text-sm text-gray-600 ml-4">
                          Subtotal: ₹{((item.price || 0) * item.quantity).toFixed(0)}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromCart(item.id, item.selectedVariant?.label)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 h-10 w-10 p-0 flex-shrink-0 rounded-lg transition-all"
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div>
            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-4 sm:p-6 sticky top-20 md:top-24 z-10">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6 pb-6 border-b-2 border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Items ({getTotalItems()})</span>
                  <span className="font-semibold text-gray-900">₹{subtotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">GST (5%)</span>
                  <span className="font-semibold text-gray-900">₹{gst.toFixed(0)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-600 flex items-center gap-1">
                      <Gift className="h-4 w-4" />
                      {appliedCoupon.name}
                    </span>
                    <span className="font-semibold text-green-600">-₹{discountAmount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-base font-bold pt-2">
                  <span>Total:</span>
                  <span 
                    className="text-lg"
                    style={{ color: '#7d853a' }}
                  >
                    ₹{total.toFixed(0)}
                  </span>
                </div>
              </div>

              <CouponInput
                couponCode={couponCode}
                setCouponCode={(value) => {
                  setCouponCode(value);
                  setCouponError('');
                }}
                appliedCoupon={appliedCoupon}
                showCouponModal={showCouponModal}
                setShowCouponModal={setShowCouponModal}
                couponError={couponError}
                handleApplyCoupon={handleApplyCoupon}
                handleSelectCoupon={handleSelectCoupon}
                handleRemoveCoupon={handleRemoveCoupon}
                subtotalWithGST={subtotalWithGST}
                availableCoupons={availableCoupons}
                isCouponLoading={isCouponLoading}
                couponFetchError={couponFetchError}
                onRefreshCoupons={handleRefreshCoupons}
              />

              <form onSubmit={(e) => { e.preventDefault(); handlePlaceOrder(); }} className="space-y-4 mb-6">
                <div className="mb-4">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-3">Order Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['dine-in', 'takeaway', 'delivery'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setOrderType(type)}
                        className={`py-2 sm:py-3 px-2 sm:px-3 rounded-xl font-medium text-xs sm:text-sm transition-all whitespace-nowrap border-2 ${
                          orderType === type
                            ? 'text-white shadow-md'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                        }`}
                        style={orderType === type ? { backgroundColor: '#7d853a', borderColor: '#7d853a' } : {}}
                      >
                        {type === 'dine-in' ? '🍽️ Dine In' : type === 'takeaway' ? '📦 Takeaway' : '🚗 Delivery'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="Enter your 10-digit phone number"
                    value={customerPhone}
                    onChange={handlePhoneChange}
                    maxLength={10}
                    className={`w-full px-3 py-2 border-2 rounded-xl focus:outline-none transition-all ${phoneError ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-gray-400'}`}
                  />
                  {phoneError && <p className="text-red-500 text-sm mt-1">{phoneError}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={customerEmail}
                    onChange={handleEmailChange}
                    className={`w-full px-3 py-2 border-2 rounded-xl focus:outline-none transition-all ${emailError ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-gray-400'}`}
                  />
                  {emailError && <p className="text-red-500 text-sm mt-1">{emailError}</p>}
                </div>

                {orderType === 'dine-in' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Table Number</label>
                    <input
                      type="text"
                      placeholder="Enter table number (digits only)"
                      value={tableNumber}
                      onChange={handleTableNumberChange}
                      className={`w-full px-3 py-2 border-2 rounded-xl focus:outline-none transition-all ${tableError ? 'border-red-500 focus:border-red-500' : 'border-gray-200 focus:border-gray-400'}`}
                    />
                    {tableError && <p className="text-red-500 text-sm mt-1">{tableError}</p>}
                  </div>
                )}

                {orderType === 'delivery' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Address</label>
                      <textarea
                        placeholder="Enter your delivery address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Notes (Optional)</label>
                      <textarea
                        placeholder="Any special instructions for delivery"
                        value={deliveryNotes}
                        onChange={(e) => setDeliveryNotes(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 transition-all"
                      />
                    </div>
                  </>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#6b7230')}
                  onMouseLeave={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#7d853a')}
                >
                  {isSubmitting ? 'Processing...' : 'Place Order'}
                </Button>
                
                {orderError && (
                  <div className="mt-2 text-red-500 text-sm">
                    {orderError}
                  </div>
                )}
              </form>

              <Button
                variant="outline"
                onClick={clearCart}
                className="w-full border-2 border-gray-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
              >
                Clear Cart
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
