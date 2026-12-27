'use client';

import { Bell, LogOut, User, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type OrderNotification = {
  id: string;
  customerName: string;
  orderType: string;
  total: number;
  createdAt: string;
};

export function Header() {
  const [notifications, setNotifications] = useState<OrderNotification[]>([]);
  const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const previousIdsRef = useRef<string[]>([]);
  const dismissedNotificationsRef = useRef(new Set<string>());
  const initializedRef = useRef(false);
  const isMountedRef = useRef(false);
  const router = useRouter();
  const DISMISSED_STORAGE_KEY = 'adminDismissedNotificationIds';
  const ORDER_UNREAD_COUNT_STORAGE_KEY = 'adminOrderUnreadCount';

  const persistDismissedNotifications = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(
      DISMISSED_STORAGE_KEY,
      JSON.stringify(Array.from(dismissedNotificationsRef.current))
    );
  }, []);

  const broadcastUnreadCount = useCallback((count: number) => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(ORDER_UNREAD_COUNT_STORAGE_KEY, count.toString());
    window.dispatchEvent(new CustomEvent('admin-order-unread-count', { detail: count }));
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const response = await fetch('/api/orders?status=pending', {
        cache: 'no-store' as RequestCache,
      });
      if (!response.ok || !isMountedRef.current) {
        return;
      }
      const result = await response.json();
      if (!isMountedRef.current) {
        return;
      }
      if (result.success && Array.isArray(result.data)) {
        const pending = result.data.slice(0, 10);
        const mapped: OrderNotification[] = pending.map((order: any) => ({
          id: order._id,
          customerName: order.customerName ?? 'Guest',
          orderType: order.orderType ?? '',
          total: Number(order.total ?? 0),
          createdAt: order.createdAt ?? new Date().toISOString(),
        }));
        const allIdsSet = new Set(mapped.map((item) => item.id));
        dismissedNotificationsRef.current = new Set(
          Array.from(dismissedNotificationsRef.current).filter((id) => allIdsSet.has(id))
        );
        persistDismissedNotifications();
        const unread = mapped.filter(
          (item) => !dismissedNotificationsRef.current.has(item.id)
        );
        const unreadIds = unread.map((item) => item.id);
        if (initializedRef.current) {
          const hasNew = unreadIds.some(
            (id) => !previousIdsRef.current.includes(id)
          );
          if (hasNew) {
            setHasNewNotification(true);
          } else if (unreadIds.length === 0) {
            setHasNewNotification(false);
          }
        } else {
          initializedRef.current = true;
        }
        previousIdsRef.current = unreadIds;
        if (unreadIds.length === 0) {
          setHasNewNotification(false);
        }
        setNotifications(unread);
        broadcastUnreadCount(unread.length);
      }
    } catch (error) {
      if (isMountedRef.current) {
        console.error('Error loading notifications', error);
      }
    }
  }, [persistDismissedNotifications, broadcastUnreadCount]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const stored = window.localStorage.getItem(DISMISSED_STORAGE_KEY);
    if (!stored) {
      return;
    }
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        dismissedNotificationsRef.current = new Set(parsed);
      }
    } catch {
      dismissedNotificationsRef.current = new Set();
      persistDismissedNotifications();
    }
  }, [persistDismissedNotifications]);

  useEffect(() => {
    isMountedRef.current = true;
    loadNotifications();
    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        loadNotifications();
      }
    }, 15000);
    return () => {
      isMountedRef.current = false;
      window.clearInterval(intervalId);
    };
  }, [loadNotifications]);

  const formatOrderType = (value: string) => {
    if (!value) {
      return 'Order';
    }
    return value
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  };

  const formatTime = (value: string) => {
    const date = value ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) {
      return '--:--';
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const notificationBadgeValue =
    notifications.length > 9 ? '9+' : notifications.length.toString();

  const handleMarkAllAsRead = useCallback(() => {
    if (notifications.length === 0) {
      return;
    }
    notifications.forEach((notification) => {
      dismissedNotificationsRef.current.add(notification.id);
    });
    setNotifications([]);
    setHasNewNotification(false);
    previousIdsRef.current = [];
    broadcastUnreadCount(0);
    persistDismissedNotifications();
  }, [notifications, persistDismissedNotifications, broadcastUnreadCount]);

  const handleDismissNotification = useCallback((id: string) => {
    dismissedNotificationsRef.current.add(id);
    setNotifications((previous) => {
      const next = previous.filter((notification) => notification.id !== id);
      previousIdsRef.current = previousIdsRef.current.filter((previousId) => previousId !== id);
      if (next.length === 0) {
        setHasNewNotification(false);
      }
      broadcastUnreadCount(next.length);
      return next;
    });
    persistDismissedNotifications();
  }, [persistDismissedNotifications, broadcastUnreadCount]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const handleOrdersOpened = () => {
      handleMarkAllAsRead();
    };
    window.addEventListener('admin-orders-opened', handleOrdersOpened);
    return () => {
      window.removeEventListener('admin-orders-opened', handleOrdersOpened);
    };
  }, [handleMarkAllAsRead]);

  return (
    <header className="border-b-2 border-gray-200 bg-white sticky top-0 z-10 shadow-sm">
      <div className="flex items-center justify-end px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center gap-1 sm:gap-2">
          <DropdownMenu
            open={notificationMenuOpen}
            onOpenChange={(open) => {
              setNotificationMenuOpen(open);
              if (open) {
                setHasNewNotification(false);
                loadNotifications();
              }
            }}
          >
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={`relative h-9 w-9 hover:bg-gray-100 rounded-lg transition-all ${
                  hasNewNotification ? 'animate-pulse' : ''
                }`}
                style={hasNewNotification ? { color: '#7d853a' } : {}}
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <Badge
                    className="absolute -top-1 -right-1 flex h-5 min-w-[1.25rem] items-center justify-center px-1 text-xs text-white font-bold border-2 border-white shadow-md"
                    style={{ backgroundColor: '#7d853a' }}
                  >
                    {notificationBadgeValue}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 sm:w-96 rounded-2xl border-2 border-gray-200 shadow-xl">
              <DropdownMenuLabel className="flex items-center justify-between px-4 py-3">
                <span className="text-base font-bold text-gray-900">Notifications</span>
                {notifications.length > 0 ? (
                  <Badge 
                    className="text-xs font-bold px-2 py-1 text-white"
                    style={{ backgroundColor: '#7d853a' }}
                  >
                    {notifications.length}
                  </Badge>
                ) : null}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-gray-200" />
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Bell className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-500">No new orders</p>
                    <p className="text-xs text-gray-400 mt-1">You're all caught up!</p>
                  </div>
                ) : (
                  notifications.map((notification, index) => (
                    <div
                      key={notification.id}
                      className={`px-4 py-3 hover:bg-gray-50 transition-colors ${
                        index !== notifications.length - 1 ? 'border-b border-gray-100' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-gray-900">
                              Order #{notification.id.slice(-6).toUpperCase()}
                            </span>
                            <Badge 
                              variant="outline" 
                              className="text-xs font-semibold border-gray-300 text-gray-700"
                            >
                              {formatTime(notification.createdAt)}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-700 font-medium">
                            {notification.customerName}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <span>{formatOrderType(notification.orderType)}</span>
                            <span>•</span>
                            <span className="font-bold" style={{ color: '#7d853a' }}>
                              ₹{notification.total.toFixed(0)}
                            </span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg flex-shrink-0"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            handleDismissNotification(notification.id);
                          }}
                          aria-label="Dismiss notification"
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
              {notifications.length > 0 && (
                <>
                  <DropdownMenuSeparator className="bg-gray-200" />
                  <div className="p-2 space-y-1">
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        handleMarkAllAsRead();
                      }}
                      className="cursor-pointer hover:bg-gray-100 rounded-lg font-semibold text-gray-700"
                    >
                      Mark all as read
                    </DropdownMenuItem>
                  </div>
                </>
              )}
              <DropdownMenuSeparator className="bg-gray-200" />
              <div className="p-2">
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault();
                    router.push('/admin/orders');
                  }}
                  className="cursor-pointer rounded-lg font-bold text-white justify-center"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  View all orders
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <User size={18} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 hover:bg-[#f4f5e7] hover:text-red-600 rounded-lg transition-colors"
            onClick={() => {
              if (typeof window !== 'undefined') {
                localStorage.removeItem('adminToken');
                localStorage.removeItem('adminTokenExpiresAt');
                localStorage.removeItem('adminData');
                localStorage.removeItem('adminLoggedIn');
                window.dispatchEvent(new Event('admin-login-change'));
                router.replace('/admin/login');
              }
            }}
          >
            <LogOut size={18} />
          </Button>
        </div>
      </div>
    </header>
  );
}
