'use client';

import { useState, useMemo, useEffect } from 'react';
import { OrdersTable } from '../components/OrdersTable';
import { OrderFilters } from '../components/OrderFilters';
import { toast } from '@/hooks/use-toast';
import { IOrder } from '@/models/Order';

export default function OrdersManagement() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAutoRefreshing, setIsAutoRefreshing] = useState(false);

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 3000); // 30 seconds

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = async (isAutoRefresh = false) => {
    try {
      if (isAutoRefresh) {
        setIsAutoRefreshing(true);
      } else {
        setLoading(true);
      }
      const response = await fetch('/api/orders', {
        cache: 'no-store' as RequestCache,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch orders');
      }

      const data = await response.json();

      if (data.success) {
        setOrders(data.data);
      } else {
        throw new Error(data.message || 'Failed to fetch orders');
      }
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      if (!isAutoRefresh) {
        toast({
          title: 'Error',
          description: error.message || 'Failed to load orders',
          variant: 'destructive',
        });
      }
    } finally {
      setLoading(false);
      setIsAutoRefreshing(false);
    }
  };

  const handleStatusUpdated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const getDateRange = (filter: string): { start: Date; end: Date } => {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    switch (filter) {
      case 'today':
        return { start, end };
      case 'week':
        start.setDate(end.getDate() - 6);
        start.setHours(0, 0, 0, 0);
        return { start, end };
      case 'month':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        return { start, end };
      default:
        return { start: new Date('2000-01-01'), end: new Date('2099-12-31') };
    }
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const statusMatch = statusFilter === 'all' || order.status.toLowerCase() === statusFilter.toLowerCase();
      
      const orderDate = new Date(order.createdAt);
      const { start, end } = getDateRange(dateFilter);
      const dateMatch = dateFilter === 'all' || (orderDate >= start && orderDate <= end);

      return statusMatch && dateMatch;
    });
  }, [orders, statusFilter, dateFilter]);

  const handleClearFilters = () => {
    setStatusFilter('all');
    setDateFilter('all');
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-4 pr-4 pb-4 pl-0 sm:pt-6 sm:pr-6 sm:pb-6 sm:pl-0 lg:pt-8 lg:pr-8 lg:pb-8 lg:pl-0">
      <div className="space-y-6">
        {/* Header */}
        <div className="relative">
          <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex-1">
                <h1 
                  className="text-2xl sm:text-4xl font-bold mb-2"
                  style={{ color: '#7d853a' }}
                >
                  Orders Management
                </h1>
                <p className="text-gray-600 text-sm sm:text-base font-medium">
                  View and manage all customer orders in real-time
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Auto-refresh every 3 seconds
                  </span>
                  {isAutoRefreshing && (
                    <span 
                      className="inline-block h-2 w-2 rounded-full animate-pulse shadow-md"
                      style={{ backgroundColor: '#7d853a' }}
                    />
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <span 
                  className="inline-flex items-center rounded-xl px-4 py-2 text-sm font-bold text-white shadow-md"
                  style={{ backgroundColor: '#7d853a' }}
                >
                  {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'}
                </span>
                <span className="text-xs text-gray-500 font-medium">
                  Total: {orders.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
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
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              <h2 className="text-lg font-bold text-gray-900">
                Filter Orders
              </h2>
            </div>
            <button
              onClick={handleClearFilters}
              className="text-xs font-bold text-white rounded-lg px-4 py-2 transition-all shadow-md hover:shadow-lg"
              style={{ backgroundColor: '#7d853a' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
            >
              Clear All
            </button>
          </div>
          <OrderFilters 
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            dateFilter={dateFilter}
            onDateChange={setDateFilter}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Table */}
        {loading ? (
          <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-12 sm:p-16">
            <div className="text-center">
              <div className="relative inline-block mb-6">
                <div 
                  className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200"
                  style={{ borderTopColor: '#7d853a' }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div 
                    className="h-8 w-8 rounded-full animate-pulse"
                    style={{ backgroundColor: '#f4f5e7' }}
                  ></div>
                </div>
              </div>
              <p className="text-gray-900 text-base sm:text-lg font-bold mb-2">Loading Orders</p>
              <p className="text-gray-500 text-sm">Please wait while we fetch your data...</p>
            </div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-12 sm:p-16">
            <div className="text-center">
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ backgroundColor: '#f4f5e7' }}
              >
                <svg 
                  className="w-10 h-10" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                  style={{ color: '#7d853a' }}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <p className="text-gray-900 text-lg font-bold mb-2">No Orders Found</p>
              <p className="text-gray-500 text-sm">
                {statusFilter !== 'all' || dateFilter !== 'all' 
                  ? 'Try adjusting your filters to see more results'
                  : 'No orders have been placed yet'}
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-2 sm:p-4 ml-0">
            <OrdersTable orders={filteredOrders} onStatusUpdate={handleStatusUpdated} />
          </div>
        )}
      </div>
    </div>
  );
}
