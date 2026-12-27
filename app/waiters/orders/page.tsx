'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTransition } from 'react';
import { ChevronDown, ChevronUp, ShoppingCart } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const ORDER_STATUS_STORAGE_KEY = 'adminOrderStatusBroadcast';
const ORDER_STATUS_EVENT = 'admin-order-status-changed';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  image_url?: string;
}

interface OrderRecord {
  _id: string;
  tableNumber?: string;
  status: string;
  items: OrderItem[];
  total: number;
  subtotal: number;
  gst: number;
  discountAmount: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  deliveryAddress?: string;
  deliveryNotes?: string;
  createdAt?: string;
  estimatedTime?: number;
}

const statusOptions = ['pending', 'confirmed', 'preparing', 'ready', 'completed'] as const;

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready',
  completed: 'Completed',
};

const statusVariant: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'destructive',
  confirmed: 'outline',
  preparing: 'outline',
  ready: 'default',
  completed: 'secondary',
};

const statusFlow: Record<string, string | null> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'completed',
  completed: null,
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'dine-in' | 'takeaway' | 'delivery'>('all');
  const [statusFilter, setStatusFilter] = useState<'ready' | 'completed'>('ready');
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();

  const fetchOrders = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) {
        setIsLoading(true);
      }
      setError('');
      const response = await fetch('/api/orders?status=pending&status=confirmed&status=preparing&status=ready&status=completed', {
        cache: 'no-store',
      });
      if (!response.ok) {
        throw new Error('Failed to load orders');
      }
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message ?? 'Unable to load orders');
      }
      setOrders(result.data ?? []);
    } catch (err: any) {
      setError(err.message ?? 'Unexpected error');
    } finally {
      if (!isSilent) {
        setIsLoading(false);
      }
    }
  }, []);

  const broadcastOrderStatus = useCallback((orderId: string, status: string) => {
    if (typeof window === 'undefined') {
      return;
    }
    const payload = { orderId, status, updatedAt: Date.now() };
    window.localStorage.setItem(ORDER_STATUS_STORAGE_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(ORDER_STATUS_EVENT, { detail: payload }));
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleBroadcast = (status: string | undefined) => {
      if (!status) {
        return;
      }
      const normalized = status.toLowerCase();
      if (normalized === 'ready') {
        fetchOrders(true);
        return;
      }
      if (normalized === 'completed' && statusFilter === 'completed') {
        fetchOrders(true);
      }
    };

    const handleCustomEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ status?: string }>).detail;
      handleBroadcast(detail?.status);
    };

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key !== ORDER_STATUS_STORAGE_KEY || !event.newValue) {
        return;
      }
      try {
        const payload = JSON.parse(event.newValue);
        handleBroadcast(payload?.status);
      } catch {
        // ignore malformed payload
      }
    };

    window.addEventListener(ORDER_STATUS_EVENT, handleCustomEvent);
    window.addEventListener('storage', handleStorageEvent);

    const stored = window.localStorage.getItem(ORDER_STATUS_STORAGE_KEY);
    if (stored) {
      try {
        const payload = JSON.parse(stored);
        handleBroadcast(payload?.status);
      } catch {
        // ignore malformed payload
      }
    }

    return () => {
      window.removeEventListener(ORDER_STATUS_EVENT, handleCustomEvent);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [fetchOrders, statusFilter]);

  const filteredOrders = useMemo(() => {
    const normalizedStatusFilter = statusFilter.toLowerCase();
    let filtered = orders.filter((order) => order.status?.toLowerCase() === normalizedStatusFilter);

    if (categoryFilter !== 'all') {
      filtered = filtered.filter((order) => order.orderType === categoryFilter);
    }

    return filtered;
  }, [orders, categoryFilter, statusFilter]);

  const handleStatusChange = useCallback(
    async (orderId: string, status: string) => {
      startTransition(async () => {
        try {
          const response = await fetch(`/api/orders/${orderId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status }),
          });

          if (!response.ok) {
            throw new Error('Failed to update status');
          }

          const result = await response.json();
          if (!result.success) {
            throw new Error(result.message ?? 'Unable to update order');
          }

          setOrders((prev) => prev.map((order) => (order._id === orderId ? result.data : order)));
          if (status.toLowerCase() === 'completed' || status.toLowerCase() === 'ready') {
            broadcastOrderStatus(orderId, status);
          }
        } catch (err: any) {
          setError(err.message ?? 'Unexpected error');
        }
      });
    },
    [broadcastOrderStatus]
  );

  const toggleOrderExpansion = useCallback((orderId: string) => {
    setExpandedOrders((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(orderId)) {
        newSet.delete(orderId);
      } else {
        newSet.add(orderId);
      }
      return newSet;
    });
  }, []);

  const renderOrderCard = (order: OrderRecord) => {
    const normalizedStatus = order.status?.toLowerCase() ?? '';
    const readableStatus = statusLabels[normalizedStatus] ?? order.status;
    const badgeVariant = statusVariant[normalizedStatus] ?? 'secondary';

    return (
      <Card
        key={order._id}
        className={cn(
          'transition-all border-2 border-gray-200 bg-white hover:shadow-md rounded-lg sm:rounded-xl',
          isPending && 'opacity-90'
        )}
      >
        <CardHeader className="border-b border-gray-100 p-3 sm:p-4 md:p-6">
          <div className="flex flex-col gap-2 sm:gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5 sm:space-y-2 flex-1 min-w-0">
                <CardTitle className="text-sm sm:text-base font-bold text-gray-900 break-words">
                  <span 
                    className="text-[10px] sm:text-xs font-bold px-1.5 sm:px-2 py-0.5 rounded-md text-white mr-1.5 sm:mr-2 inline-block"
                    style={{ backgroundColor: '#7d853a' }}
                  >
                    #{order._id.slice(-6).toUpperCase()}
                  </span>
                  <span className="break-words">
                    {order.tableNumber ? `Table ${order.tableNumber}` : order.orderType === 'delivery' ? 'Delivery' : 'Takeaway'}
                  </span>
                </CardTitle>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <Badge
                  className={cn(
                    "text-[10px] sm:text-xs font-semibold whitespace-nowrap",
                    normalizedStatus === 'ready'
                      ? 'bg-amber-100 text-amber-700 border-0'
                      : normalizedStatus === 'pending'
                      ? 'bg-red-100 text-red-700 border-0'
                      : normalizedStatus === 'completed'
                      ? 'bg-emerald-100 text-emerald-700 border-0'
                      : 'bg-blue-100 text-blue-700 border-0'
                  )}
                >
                  {readableStatus}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-1 h-7 w-7 sm:h-8 sm:w-8 rounded-lg"
                  onClick={() => toggleOrderExpansion(order._id)}
                >
                  {expandedOrders.has(order._id) ? (
                    <ChevronUp className="h-3 w-3 sm:h-4 sm:w-4" />
                  ) : (
                    <ChevronDown className="h-3 w-3 sm:h-4 sm:w-4" />
                  )}
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-gray-500">
              {order.customerName && <span className="font-medium text-gray-700 break-words">{order.customerName}</span>}
              {order.customerPhone && <span className="break-all">• {order.customerPhone}</span>}
              {order.customerEmail && <span className="break-all hidden sm:inline">• {order.customerEmail}</span>}
              <Badge className="bg-gray-100 text-gray-700 border-0 text-[10px] sm:text-xs">
                {order.orderType.replace(/-/g, ' ')}
              </Badge>
              {order.estimatedTime && <span className="whitespace-nowrap">• ETA {order.estimatedTime} min</span>}
            </div>
          </div>
        </CardHeader>
        <CardContent className={cn("space-y-3 sm:space-y-4 pt-3 sm:pt-4 p-3 sm:p-4 md:p-6", !expandedOrders.has(order._id) && "hidden")}>
          {/* Delivery Information */}
          {order.orderType === 'delivery' && (order.deliveryAddress || order.deliveryNotes) && (
            <div className="p-2.5 sm:p-3 bg-blue-50 rounded-lg border-2 border-blue-100">
              <h4 className="font-bold text-blue-900 mb-1.5 sm:mb-2 text-xs sm:text-sm">Delivery Details</h4>
              <div className="text-xs sm:text-sm text-gray-700 space-y-1">
                {order.deliveryAddress && (
                  <p className="break-words">
                    <span className="text-gray-500">Address:</span> <span className="font-medium">{order.deliveryAddress}</span>
                  </p>
                )}
                {order.deliveryNotes && (
                  <p className="break-words">
                    <span className="text-gray-500">Notes:</span> <span className="font-medium">{order.deliveryNotes}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Items */}
          <div className="p-2.5 sm:p-3 bg-gray-50 rounded-lg border-2 border-gray-100">
            <h4 className="font-bold text-gray-900 mb-1.5 sm:mb-2 text-xs sm:text-sm">Order Items</h4>
            <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
              {order.items.map((item, index) => (
                <li key={`${order._id}-item-${index}`} className="flex items-center justify-between pb-1.5 sm:pb-2 border-b border-gray-200 last:border-0 last:pb-0 gap-2">
                  <span className="text-gray-700 break-words flex-1 min-w-0">
                    <span 
                      className="font-bold mr-1 sm:mr-2 flex-shrink-0"
                      style={{ color: '#7d853a' }}
                    >
                      {item.quantity}×
                    </span>
                    <span className="break-words">{item.name}</span>
                  </span>
                  <span className="font-bold text-gray-900 flex-shrink-0 whitespace-nowrap">₹{(item.price * item.quantity).toFixed(0)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cost Breakdown */}
          <div className="p-2.5 sm:p-3 bg-purple-50 rounded-lg border-2 border-purple-100">
            <h4 className="font-bold text-purple-900 mb-2 sm:mb-3 text-xs sm:text-sm">Order Summary</h4>
            <div className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Subtotal:</span>
                <span className="font-medium">₹{order.subtotal?.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>GST:</span>
                <span className="font-medium">₹{order.gst?.toFixed(0)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount:</span>
                  <span className="font-semibold">-₹{order.discountAmount?.toFixed(0)}</span>
                </div>
              )}
              <div 
                className="flex justify-between font-bold border-t-2 border-purple-200 pt-1.5 sm:pt-2 text-sm sm:text-base"
                style={{ color: '#7d853a' }}
              >
                <span>Total:</span>
                <span>₹{order.total?.toFixed(0)}</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-2 sm:gap-3 pt-1 sm:pt-2">
            <div className="text-[10px] sm:text-xs text-gray-400">
              {order.createdAt ? new Date(order.createdAt).toLocaleString('en-IN', { 
                dateStyle: 'short', 
                timeStyle: 'short' 
              }) : '—'}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              {statusFilter === 'ready' && (
                <Button
                  size="sm"
                  onClick={() => handleStatusChange(order._id, 'completed')}
                  disabled={isPending}
                  className="flex-1 rounded-lg text-white font-semibold shadow-md text-xs sm:text-sm h-9 sm:h-10"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => !isPending && (e.currentTarget.style.backgroundColor = '#6b7230')}
                  onMouseLeave={(e) => !isPending && (e.currentTarget.style.backgroundColor = '#7d853a')}
                >
                  Mark as Completed
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => fetchOrders()}
                disabled={isPending || isLoading}
                className="rounded-lg border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-semibold text-xs sm:text-sm h-9 sm:h-10"
              >
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6 px-3 sm:px-0">
      {/* Header */}
      <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center text-white shadow-md flex-shrink-0"
              style={{ backgroundColor: '#7d853a' }}
            >
              <ShoppingCart size={20} className="sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                {statusFilter === 'ready' ? 'Ready Orders' : 'Completed Orders'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
                {statusFilter === 'ready'
                  ? 'Orders ready for pickup/delivery'
                  : 'All completed orders'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex flex-col xs:flex-row gap-2">
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as typeof statusFilter)}>
                <SelectTrigger className="flex-1 xs:w-auto rounded-lg border-2 border-gray-200 bg-white font-semibold text-xs sm:text-sm h-9 sm:h-10">
                  <SelectValue placeholder="View orders" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-gray-200">
                  <SelectItem value="ready" className="text-xs sm:text-sm">Ready Orders</SelectItem>
                  <SelectItem value="completed" className="text-xs sm:text-sm">Completed Orders</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value as typeof categoryFilter)}>
                <SelectTrigger className="flex-1 xs:w-auto rounded-lg border-2 border-gray-200 bg-white font-semibold text-xs sm:text-sm h-9 sm:h-10">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-gray-200">
                  <SelectItem value="all" className="text-xs sm:text-sm">All categories</SelectItem>
                  <SelectItem value="dine-in" className="text-xs sm:text-sm">Dine-in</SelectItem>
                  <SelectItem value="takeaway" className="text-xs sm:text-sm">Takeaway</SelectItem>
                  <SelectItem value="delivery" className="text-xs sm:text-sm">Delivery</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              onClick={() => fetchOrders()}
              disabled={isLoading || isPending}
              className="w-full rounded-lg border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-semibold text-xs sm:text-sm h-9 sm:h-10"
            >
              Refresh All Orders
            </Button>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg sm:rounded-xl border-2 border-red-200 bg-red-50 p-3 sm:p-4 text-xs sm:text-sm text-red-700 font-medium break-words">{error}</div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="space-y-3 sm:space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl">
              <CardHeader className="space-y-2 sm:space-y-3 p-3 sm:p-4 md:p-6">
                <Skeleton className="h-4 sm:h-5 w-48 sm:w-64 bg-gray-200" />
                <Skeleton className="h-3 sm:h-4 w-32 sm:w-40 bg-gray-200" />
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3 p-3 sm:p-4 md:p-6">
                <Skeleton className="h-3 sm:h-4 w-full bg-gray-200" />
                <Skeleton className="h-3 sm:h-4 w-3/4 bg-gray-200" />
                <Skeleton className="h-9 sm:h-10 w-full sm:w-48 bg-gray-200" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-lg sm:rounded-xl border-2 border-gray-200 bg-white p-6 sm:p-8 text-center">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <ShoppingCart size={24} className="sm:w-8 sm:h-8 text-gray-400" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-gray-500">No {statusFilter} orders found</p>
          <p className="text-[10px] sm:text-xs text-gray-400 mt-1">Orders will appear here when available</p>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">{filteredOrders.map((order) => renderOrderCard(order))}</div>
      )}
    </div>
  );
}
