'use client';

import React, { useCallback, useEffect, useState, useRef } from 'react';
import { RefreshCw, X, Clock, CheckCircle, XCircle, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

const ADMIN_PHONE = process.env.NEXT_PUBLIC_ADMIN_PHONE_NUMBER || '8948220603';

interface OrderItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  variantLabel?: string;
  variantPrice?: number;
}

interface PaymentInfo {
  method: string;
  status: string;
  amount: number;
  transactionId?: string;
}

interface Order {
  _id: string;
  orderNumber?: string;
  status: 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  items: OrderItem[];
  createdAt: string;
  total: number;
  subtotal: number;
  gst: number;
  discountAmount: number;
  estimatedTime?: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  tableNumber?: string;
  deliveryAddress?: string;
  deliveryNotes?: string;
  payment?: PaymentInfo;
}

interface TrackOrderProps {
  userId: string;
  initialPhone?: string;
  onBack: () => void;
}

const VALID_STATUSES: Array<Order['status']> = ['confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

const normalizeOrderStatus = (status?: string): Order['status'] => {
  const normalizedInput = (status ?? '').toLowerCase().trim();
  const matchedStatus = VALID_STATUSES.find(validStatus => validStatus === normalizedInput);
  if (matchedStatus) {
    return matchedStatus;
  }

  if (normalizedInput.includes('complete')) {
    return 'completed';
  }

  if (normalizedInput.includes('cancel')) {
    return 'cancelled';
  }

  return 'confirmed';
};

export default function TrackOrder({ userId, initialPhone, onBack }: TrackOrderProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'completed' | 'cancelled'>('active');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [customerPhone, setCustomerPhone] = useState(initialPhone ?? '');
  const [userSelectedFilter, setUserSelectedFilter] = useState(false);
  const [countdownTime, setCountdownTime] = useState<{ [orderId: string]: number }>({});
  const previousOrderStatusesRef = useRef<Record<string, Order['status']>>({});

  useEffect(() => {
    if (initialPhone) {
      setCustomerPhone(initialPhone);
    }
  }, [initialPhone]);

  const getStatusDisplayText = (status: Order['status']): string => {
    const statusTexts: Record<Order['status'], string> = {
      confirmed: 'Order Confirmed',
      preparing: 'Preparing Your Order',
      ready: 'Order Ready for Pickup',
      completed: 'Order Completed',
      cancelled: 'Order Cancelled',
    };
    return statusTexts[status];
  };

  const getStatusEmoji = (status: Order['status']): string => {
    const emojis: Record<Order['status'], string> = {
      confirmed: '✅',
      preparing: '👨‍🍳',
      ready: '📦',
      completed: '🎉',
      cancelled: '❌',
    };
    return emojis[status];
  };

  const fetchOrders = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await fetch(`/api/orders?userId=${encodeURIComponent(userId)}&ts=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-store',
          Pragma: 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const result = await response.json();

      if (result.success && result.data) {
        const ordersData = result.data as Order[];
        const normalizedOrders = ordersData.map((order): Order => {
          const normalizedStatus = normalizeOrderStatus(order.status);
          const isCompletionDetected =
            normalizedStatus === 'completed' || order.payment?.status === 'Success';

          if (isCompletionDetected) {
            return {
              ...order,
              status: 'completed',
            };
          }

          return {
            ...order,
            status: normalizedStatus,
          };
        });

        normalizedOrders.forEach((order) => {
          const previousStatus = previousOrderStatusesRef.current[order._id];
          if (previousStatus && previousStatus !== order.status) {
            const statusText = getStatusDisplayText(order.status);
            const emoji = getStatusEmoji(order.status);
            toast.success(
              <div>
                <p className="font-bold">{emoji} {statusText}</p>
                <p className="text-sm">Order #{order._id.slice(-6).toUpperCase()} status updated</p>
              </div>,
              {
                autoClose: 5000,
              }
            );
          }
          previousOrderStatusesRef.current[order._id] = order.status;
        });

        setOrders(normalizedOrders);
        const firstOrderPhone = normalizedOrders[0]?.customerPhone;
        if (firstOrderPhone) {
          setCustomerPhone(firstOrderPhone);
        }
      } else {
        throw new Error(result.message || 'Failed to fetch orders');
      }
    } catch (err: unknown) {
      console.error('Error fetching orders:', err);
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    let isActive = true;

    const loadUser = async () => {
      try {
        const response = await fetch(`/api/users?id=${encodeURIComponent(userId)}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-store',
          },
        });
        if (!response.ok) {
          return;
        }
        const result = await response.json();
        if (!result.success) {
          return;
        }
        const userData = Array.isArray(result.data) ? result.data[0] : result.data;
        const phoneFromUser = userData?.phone;
        if (phoneFromUser && isActive) {
          setCustomerPhone(phoneFromUser);
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    loadUser();

    return () => {
      isActive = false;
    };
  }, [userId]);

  const toggleOrderExpansion = useCallback((orderId: string) => {
    setExpandedOrders((previous) => ({
      ...previous,
      [orderId]: !previous[orderId],
    }));
  }, []);

  const hasReadyOrders = orders.some(order => order.status === 'ready');

  useEffect(() => {
    if (!userId) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    const scheduleRefresh = () => {
      if (!isMounted) {
        return;
      }
      setIsRefreshing(true);
      fetchOrders().finally(() => {
        if (isMounted) {
          setIsRefreshing(false);
        }
      });
    };

    scheduleRefresh();
    const refreshInterval = hasReadyOrders ? 2000 : 10000;
    const interval = setInterval(scheduleRefresh, refreshInterval);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [fetchOrders, userId, hasReadyOrders]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'adminOrderStatusBroadcast' || event.key === 'adminEstimatedTimeBroadcast') {
        fetchOrders();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, [userId, fetchOrders]);

  const mapStatusToFilter = (status: string): 'active' | 'completed' | 'cancelled' => {
    const normalizedStatus = normalizeOrderStatus(status);
    if (normalizedStatus === 'completed') return 'completed';
    if (normalizedStatus === 'cancelled') return 'cancelled';
    return 'active';
  };

  const filteredOrders = orders.filter((order) => {
    if (activeFilter === 'all') {
      return true;
    }
    return mapStatusToFilter(order.status) === activeFilter;
  });

  const primaryOrder = orders[0];
  const activeCount = orders.filter((order) => mapStatusToFilter(order.status) === 'active').length;
  const completedCount = orders.filter((order) => mapStatusToFilter(order.status) === 'completed').length;
  const cancelledCount = orders.filter((order) => mapStatusToFilter(order.status) === 'cancelled').length;
  const statusSteps: Array<Exclude<Order['status'], 'cancelled'>> = ['confirmed', 'preparing', 'ready', 'completed'];
  const statusLabels: Record<Order['status'], string> = {
    confirmed: 'Confirmed',
    preparing: 'Preparing',
    ready: 'Ready',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  const statusDescriptions: Record<Order['status'], string> = {
    confirmed: 'Your order has been confirmed and will be prepared soon.',
    preparing: 'The kitchen is preparing your delicious meal.',
    ready: 'Your order is ready for pickup or dispatch.',
    completed: 'Order completed. Enjoy your meal!',
    cancelled: 'This order was cancelled.',
  };

  const getStatusIndex = (status: Order['status']) => {
    if (status === 'cancelled') return -1;
    return statusSteps.indexOf(status);
  };

  const getProgressValue = (status: Order['status']) => {
    const index = getStatusIndex(status);
    if (index < 0) return 0;
    const maxIndex = statusSteps.length - 1;
    if (maxIndex <= 0) return 0;
    return (index / maxIndex) * 100;
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchOrders();
    setIsRefreshing(false);
  };

  const handleDownloadBill = (order: Order) => {
    try {
      const element = document.createElement('div');
      const restaurantName = "FoodHive";
      const restaurantAddress = "Sahabganj, Rampath Ayodhya\nnear (Punjab & Sind Bank, SSV School)";
      const restaurantPhone1 = "6307799661";
      const restaurantPhone2 = "8948220603";
      const restaurantEmail = "poppys.ayodhya@gmail.com";
      
      element.innerHTML = `
        <html>
          <head>
            <title>Order Bill - ${order._id?.slice(-6).toUpperCase()}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .restaurant-header { text-align: center; margin-bottom: 30px; padding-bottom: 15px; border-bottom: 3px solid #7d853a; }
              .restaurant-header h1 { margin: 0; font-size: 24px; font-weight: bold; color: #7d853a; }
              .restaurant-details { text-align: center; margin: 10px 0 0 0; font-size: 12px; color: #555; }
              .restaurant-details p { margin: 3px 0; }
              .bill-header { text-align: center; margin-bottom: 20px; }
              .bill-header h2 { margin: 10px 0 5px 0; font-size: 18px; font-weight: bold; }
              .bill-header p { margin: 0; font-size: 13px; }
              .section { margin-bottom: 20px; }
              .section h3 { margin: 10px 0; font-size: 14px; border-bottom: 1px solid #ccc; padding-bottom: 5px; font-weight: bold; }
              .details-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }
              .label { font-weight: bold; }
              .total-row { display: flex; justify-content: space-between; padding: 8px 0; font-weight: bold; border-top: 2px solid #000; margin-top: 10px; font-size: 14px; }
              .footer { text-align: center; margin-top: 30px; padding-top: 15px; border-top: 1px solid #ccc; font-size: 11px; color: #666; }
            </style>
          </head>
          <body>
            <div class="restaurant-header">
              <h1>${restaurantName}</h1>
              <div class="restaurant-details">
                <p style="white-space: pre-line;">${restaurantAddress}</p>
                <p>📞 +91 ${restaurantPhone1} | 📞 +91 ${restaurantPhone2}</p>
                <p>📧 ${restaurantEmail}</p>
              </div>
            </div>
            <div class="bill-header">
              <h2>Order Bill</h2>
              <p>Order #${order._id?.slice(-6).toUpperCase()}</p>
            </div>
            <div class="section">
              <h3>Customer Details</h3>
              <div class="details-row"><span class="label">Name:</span><span>${order.customerName}</span></div>
              <div class="details-row"><span class="label">Phone:</span><span>${order.customerPhone}</span></div>
              ${order.customerEmail ? `<div class="details-row"><span class="label">Email:</span><span>${order.customerEmail}</span></div>` : ''}
              <div class="details-row"><span class="label">Date:</span><span>${new Date(order.createdAt).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</span></div>
              <div class="details-row"><span class="label">Type:</span><span>${order.orderType.charAt(0).toUpperCase() + order.orderType.slice(1)}</span></div>
              <div class="details-row"><span class="label">Payment:</span><span>${order.payment?.method || 'N/A'} (${order.payment?.status || 'N/A'})</span></div>
              ${order.orderType === 'dine-in' ? `<div class="details-row"><span class="label">Table:</span><span>${order.tableNumber}</span></div>` : ''}
              ${order.orderType === 'delivery' ? `<div class="details-row"><span class="label">Address:</span><span>${order.deliveryAddress}</span></div>` : ''}
            </div>
            <div class="section">
              <h3>Items</h3>
              ${order.items.map(item => {
                const itemPrice = item.variantPrice ?? item.price;
                return `<div class="details-row"><span>${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} (₹${itemPrice} x ${item.quantity})</span><span>₹${(itemPrice * item.quantity).toFixed(0)}</span></div>`;
              }).join('')}
            </div>
            <div class="section">
              <h3>Bill Summary</h3>
              <div class="details-row"><span>Subtotal</span><span>₹${order.subtotal.toFixed(0)}</span></div>
              <div class="details-row"><span>GST (5%)</span><span>₹${order.gst.toFixed(0)}</span></div>
              ${order.discountAmount > 0 ? `<div class="details-row" style="color: green;"><span>Discount</span><span style="color: green;">-₹${order.discountAmount.toFixed(0)}</span></div>` : ''}
              <div class="total-row"><span>Total</span><span>₹${order.total.toFixed(0)}</span></div>
            </div>
            <div class="footer">
              <p><strong>Thank you for dining at ${restaurantName}!</strong></p>
              <p>We appreciate your order. Please visit us again!</p>
              <p style="margin-top: 10px; font-size: 10px;">Generated on ${new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}</p>
            </div>
          </body>
        </html>
      `;

      const printWindow = window.open('', '', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write(element.innerHTML);
        printWindow.document.close();
        printWindow.print();
      }
    } catch (error) {
      console.error('Error printing bill:', error);
    }
  };

  useEffect(() => {
    if (
      !isLoading &&
      orders.length > 0 &&
      orders.every((order) => order.status === 'completed') &&
      activeFilter !== 'completed' &&
      !userSelectedFilter
    ) {
      setActiveFilter('completed');
    }
  }, [activeFilter, orders, isLoading, userSelectedFilter]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdownTime((prev) => {
        const newCountdown: { [orderId: string]: number } = {};
        orders.forEach((order) => {
          if (order.estimatedTime && order.status !== 'completed' && order.status !== 'cancelled') {
            const createdTime = new Date(order.createdAt).getTime();
            const estimatedMs = order.estimatedTime * 60 * 1000;
            const endTime = createdTime + estimatedMs;
            const remainingMs = endTime - Date.now();
            newCountdown[order._id] = Math.max(0, Math.floor(remainingMs / 1000));
          }
        });
        return newCountdown;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [orders]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'cancelled':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Clock className="h-5 w-5" style={{ color: '#7d853a' }} />;
    }
  };

  const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' => {
    if (status === 'cancelled') return 'destructive';
    if (status === 'completed') return 'secondary';
    return 'default';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-3 sm:mb-4">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">My Orders</h1>
            <div className="flex items-center space-x-2 self-end sm:self-auto">
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                className="flex items-center space-x-1 sm:space-x-2 border-2 border-gray-200 hover:border-gray-300 rounded-xl"
                disabled={isRefreshing}
              >
                <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Button
                onClick={onBack}
                variant="outline"
                size="sm"
                className="flex items-center space-x-1 sm:space-x-2 border-2 border-gray-200 hover:border-gray-300 rounded-xl"
              >
                <X className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Back</span>
              </Button>
            </div>
          </div>

          <div className="border-t-2 border-gray-200 pt-3 sm:pt-4 space-y-3 sm:space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-1 font-medium">Phone Number</p>
              <p className="text-base sm:text-lg font-semibold text-gray-900 break-all">{customerPhone}</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-2">
                Here are all your orders. Click on any order to view more details.
              </p>
            </div>

            {primaryOrder && (
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Customer Details</p>
                  <p className="text-base sm:text-lg font-bold text-gray-900 mt-2 truncate">{primaryOrder.customerName}</p>
                  <p className="text-xs sm:text-sm text-gray-600 truncate">{primaryOrder.customerPhone}</p>
                  {primaryOrder.customerEmail && (
                    <p className="text-xs text-gray-600 truncate">{primaryOrder.customerEmail}</p>
                  )}
                </div>

                <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Order Preferences</p>
                  <p className="text-sm text-gray-900 mt-2 capitalize font-semibold">{primaryOrder.orderType}</p>
                  {primaryOrder.orderType === 'dine-in' && primaryOrder.tableNumber && (
                    <p className="text-xs sm:text-sm text-gray-600">Table {primaryOrder.tableNumber}</p>
                  )}
                  {primaryOrder.orderType === 'delivery' && primaryOrder.deliveryAddress && (
                    <p className="text-xs text-gray-600 line-clamp-2">{primaryOrder.deliveryAddress}</p>
                  )}
                  {primaryOrder.deliveryNotes && (
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">{primaryOrder.deliveryNotes}</p>
                  )}
                </div>

                <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-3 sm:p-4 sm:col-span-2 md:col-span-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Order Summary</p>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-gray-900 font-semibold">{orders.length} total orders</p>
                    <p className="text-xs text-gray-600 leading-relaxed">{activeCount} active • {completedCount} completed • {cancelledCount} cancelled</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-2 sm:gap-3 md:gap-4 mb-4 sm:mb-6 overflow-x-auto pb-2">
          <Button
            onClick={() => {
              setActiveFilter('all');
              setUserSelectedFilter(true);
            }}
            variant={activeFilter === 'all' ? 'default' : 'outline'}
            size="sm"
            className={`whitespace-nowrap text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl font-semibold transition-all ${
              activeFilter === 'all'
                ? 'text-white shadow-md'
                : 'border-2 border-gray-200 hover:border-gray-300'
            }`}
            style={activeFilter === 'all' ? { backgroundColor: '#7d853a' } : {}}
          >
            All ({orders.length})
          </Button>
          <Button
            onClick={() => {
              setActiveFilter('active');
              setUserSelectedFilter(true);
            }}
            variant={activeFilter === 'active' ? 'default' : 'outline'}
            size="sm"
            className={`whitespace-nowrap text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl font-semibold transition-all ${
              activeFilter === 'active'
                ? 'text-white shadow-md'
                : 'border-2 border-gray-200 hover:border-gray-300'
            }`}
            style={activeFilter === 'active' ? { backgroundColor: '#7d853a' } : {}}
          >
            Active ({activeCount})
          </Button>
          <Button
            onClick={() => {
              setActiveFilter('completed');
              setUserSelectedFilter(true);
            }}
            variant={activeFilter === 'completed' ? 'default' : 'outline'}
            size="sm"
            className={`whitespace-nowrap text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl font-semibold transition-all ${
              activeFilter === 'completed'
                ? 'text-white shadow-md'
                : 'border-2 border-gray-200 hover:border-gray-300'
            }`}
            style={activeFilter === 'completed' ? { backgroundColor: '#7d853a' } : {}}
          >
            Completed ({completedCount})
          </Button>
          <Button
            onClick={() => {
              setActiveFilter('cancelled');
              setUserSelectedFilter(true);
            }}
            variant={activeFilter === 'cancelled' ? 'default' : 'outline'}
            size="sm"
            className={`whitespace-nowrap text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl font-semibold transition-all ${
              activeFilter === 'cancelled'
                ? 'text-white shadow-md'
                : 'border-2 border-gray-200 hover:border-gray-300'
            }`}
            style={activeFilter === 'cancelled' ? { backgroundColor: '#7d853a' } : {}}
          >
            Cancelled ({cancelledCount})
          </Button>
        </div>

        {isLoading ? (
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-12 text-center">
            <RefreshCw className="h-12 w-12 animate-spin mx-auto mb-4" style={{ color: '#7d853a' }} />
            <p className="text-gray-600 text-lg font-medium">Loading orders...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-12 text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 text-lg font-bold mb-2">Error loading orders</p>
            <p className="text-gray-600 text-sm mb-4">{error}</p>
            <Button 
              onClick={handleRefresh} 
              className="text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all"
              style={{ backgroundColor: '#7d853a' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
            >
              Try Again
            </Button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-12 text-center">
            <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <Clock className="h-10 w-10 text-gray-400" />
            </div>
            <p className="text-gray-900 text-lg font-bold mb-2">No orders found</p>
            <p className="text-gray-500 text-sm">
              {activeFilter === 'all'
                ? "You don't have any orders yet"
                : activeFilter === 'active'
                  ? "You don't have any active orders"
                  : activeFilter === 'completed'
                    ? "You don't have any completed orders"
                    : "You don't have any cancelled orders"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const currentIndex = getStatusIndex(order.status);
              const isCancelled = order.status === 'cancelled';
              return (
                <div
                  key={order._id}
                  className={`border-2 rounded-2xl p-4 sm:p-5 md:p-6 shadow-md hover:shadow-lg transition-all ${getStatusColor(order.status)}`}
                >
                  <div className="space-y-3 sm:space-y-4 mb-3 sm:mb-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(order.status)}
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-gray-900 text-sm sm:text-base truncate">Order #{order._id?.slice(-6).toUpperCase()}</p>
                          <p className="text-xs sm:text-sm text-gray-600">{formatDate(order.createdAt)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge
                          variant={getStatusBadgeVariant(order.status)}
                          className="capitalize text-xs font-semibold px-3 py-1"
                        >
                          {statusLabels[order.status]}
                        </Badge>
                        {order.status === 'completed' && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => toggleOrderExpansion(order._id)}
                            className="flex items-center gap-1 text-xs border-2 border-gray-200 hover:border-gray-300 rounded-lg"
                          >
                            {expandedOrders[order._id] ? 'Hide' : 'View'} details
                            {expandedOrders[order._id] ? <ChevronUp className="h-3 w-3 sm:h-4 sm:w-4" /> : <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />}
                          </Button>
                        )}
                      </div>
                    </div>
                    {(order.status !== 'completed' || expandedOrders[order._id]) && (
                      isCancelled ? (
                        <div className="rounded-xl border-2 border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-medium">
                          {statusDescriptions[order.status]}
                        </div>
                      ) : (
                        <div className="rounded-xl border-2 bg-white px-3 sm:px-4 py-3 sm:py-4 space-y-3 sm:space-y-4" style={{ borderColor: '#7d853a' }}>
                          {/* Mobile: Vertical Progress Bar */}
                          <div className="block sm:hidden">
                            <div className="flex flex-col items-center space-y-2">
                              {statusSteps.map((step, index) => {
                                const reached = currentIndex >= index;
                                const isLast = index === statusSteps.length - 1;
                                return (
                                  <div key={step} className="flex flex-col items-center">
                                    <div
                                      className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold shadow-sm ${
                                        reached
                                          ? 'text-white'
                                          : 'border-gray-200 bg-white text-gray-300'
                                      }`}
                                      style={reached ? { backgroundColor: '#7d853a', borderColor: '#7d853a' } : {}}
                                    >
                                      {index + 1}
                                    </div>
                                    <div className="text-center mt-1 mb-2">
                                      <p className={`text-xs font-bold uppercase tracking-wide leading-tight max-w-20 ${
                                        reached ? 'text-gray-900' : 'text-gray-400'
                                      }`} style={reached ? { color: '#7d853a' } : {}}>
                                        {statusLabels[step]}
                                      </p>
                                    </div>
                                    {!isLast && (
                                      <div
                                        className={`w-0.5 h-6 rounded-full ${
                                          currentIndex > index ? '' : 'bg-gray-200'
                                        }`}
                                        style={currentIndex > index ? { backgroundColor: '#7d853a' } : {}}
                                      />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Desktop: Horizontal Progress Bar */}
                          <div className="hidden sm:block">
                            <div className="flex items-center">
                              {statusSteps.map((step, index) => {
                                const reached = currentIndex >= index;
                                return (
                                  <React.Fragment key={step}>
                                    <div className="flex flex-col items-center">
                                      <div
                                        className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 text-xs font-bold shadow-sm ${
                                          reached
                                            ? 'text-white'
                                            : 'border-gray-200 bg-white text-gray-300'
                                        }`}
                                        style={reached ? { backgroundColor: '#7d853a', borderColor: '#7d853a' } : {}}
                                      >
                                        {index + 1}
                                      </div>
                                      <span className={`text-center leading-tight mt-1 text-xs font-semibold ${reached ? '' : 'text-gray-400'}`} style={reached ? { color: '#7d853a' } : {}}>
                                        {statusLabels[step]}
                                      </span>
                                    </div>
                                    {index < statusSteps.length - 1 && (
                                      <div
                                        className={`flex-1 h-1 rounded-full ${
                                          currentIndex > index ? '' : 'bg-gray-200'
                                        }`}
                                        style={currentIndex > index ? { backgroundColor: '#7d853a' } : {}}
                                      />
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          </div>

                          <Progress value={getProgressValue(order.status)} className="h-2 bg-gray-200" style={{ ['--progress-foreground' as any]: '#7d853a' }} />
                          <p className="text-xs sm:text-sm font-medium leading-relaxed" style={{ color: '#7d853a' }}>{statusDescriptions[order.status]}</p>
                        </div>
                      )
                    )}
                  </div>

                  {(order.status !== 'completed' || expandedOrders[order._id]) && (
                    <>
                      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 mb-3 sm:mb-4">
                        <div className="bg-white border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Customer</p>
                          <p className="text-sm sm:text-base font-bold text-gray-900 mt-1 truncate">{order.customerName}</p>
                          <p className="text-xs text-gray-600 truncate">{order.customerPhone}</p>
                          {order.customerEmail && (
                            <p className="text-xs text-gray-600 truncate">{order.customerEmail}</p>
                          )}
                        </div>
                        <div className="bg-white border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Order Details</p>
                          <p className="text-sm text-gray-900 mt-1 capitalize font-semibold">{order.orderType}</p>
                          {order.orderType === 'dine-in' && order.tableNumber && (
                            <p className="text-xs text-gray-600">Table {order.tableNumber}</p>
                          )}
                          {order.orderType !== 'dine-in' && order.deliveryAddress && (
                            <p className="text-xs text-gray-600 line-clamp-2">{order.deliveryAddress}</p>
                          )}
                          {order.deliveryNotes && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{order.deliveryNotes}</p>
                          )}
                        </div>
                        {order.payment && (
                          <div className="bg-white border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                            <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Payment</p>
                            <div className="mt-1 space-y-1">
                              <p className="text-sm sm:text-base font-bold text-gray-900">{order.payment.method}</p>
                              <p className="text-xs text-gray-600">Status: {order.payment.status}</p>
                              <p className="text-xs text-gray-600">Amount: ₹{order.payment.amount.toFixed(0)}</p>
                              {order.payment.transactionId && (
                                <p className="text-xs text-gray-500">Txn ID: {order.payment.transactionId}</p>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                        {order.items.map((item, index) => (
                          <div
                            key={`${order._id}-${index}`}
                            className="flex items-center gap-2 sm:gap-3 rounded-xl border-2 border-gray-200 bg-white px-3 sm:px-4 py-3 hover:border-gray-300 transition-all"
                          >
                            {item.image_url ? (
                              <div className="relative h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 border border-gray-200">
                                <img
                                  src={item.image_url}
                                  alt={item.name}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              </div>
                            ) : (
                              <div className="flex h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0 items-center justify-center rounded-lg text-base sm:text-lg font-bold text-white" style={{ backgroundColor: '#7d853a' }}>
                                {item.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm sm:text-base font-bold text-gray-900 truncate">{item.name}</p>
                              {item.variantLabel && (
                                <p className="text-xs text-gray-600 font-medium">Size/Option: {item.variantLabel}</p>
                              )}
                              <p className="text-xs text-gray-500 font-medium">Qty {item.quantity}</p>
                            </div>
                            <p className="text-sm sm:text-base font-bold text-gray-900 flex-shrink-0">₹{(item.price * item.quantity).toFixed(0)}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 pt-4 border-t-2 border-gray-200">
                    <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 sm:gap-3">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Subtotal</p>
                        <p className="text-sm sm:text-base font-bold text-gray-900">₹{order.subtotal.toFixed(0)}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-600">GST</p>
                        <p className="text-sm sm:text-base font-bold text-gray-900">₹{order.gst.toFixed(0)}</p>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-xs font-bold uppercase tracking-wide text-gray-600">Discount</p>
                        <p className="text-sm sm:text-base font-bold text-gray-900">₹{order.discountAmount.toFixed(0)}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-left sm:text-right">
                      <div>
                        <p className="text-sm text-gray-600 font-medium">Total Amount</p>
                        <p className="text-2xl sm:text-3xl font-bold" style={{ color: '#7d853a' }}>
                          ₹{order.total.toFixed(0)}
                        </p>
                      </div>
                      {order.estimatedTime && (
                        <div>
                          <p className="text-sm text-gray-600 font-medium">Est. Time</p>
                          <p className="text-lg sm:text-xl font-bold" style={{ color: '#7d853a' }}>
                            {order.status !== 'completed' && order.status !== 'cancelled' && countdownTime[order._id] !== undefined ? (
                              `${Math.floor(countdownTime[order._id] / 60)}:${(countdownTime[order._id] % 60).toString().padStart(2, '0')}`
                            ) : (
                              `${order.estimatedTime} min`
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {order.status === 'completed' && (
                    <div className="mt-4 pt-4 border-t-2 border-gray-200">
                      <Button
                        onClick={() => handleDownloadBill(order)}
                        className="w-full sm:w-auto text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                        style={{ backgroundColor: '#7d853a' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                      >
                        <Download className="w-4 h-4" />
                        Download Bill
                      </Button>
                    </div>
                  )}

                  <div className="mt-4 pt-4 border-t-2 border-gray-200 space-y-3">
                    <h3 className="text-sm font-bold text-gray-900">Order Queries?</h3>
                    <div className="bg-gray-50 rounded-lg p-4 text-center border border-gray-200">
                      <p className="text-xs text-gray-600 mb-2">Support Phone Number</p>
                      <a 
                        href={`tel:+91${ADMIN_PHONE}`}
                        className="text-lg font-bold text-gray-900 hover:text-[#7d853a] transition-colors"
                        style={{ color: '#7d853a' }}
                      >
                        +91 {ADMIN_PHONE?.replace(/(\d{4})(\d{4})(\d{2})/, '$1 $2 $3')}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
