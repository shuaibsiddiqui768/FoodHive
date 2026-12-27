'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IOrder } from '@/models/Order';
import { CheckCircle, Phone, MapPin, Clock, Edit2, Save, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const ESTIMATED_TIME_STORAGE_KEY = 'adminEstimatedTimeBroadcast';
const ESTIMATED_TIME_EVENT = 'admin-estimated-time-changed';

declare global {
  interface Window {
    electronAPI?: {
      playAlarm: () => void;
      stopAlarm: () => void;
      showNotification: (title: string, body: string, icon?: string) => Promise<boolean>;
      onNewOrderSocket: (callback: (order: any) => void) => void;
      removeNewOrderSocketListener: () => void;
    };
  }
}

const broadcastEstimatedTimeChange = (orderId: string, estimatedTime: number) => {
  if (typeof window === 'undefined') {
    return;
  }
  const payload = { orderId, estimatedTime, updatedAt: Date.now() };
  window.localStorage.setItem(ESTIMATED_TIME_STORAGE_KEY, JSON.stringify(payload));
  window.dispatchEvent(new CustomEvent(ESTIMATED_TIME_EVENT, { detail: payload }));
};

interface NewOrderModalProps {
  order: IOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onMarkAsSeen: (orderId: string) => void;
  isLoading?: boolean;
}

export default function NewOrderModal({
  order,
  isOpen,
  onClose,
  onMarkAsSeen,
  isLoading = false,
}: NewOrderModalProps) {
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [estimatedTimeInput, setEstimatedTimeInput] = useState<string>('');
  const [isSavingTime, setIsSavingTime] = useState(false);
  const [displayedEstimatedTime, setDisplayedEstimatedTime] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isElectron = typeof window !== 'undefined' && window.electronAPI;

  useEffect(() => {
    if (order && isOpen) {
      setEstimatedTimeInput('');
      setIsEditingTime(false);
      setDisplayedEstimatedTime(order.estimatedTime || null);

      if (isElectron) {
        window.electronAPI?.playAlarm();
        window.electronAPI?.showNotification(
          'New Order Received!',
          `Order from ${order.customerName} (${order.orderType})`
        );
      } else {
        if (!audioRef.current) {
          audioRef.current = new Audio('/sounds/ring2.mp3');
          audioRef.current.loop = true;
        }

        audioRef.current.play().catch((error) => {
          console.error('Error playing notification sound:', error);
        });
      }
    }
  }, [order, isOpen, isElectron]);

  useEffect(() => {
    return () => {
      if (!isElectron && audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [isElectron]);

  const handleMarkAsSeen = async () => {
    if (!order) return;

    if (isElectron) {
      window.electronAPI?.stopAlarm();
    } else if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    try {
      const response = await fetch(`/api/orders/${order._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ markAsSeen: true }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to mark order as seen');
      }

      toast({
        title: 'Success',
        description: 'Order marked as seen',
      });

      onMarkAsSeen(order._id);
      onClose();
    } catch (error: any) {
      console.error('Error marking order as seen:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to mark order as seen',
        variant: 'destructive',
      });
    }
  };

  const handleSaveEstimatedTime = async () => {
    if (!order) return;

    try {
      setIsSavingTime(true);
      const estimatedTime = parseInt(estimatedTimeInput, 10);

      if (isNaN(estimatedTime) || estimatedTime < 1) {
        throw new Error('Please enter a valid number');
      }

      const response = await fetch(`/api/orders/${order._id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ estimatedTime }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Failed to update estimated time');
      }

      toast({
        title: 'Success',
        description: 'Estimated time updated successfully',
      });

      setDisplayedEstimatedTime(estimatedTime);
      broadcastEstimatedTimeChange(order._id.toString(), estimatedTime);
      setIsEditingTime(false);
    } catch (error: any) {
      console.error('Error updating estimated time:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update estimated time',
        variant: 'destructive',
      });
    } finally {
      setIsSavingTime(false);
    }
  };

  const getOrderTypeColor = (orderType: string) => {
    switch (orderType) {
      case 'dine-in':
        return '#3b82f6';
      case 'takeaway':
        return '#f59e0b';
      case 'delivery':
        return '#10b981';
      default:
        return '#6b7280';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-4 border-b-2 border-gray-200">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: '#dcfce7' }}
            >
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-left">
              <DialogTitle className="text-2xl font-bold text-gray-900">
                New Order Received!
              </DialogTitle>
              <p className="text-sm text-gray-500 mt-1">
                Order #{order?._id?.toString().slice(-6).toUpperCase()}
              </p>
            </div>
          </div>
        </DialogHeader>

        {order && (
          <div className="space-y-6 py-6">
            {/* Customer Details */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">
                Customer Details
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-gray-600 font-medium">Name:</span>
                  <span className="text-gray-900 font-semibold">
                    {order.customerName}
                  </span>
                </div>
                <div className="flex justify-between items-start">
                  <span className="text-gray-600 font-medium">Phone:</span>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-900">{order.customerPhone}</span>
                  </div>
                </div>
                {order.customerEmail && (
                  <div className="flex justify-between items-start">
                    <span className="text-gray-600 font-medium">Email:</span>
                    <span className="text-gray-900">{order.customerEmail}</span>
                  </div>
                )}
                <div className="flex justify-between items-start">
                  <span className="text-gray-600 font-medium">Order Type:</span>
                  <span
                    className="px-3 py-1 rounded-full text-white font-semibold text-sm"
                    style={{ backgroundColor: getOrderTypeColor(order.orderType) }}
                  >
                    {order.orderType === 'dine-in'
                      ? 'Dine In'
                      : order.orderType === 'takeaway'
                      ? 'Takeaway'
                      : 'Delivery'}
                  </span>
                </div>
                {order.orderType === 'dine-in' && order.tableNumber && (
                  <div className="flex justify-between items-start">
                    <span className="text-gray-600 font-medium">Table:</span>
                    <span className="text-gray-900 font-semibold">
                      {order.tableNumber}
                    </span>
                  </div>
                )}
                {order.orderType === 'delivery' && order.deliveryAddress && (
                  <div className="flex justify-between items-start gap-4">
                    <span className="text-gray-600 font-medium">Address:</span>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-900 text-right">
                        {order.deliveryAddress}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Order Items</h3>
              <div className="space-y-2 bg-gray-50 rounded-lg p-4">
                {order.items.map((item, index) => (
                  <div
                    key={`${index}-${item.variantLabel || 'no-variant'}`}
                    className="flex justify-between items-start py-2 border-b border-gray-200 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="text-gray-900 font-medium">{item.name}</p>
                      {item.variantLabel && (
                        <p className="text-xs text-gray-600 font-medium mt-1">
                          Size/Option: <span className="font-bold text-gray-900">{item.variantLabel}</span>
                        </p>
                      )}
                      <p className="text-sm text-gray-500 mt-1">₹{item.price} × {item.quantity}</p>
                    </div>
                    <span className="text-gray-900 font-semibold whitespace-nowrap ml-2">
                      ₹{(item.price * item.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bill Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-bold text-gray-900 mb-3 text-lg">Bill Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="text-gray-900">₹{order.subtotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">GST (5%):</span>
                  <span className="text-gray-900">₹{order.gst.toFixed(0)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-green-600 font-medium">Discount:</span>
                    <span className="text-green-600 font-medium">
                      -₹{order.discountAmount.toFixed(0)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t-2 border-gray-200 mt-2">
                  <span className="text-gray-900 font-bold">Total:</span>
                  <span className="text-lg font-bold text-gray-900">
                    ₹{order.total.toFixed(0)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment & Timing */}
            <div className="grid grid-cols-2 gap-4">
              {order.payment && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Payment Method</p>
                  <p className="font-bold text-lg text-blue-600">
                    {order.payment.method}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Status: {order.payment.status}
                  </p>
                </div>
              )}
              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <p className="text-sm text-gray-600">Est. Time</p>
                  </div>
                  {!isEditingTime && (
                    <button
                      onClick={() => {
                        setEstimatedTimeInput(order.estimatedTime?.toString() || '');
                        setIsEditingTime(true);
                      }}
                      className="p-1 hover:bg-orange-100 rounded transition-colors"
                      title="Edit estimated time"
                    >
                      <Edit2 className="h-4 w-4 text-orange-600" />
                    </button>
                  )}
                </div>
                {isEditingTime ? (
                  <div className="flex gap-2 items-center">
                    <Input
                      type="number"
                      min="1"
                      value={estimatedTimeInput}
                      onChange={(e) => setEstimatedTimeInput(e.target.value)}
                      className="flex-1 border-orange-300 focus:border-orange-500"
                      placeholder="Minutes"
                    />
                    <button
                      onClick={handleSaveEstimatedTime}
                      disabled={isSavingTime}
                      className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded transition-colors disabled:opacity-50 flex items-center gap-1 text-sm font-medium"
                      title="Save"
                    >
                      <Save className="h-4 w-4" />
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditingTime(false)}
                      disabled={isSavingTime}
                      className="p-1 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded transition-colors disabled:opacity-50"
                      title="Cancel"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <p className="font-bold text-lg text-orange-600">
                    {displayedEstimatedTime && displayedEstimatedTime > 0 ? `${displayedEstimatedTime} min` : '—'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Action Button */}
        <div className="flex gap-3 pt-4 border-t-2 border-gray-200">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 text-gray-700 border-gray-300 hover:bg-gray-50"
          >
            Close
          </Button>
          <Button
            onClick={handleMarkAsSeen}
            disabled={isLoading}
            className="flex-1 text-white"
            style={{ backgroundColor: '#7d853a' }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = '#6b7230')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = '#7d853a')
            }
          >
            {isLoading ? 'Marking...' : 'Mark as Seen'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
