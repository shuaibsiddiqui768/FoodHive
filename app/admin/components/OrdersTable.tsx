'use client';

import { useState, useEffect, useMemo } from 'react';
import { Trash2, Clock, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { IOrder, IPayment } from '@/models/Order';

const ORDER_STATUS_STORAGE_KEY = 'adminOrderStatusBroadcast';
const ORDER_STATUS_EVENT = 'admin-order-status-changed';
const ESTIMATED_TIME_STORAGE_KEY = 'adminEstimatedTimeBroadcast';
const ESTIMATED_TIME_EVENT = 'admin-estimated-time-changed';

const broadcastOrderStatus = (orderId: string, status: string) => {
  if (typeof window === 'undefined') {
    return;
  }
  const payload = { orderId, status, updatedAt: Date.now() };
  window.localStorage.setItem(ORDER_STATUS_STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(ORDER_STATUS_EVENT, { detail: payload }));
};

const broadcastEstimatedTimeChange = (orderId: string, estimatedTime: number) => {
  if (typeof window === 'undefined') {
    return;
  }
  const payload = { orderId, estimatedTime, updatedAt: Date.now() };
  window.localStorage.setItem(ESTIMATED_TIME_STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(ESTIMATED_TIME_EVENT, { detail: payload }));
};

const PAYMENT_STATUS_OPTIONS: { value: IPayment['status']; label: string }[] = [
  { value: 'Pending', label: 'Pending' },
  { value: 'Success', label: 'Complete' },
  { value: 'Failed', label: 'Failed' },
  { value: 'UPI-completed', label: 'UPI Completed' },
];

interface OrdersTableProps {
  orders: IOrder[];
  onStatusUpdate?: () => void;
}

export function OrdersTable({ orders, onStatusUpdate }: OrdersTableProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [itemsModalOrderId, setItemsModalOrderId] = useState<string | null>(null);
  const [estimatedTimeModalOrderId, setEstimatedTimeModalOrderId] = useState<string | null>(null);
  const [estimatedTimeInput, setEstimatedTimeInput] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState(8);
  const [countdownTime, setCountdownTime] = useState<{ [orderId: string]: number }>({});
  const [fulfillmentModalOrderId, setFulfillmentModalOrderId] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [customerModalOrderId, setCustomerModalOrderId] = useState<string | null>(null);
  const [copiedCustomer, setCopiedCustomer] = useState(false);

  useEffect(() => {
    setVisibleCount((prev) => {
      const minimum = Math.min(8, orders.length);
      if (orders.length === 0) {
        return 0;
      }
      if (prev === 0) {
        return minimum;
      }
      if (prev > orders.length) {
        return minimum;
      }
      return Math.max(prev, minimum);
    });
  }, [orders]);

  useEffect(() => {
    if (estimatedTimeModalOrderId) {
      const order = orders.find(o => o._id === estimatedTimeModalOrderId);
      setEstimatedTimeInput(order?.estimatedTime?.toString() || '30');
    }
  }, [estimatedTimeModalOrderId, orders]);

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

  const visibleOrders = useMemo(() => orders.slice(0, visibleCount), [orders, visibleCount]);

  const getPaymentStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
      case 'upi-completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getPaymentStatusDisplayText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'success':
        return 'Complete';
      case 'upi-completed':
        return '✓ UPI Completed';
      case 'pending':
        return 'Pending';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'preparing':
      case 'confirmed':
        return 'bg-blue-100 text-blue-800 border border-blue-200';
      case 'ready':
        return 'bg-purple-100 text-purple-800 border border-purple-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getOrderTypeColor = (orderType: string) => {
    switch (orderType) {
      case 'dine-in':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'takeaway':
        return 'text-white border-2 border-white';
      case 'delivery':
        return 'bg-indigo-100 text-indigo-800 border border-indigo-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getOrderTypeLabel = (orderType: string) => {
    return orderType
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const getOrderItemSummary = (order: IOrder) => {
    const totalItems = order.items.reduce((total, item) => total + item.quantity, 0);
    const primaryItem = order.items[0];
    const additionalItems = order.items.length > 1 ? order.items.length - 1 : 0;

    let primaryDescription = '';
    if (primaryItem) {
      const variantLabel = primaryItem.variantLabel ? ` (${primaryItem.variantLabel})` : '';
      const qty = primaryItem.quantity > 1 ? ` x${primaryItem.quantity}` : '';
      primaryDescription = `${primaryItem.name}${variantLabel}${qty}`;
    }

    return {
      totalItems,
      description: primaryDescription
        ? additionalItems > 0
          ? `${primaryDescription} +${additionalItems} more`
          : primaryDescription
        : 'No items listed',
    };
  };

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      setUpdatingId(orderId);
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      toast.success('Order status updated successfully');

      broadcastOrderStatus(orderId, newStatus);
      onStatusUpdate?.();
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast.error(error.message || 'Failed to update order status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleShowDeleteConfirm = (orderId: string) => {
    setDeleteConfirmId(orderId);
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      setDeletingId(orderId);
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete order');
      }

      toast.success('Order deleted successfully');

      onStatusUpdate?.();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      toast.error(error.message || 'Failed to delete order');
    } finally {
      setDeletingId(null);
      setDeleteConfirmId(null);
    }
  };

  const handlePaymentStatusUpdate = async (orderId: string, newStatus: IPayment['status']) => {
    try {
      setUpdatingPaymentId(orderId);
      console.log(`Updating payment for order ${orderId} status to ${newStatus}`);
      
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          updatePaymentStatus: true,
          paymentStatus: newStatus 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update payment status');
      }

      console.log(`Payment for order ${orderId} status updated to ${newStatus} successfully`);
      toast.success(`Payment status updated to ${newStatus === 'Success' ? 'Completed' : newStatus}`);

      onStatusUpdate?.();
    } catch (error: any) {
      console.error('Error updating payment status:', error);
      toast.error(error.message || 'Failed to update payment status');
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  const handleMarkPaymentComplete = async (orderId: string) => {
    await handlePaymentStatusUpdate(orderId, 'Success');
  };

  const handleCreatePayment = async (orderId: string, status: IPayment['status']) => {
    try {
      setUpdatingPaymentId(orderId);
      const order = orders.find(o => o._id === orderId);
      
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          createPayment: true,
          payment: {
            method: 'Cash',
            amount: order?.total || 0,
            status
          }
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create payment');
      }

      toast.success('Payment created successfully');

      onStatusUpdate?.();
    } catch (error: any) {
      console.error('Error creating payment:', error);
      toast.error(error.message || 'Failed to create payment');
    } finally {
      setUpdatingPaymentId(null);
    }
  };

  const handleEstimatedTimeUpdate = async (orderId: string, estimatedTime: number) => {
    try {
      setUpdatingId(orderId);
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estimatedTime }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update estimated time');
      }

      toast.success('Estimated time updated successfully');

      broadcastEstimatedTimeChange(orderId, estimatedTime);
      onStatusUpdate?.();
    } catch (error: any) {
      console.error('Error updating estimated time:', error);
      toast.error(error.message || 'Failed to update estimated time');
    } finally {
      setUpdatingId(null);
      setEstimatedTimeModalOrderId(null);
    }
  };

  const getDisplayInfo = (order: IOrder) => {
    switch (order.orderType) {
      case 'dine-in':
        return {
          label: `Table ${order.tableNumber}`,
          icon: '🍽️',
        };
      case 'takeaway':
        return {
          label: 'Takeaway',
          icon: '📦',
        };
      case 'delivery':
        return {
          label: order.deliveryAddress?.substring(0, 30) + '...' || 'Delivery',
          icon: '🚗',
        };
      default:
        return { label: 'Unknown', icon: '?' };
    }
  };

  if (orders.length === 0) {
    return (
      <Card className="pt-3 pr-3 pb-3 pl-0 sm:pt-6 sm:pr-6 sm:pb-6 sm:pl-0 shadow-sm bg-white border-2 border-gray-200">
        <div className="text-center py-12">
          <p className="text-gray-500 text-base font-medium">No orders found matching your filters.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="pt-3 pr-3 pb-3 pl-0 sm:pt-6 sm:pr-6 sm:pb-6 sm:pl-0 shadow-sm bg-white border-2 border-gray-200 ml-0">
      {/* Desktop view - traditional table */}
      <div className="hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-50">
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Order ID</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Customer</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Date</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Order Type</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Items</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Fulfillment</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Amount</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Payment</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Status</th>
                <th className="text-left py-3 px-4 font-bold text-gray-900 text-sm">Est. Time</th>
                <th className="text-right py-3 px-4 font-bold text-gray-900 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => {
                const displayInfo = getDisplayInfo(order);
                const itemSummary = getOrderItemSummary(order);
                const orderTypeLabel = getOrderTypeLabel(order.orderType);
                return (
                  <tr key={order._id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 text-gray-900 font-bold text-sm">#{order._id.slice(-6).toUpperCase()}</td>
                    <td className="py-3 px-4 text-gray-900 text-sm">
                      <div 
                        onClick={() => setCustomerModalOrderId(order._id)}
                        className="cursor-pointer hover:opacity-70 transition-opacity"
                      >
                        <p className="font-bold">{order.customerName}</p>
                        <p className="text-xs text-gray-600">{order.customerPhone}</p>
                        {order.customerEmail ? (
                          <p className="text-xs text-gray-500">{order.customerEmail}</p>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700 text-sm font-medium">
                      {new Date(order.createdAt).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span 
                        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold shadow-sm ${getOrderTypeColor(order.orderType)}`}
                        style={order.orderType === 'takeaway' ? { backgroundColor: '#7d853a' } : {}}
                      >
                        {orderTypeLabel}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      <div className="flex items-start gap-2">
                        <div className="flex-1 cursor-pointer hover:opacity-70 transition-opacity" onClick={() => setItemsModalOrderId(order._id)}>
                          <p className="font-bold">{itemSummary.description}</p>
                          <p className="text-xs text-gray-600">{itemSummary.totalItems} items</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700 font-medium">
                      {order.orderType === 'delivery' ? (
                        <button
                          onClick={() => setFulfillmentModalOrderId(order._id)}
                          className="hover:text-[#7d853a] transition-colors underline cursor-pointer font-semibold"
                          style={{ color: '#7d853a' }}
                        >
                          {displayInfo.label}
                        </button>
                      ) : (
                        <span className="font-semibold">{displayInfo.label}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-gray-900 font-bold text-sm">₹{order.total.toFixed(0)}</td>
                    <td className="py-3 px-4">
                      {order.payment ? (
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-bold shadow-sm ${getPaymentStatusColor(order.payment.status)}`}>
                            {order.payment.method} - {getPaymentStatusDisplayText(order.payment.status)}
                          </span>
                          {order.payment.method === 'Cash' && order.payment.status === 'Pending' && (
                            <Button
                              size="sm"
                              className="w-full text-xs h-6 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg"
                              disabled={updatingPaymentId === order._id}
                              onClick={() => handleMarkPaymentComplete(order._id)}
                            >
                              {updatingPaymentId === order._id ? 'Completing...' : 'Mark Complete'}
                            </Button>
                          )}
                          {order.payment.method === 'Cash' && order.payment.status !== 'Pending' && (
                            <span className="text-xs text-gray-500 text-center py-1 font-medium">
                              {order.payment.status === 'Success' ? 'Payment Completed' : 'Payment Failed'}
                            </span>
                          )}
                          {order.payment.method === 'UPI' && order.payment.status === 'UPI-completed' && (
                            <span className="text-xs text-green-600 text-center py-1 font-bold">Auto-verified</span>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-bold ${getStatusColor(order.status)}`}>
                            No Payment
                          </span>
                          <Select
                            value=""
                            onValueChange={(value) => handleCreatePayment(order._id, value as IPayment['status'])}
                            disabled={updatingPaymentId === order._id}
                          >
                            <SelectTrigger className="w-24 text-xs h-6 border-2 border-gray-200 rounded-lg">
                              <SelectValue placeholder="Add payment" />
                            </SelectTrigger>
                            <SelectContent>
                              {PAYMENT_STATUS_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Select
                        value={order.status}
                        onValueChange={(value) => handleStatusUpdate(order._id, value)}
                        disabled={updatingId === order._id || deletingId === order._id}
                      >
                        <SelectTrigger className={`w-32 text-xs h-8 font-bold rounded-lg ${getStatusColor(order.status)}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="confirmed">Confirmed</SelectItem>
                          <SelectItem value="preparing">Preparing</SelectItem>
                          <SelectItem value="ready">Ready</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3 px-4 text-gray-900 font-bold text-sm">
                      {order.estimatedTime && order.status !== 'completed' && order.status !== 'cancelled' && countdownTime[order._id] !== undefined ? (
                        <span className="font-bold" style={{ color: '#7d853a' }}>
                          {Math.ceil(countdownTime[order._id] / 60)} min
                        </span>
                      ) : (
                        order.estimatedTime ? `${order.estimatedTime} min` : '-'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded-lg"
                          style={{ color: '#7d853a' }}
                          onClick={() => setEstimatedTimeModalOrderId(order._id)}
                        >
                          <Clock className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={deletingId === order._id || updatingId === order._id}
                          onClick={() => handleShowDeleteConfirm(order._id)}
                          className="text-red-600 hover:text-red-700 hover:bg-[#f4f5e7] h-8 w-8 p-0 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visibleCount < orders.length ? (
          <div className="mt-6 flex justify-center">
            <Button
              variant="outline"
              onClick={() => setVisibleCount((prev) => Math.min(prev + 8, orders.length))}
              className="border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-xl"
            >
              View More Orders
            </Button>
          </div>
        ) : null}
      </div>

      {/* Mobile view - card-based layout */}
      <div className="md:hidden space-y-3">
        <h2 className="text-base font-bold text-gray-900 mb-3">Orders List</h2>
        {visibleOrders.map((order) => {
          const displayInfo = getDisplayInfo(order);
          const itemSummary = getOrderItemSummary(order);
          const orderTypeLabel = getOrderTypeLabel(order.orderType);
          return (
            <div key={order._id} className="border-2 border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-all bg-white">
              <div className="flex justify-between items-start mb-3">
                <div 
                  onClick={() => setCustomerModalOrderId(order._id)}
                  className="cursor-pointer hover:opacity-70 transition-opacity flex-1"
                >
                  <p className="font-bold text-sm">Order #{order._id.slice(-6).toUpperCase()}</p>
                  <p className="font-bold text-sm mt-1">{order.customerName}</p>
                  <p className="text-xs text-gray-600">{order.customerPhone}</p>
                  {order.customerEmail ? (
                    <p className="text-xs text-gray-500">{order.customerEmail}</p>
                  ) : null}
                  <p className="text-xs text-gray-700 mt-1 font-medium">{new Date(order.createdAt).toLocaleString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                <div>
                  <p className="text-gray-600 font-medium">Order Type</p>
                  <span 
                    className={`font-bold inline-flex items-center gap-1 px-2 py-1 rounded-full mt-1 ${getOrderTypeColor(order.orderType)}`}
                    style={order.orderType === 'takeaway' ? { backgroundColor: '#7d853a' } : {}}
                  >
                    {orderTypeLabel}
                  </span>
                </div>
                <div>
                  <p className="text-gray-600 font-medium">Amount</p>
                  <p className="font-bold text-gray-900 mt-1">₹{order.total.toFixed(0)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600 font-medium">Payment</p>
                  {order.payment ? (
                    <div className="flex flex-col gap-1 mt-1">
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-bold ${getPaymentStatusColor(order.payment.status)}`}>
                        {order.payment.method} - {getPaymentStatusDisplayText(order.payment.status)}
                      </span>
                      {order.payment.method === 'Cash' && order.payment.status === 'Pending' && (
                        <Button
                          size="sm"
                          className="w-full text-xs h-7 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg"
                          disabled={updatingPaymentId === order._id}
                          onClick={() => handleMarkPaymentComplete(order._id)}
                        >
                          {updatingPaymentId === order._id ? 'Completing...' : 'Mark Complete'}
                        </Button>
                      )}
                      {order.payment.method === 'Cash' && order.payment.status !== 'Pending' && (
                        <span className="text-xs text-gray-500 text-center py-1 font-medium">
                          {order.payment.status === 'Success' ? 'Payment Completed' : 'Payment Failed'}
                        </span>
                      )}
                      {order.payment.method === 'UPI' && order.payment.status === 'UPI-completed' && (
                        <span className="text-xs text-green-600 text-center py-1 font-bold">Auto-verified</span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1 mt-1">
                      <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-bold ${getStatusColor(order.status)}`}>
                        No Payment
                      </span>
                      <Select
                        value=""
                        onValueChange={(value) => handleCreatePayment(order._id, value as IPayment['status'])}
                        disabled={updatingPaymentId === order._id}
                      >
                        <SelectTrigger className="w-28 text-xs h-7 border-2 border-gray-200 rounded-lg">
                          <SelectValue placeholder="Add payment" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600 font-medium">Items</p>
                  <div className="cursor-pointer hover:opacity-70 transition-opacity mt-1" onClick={() => setItemsModalOrderId(order._id)}>
                    <p className="font-bold">{itemSummary.description}</p>
                    <p className="text-[11px] text-gray-600">{itemSummary.totalItems} items</p>
                  </div>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-600 font-medium">Fulfillment Details</p>
                  {order.orderType === 'delivery' ? (
                    <button
                      onClick={() => setFulfillmentModalOrderId(order._id)}
                      className="font-bold flex items-center gap-1 mt-1 hover:opacity-70 transition-opacity"
                      style={{ color: '#7d853a' }}
                    >
                      <span>{displayInfo.icon}</span>
                      <span className="underline">{displayInfo.label}</span>
                    </button>
                  ) : (
                    <p className="font-bold flex items-center gap-1 mt-1">
                      <span>{displayInfo.icon}</span>
                      <span>{displayInfo.label}</span>
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-gray-600 font-medium">Est. Time</p>
                  <p className="font-bold mt-1">
                    {order.estimatedTime && order.status !== 'completed' && order.status !== 'cancelled' && countdownTime[order._id] !== undefined ? (
                      <span className="font-bold" style={{ color: '#7d853a' }}>
                        {Math.floor(countdownTime[order._id] / 60)}:{(countdownTime[order._id] % 60).toString().padStart(2, '0')}
                      </span>
                    ) : (
                      order.estimatedTime ? `${order.estimatedTime} min` : '-'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs h-8 border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-lg"
                    onClick={() => setEstimatedTimeModalOrderId(order._id)}
                  >
                    <Clock className="w-3 h-3 mr-1" />
                    Set Time
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1 text-xs h-8 font-bold rounded-lg"
                    disabled={deletingId === order._id || updatingId === order._id}
                    onClick={() => handleShowDeleteConfirm(order._id)}
                  >
                    {deletingId === order._id ? 'Deleting...' : 'Delete'}
                  </Button>
                </div>
                <Select
                  value={order.status}
                  onValueChange={(value) => handleStatusUpdate(order._id, value)}
                  disabled={updatingId === order._id || deletingId === order._id}
                >
                  <SelectTrigger className="w-full text-xs h-9 border-2 border-gray-200 rounded-lg font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="preparing">Preparing</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          );
        })}
      </div>

      {visibleCount < orders.length ? (
        <div className="mt-4 flex justify-center md:hidden">
          <Button
            variant="outline"
            onClick={() => setVisibleCount((prev) => Math.min(prev + 8, orders.length))}
            className="border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-xl"
          >
            View More Orders
          </Button>
        </div>
      ) : null}

      {/* Delete Confirmation Modal */}
      <AlertDialog open={deleteConfirmId !== null} onOpenChange={(open) => !open && setDeleteConfirmId(null)}>
        <AlertDialogContent className="rounded-2xl border-2 border-gray-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Delete Order</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600 font-medium">
              Are you sure you want to delete this order? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel className="border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirmId && handleDeleteOrder(deleteConfirmId)}
              disabled={deletingId !== null}
              className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
            >
              {deletingId ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Items Details Modal */}
      {itemsModalOrderId && (
        <Dialog open={true} onOpenChange={(open) => !open && setItemsModalOrderId(null)}>
          <DialogContent className="max-w-2xl rounded-2xl border-2 border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Order Items - #{orders.find(o => o._id === itemsModalOrderId)?._id?.slice(-6).toUpperCase()}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {orders.find(o => o._id === itemsModalOrderId)?.items.map((item, idx) => (
                <div key={`${idx}-${item.variantLabel || 'no-variant'}`} className="border-2 border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-all bg-white">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span 
                          className="text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm"
                          style={{ backgroundColor: '#7d853a' }}
                        >
                          Qty: {item.quantity}
                        </span>
                        <h3 className="text-sm font-bold text-gray-900">{item.name}</h3>
                      </div>
                      {item.variantLabel && (
                        <p className="text-xs text-gray-600 font-medium ml-12 mt-1">
                          Size/Option: <span className="font-bold text-gray-900">{item.variantLabel}</span>
                        </p>
                      )}
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm text-gray-600 font-medium">Unit Price</p>
                      <p className="text-sm font-bold text-gray-900">₹{item.price?.toFixed(0)}</p>
                    </div>
                  </div>
                  <div className="pt-2 border-t-2 border-gray-200">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-700 font-medium">Total: {item.quantity} × ₹{item.price?.toFixed(0)}</span>
                      <span className="text-sm font-bold text-gray-900">₹{(item.price! * item.quantity).toFixed(0)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Estimated Time Modal */}
      {estimatedTimeModalOrderId && (
        <Dialog open={true} onOpenChange={(open) => !open && setEstimatedTimeModalOrderId(null)}>
          <DialogContent className="max-w-md rounded-2xl border-2 border-gray-200">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Set Estimated Time</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-bold text-gray-900 mb-2 block">
                  Estimated preparation time (minutes)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="240"
                  value={estimatedTimeInput}
                  onChange={(e) => setEstimatedTimeInput(e.target.value)}
                  placeholder="Enter time in minutes"
                  className="w-full border-2 border-gray-200 rounded-xl font-medium"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setEstimatedTimeModalOrderId(null)}
                  className="border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    const time = parseInt(estimatedTimeInput);
                    if (time > 0 && time <= 240) {
                      handleEstimatedTimeUpdate(estimatedTimeModalOrderId, time);
                    } else {
                      toast.error('Please enter a time between 1 and 240 minutes');
                    }
                  }}
                  disabled={updatingId === estimatedTimeModalOrderId}
                  className="text-white font-bold rounded-xl"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  {updatingId === estimatedTimeModalOrderId ? 'Updating...' : 'Update Time'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Fulfillment Details Modal */}
      {fulfillmentModalOrderId && (() => {
        const order = orders.find(o => o._id === fulfillmentModalOrderId);
        if (!order) return null;
        
        const displayInfo = getDisplayInfo(order);
        const detailsText = order.orderType === 'delivery' 
          ? order.deliveryAddress || 'No address provided'
          : order.orderType === 'dine-in'
          ? `Table ${order.tableNumber}`
          : 'Takeaway Order';

        return (
          <Dialog open={true} onOpenChange={(open) => !open && setFulfillmentModalOrderId(null)}>
            <DialogContent className="max-w-md rounded-2xl border-2 border-gray-200">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">
                  {order.orderType === 'delivery' ? 'Delivery Address' : order.orderType === 'dine-in' ? 'Table Details' : 'Order Type'}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                  <p className="text-sm font-medium text-gray-600 mb-2">
                    {order.orderType === 'delivery' ? 'Delivery Address' : order.orderType === 'dine-in' ? 'Table Number' : 'Order Type'}
                  </p>
                  <p className="text-base font-bold text-gray-900 break-words mb-3">{detailsText}</p>
                  {order.orderType === 'delivery' && order.deliveryNotes && (
                    <>
                      <p className="text-sm font-medium text-gray-600 mb-2">Delivery Notes</p>
                      <p className="text-sm text-gray-700 mb-3">{order.deliveryNotes}</p>
                    </>
                  )}
                </div>
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(detailsText);
                    setCopiedAddress(true);
                    toast.success('Copied to clipboard');
                    setTimeout(() => setCopiedAddress(false), 2000);
                  }}
                  className="w-full flex items-center justify-center gap-2 text-white font-bold rounded-xl"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  {copiedAddress ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        );
      })()}

      {/* Customer Details Modal */}
      {customerModalOrderId && (() => {
        const order = orders.find(o => o._id === customerModalOrderId);
        if (!order) return null;

        const customerDetails = [
          { label: 'Name', value: order.customerName },
          { label: 'Phone', value: order.customerPhone },
          ...(order.customerEmail ? [{ label: 'Email', value: order.customerEmail }] : []),
          ...(order.orderType === 'delivery' && order.deliveryAddress ? [{ label: 'Delivery Address', value: order.deliveryAddress }] : []),
        ];

        const customerText = customerDetails.map(item => `${item.label}: ${item.value}`).join('\n');

        return (
          <Dialog open={true} onOpenChange={(open) => !open && setCustomerModalOrderId(null)}>
            <DialogContent className="max-w-md rounded-2xl border-2 border-gray-200">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">Customer Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-3">
                  {customerDetails.map((detail, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-xl border-2 border-gray-200">
                      <p className="text-xs font-medium text-gray-600 mb-1">{detail.label}</p>
                      <p className="text-sm font-bold text-gray-900 break-words">{detail.value}</p>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(customerText);
                    setCopiedCustomer(true);
                    toast.success('Customer details copied to clipboard');
                    setTimeout(() => setCopiedCustomer(false), 2000);
                  }}
                  className="w-full flex items-center justify-center gap-2 text-white font-bold rounded-xl"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  {copiedCustomer ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy All Details
                    </>
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        );
      })()}
    </Card>
  );
}
