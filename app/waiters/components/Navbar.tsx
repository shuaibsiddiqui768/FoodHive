'use client';

import { Bell, User, LogOut, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { WaiterNotificationItem } from './WaitersLayoutClient';

interface NavbarProps {
  notifications: WaiterNotificationItem[];
  unreadCount: number;
  markAllAsRead: () => void;
  removeNotification: (orderId: string) => void;
}

export function Navbar({ notifications, unreadCount, markAllAsRead, removeNotification }: NavbarProps) {
  const router = useRouter();

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('foodhubWaiter');
      window.dispatchEvent(new Event('waiter-login-change'));
    }
    router.push('/waiters/login');
  };

  const handleOpenChange = (open: boolean) => {
    if (open && unreadCount > 0) {
      markAllAsRead();
    }
  };

  const formatOrderLabel = (notification: WaiterNotificationItem) => {
    if (notification.tableNumber) {
      return `Table ${notification.tableNumber}`;
    }
    if (notification.orderType) {
      return notification.orderType
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    }
    return 'Order ready';
  };

  const formatItemSummary = (items?: { name?: string; quantity?: number }[]) => {
    if (!items || items.length === 0) {
      return undefined;
    }
    const first = items[0];
    const additionalCount = Math.max(items.length - 1, 0);
    const quantity = typeof first?.quantity === 'number' ? first.quantity : Number(first?.quantity ?? 0);
    const name = first?.name || 'Item';
    if (additionalCount === 0) {
      return `${quantity}× ${name}`;
    }
    return `${quantity}× ${name} +${additionalCount} more`;
  };

  const formatReadyTime = (readyAt: number) => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(readyAt));
    } catch {
      return '';
    }
  };

  return (
    <nav className="bg-white border-b-2 border-gray-200 px-4 sm:px-6 py-3 flex justify-between items-center sticky top-0 z-30 shadow-sm">
      {/* Left: Brand */}
      <div className="flex items-center gap-3">
        
        
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <DropdownMenu onOpenChange={handleOpenChange}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={`relative h-10 w-10 rounded-xl border-2 transition-all ${
                unreadCount > 0 
                  ? 'border-pink-200 bg-[#f4f5e7] text-[#7d853a] hover:bg-pink-100' 
                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 hover:border-gray-300'
              }`}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span 
                  className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1 text-xs font-bold text-white shadow-sm"
                  style={{ backgroundColor: '#7d853a' }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-80 rounded-xl border-2 border-gray-200 bg-white shadow-lg overflow-hidden"
          >
            <DropdownMenuLabel className="flex items-center justify-between px-4 py-3 bg-gray-50">
              <div className="flex items-center gap-2">
                <div 
                  className="w-6 h-6 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: '#7d853a' }}
                >
                  <Bell size={12} className="text-white" />
                </div>
                <span className="font-bold text-gray-900">Ready Orders</span>
              </div>
              {notifications.length > 0 && (
                <span 
                  className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: '#7d853a' }}
                >
                  {notifications.length}
                </span>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-200 m-0" />
            <div className="max-h-72 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                    <Bell size={20} className="text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-500">No ready orders</p>
                  <p className="text-xs text-gray-400 mt-1">Orders will appear here when ready</p>
                </div>
              ) : (
                notifications.map((notification) => {
                  const summary = formatItemSummary(notification.items);
                  return (
                    <div
                      key={notification.orderId}
                      className="px-4 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span 
                              className="text-xs font-bold px-2 py-0.5 rounded-md text-white"
                              style={{ backgroundColor: '#7d853a' }}
                            >
                              #{notification.orderId.slice(-6).toUpperCase()}
                            </span>
                            <span className="text-xs text-gray-400">{formatReadyTime(notification.readyAt)}</span>
                          </div>
                          <div className="text-sm font-semibold text-gray-800">
                            {formatOrderLabel(notification)}
                            {notification.customerName && (
                              <span className="font-normal text-gray-500"> • {notification.customerName}</span>
                            )}
                          </div>
                          {summary && (
                            <p className="text-xs text-gray-500 mt-0.5 truncate">{summary}</p>
                          )}
                          {typeof notification.total === 'number' && (
                            <p 
                              className="text-sm font-bold mt-1"
                              style={{ color: '#7d853a' }}
                            >
                              ₹{notification.total.toFixed(0)}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            removeNotification(notification.orderId);
                          }}
                          aria-label="Dismiss notification"
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <DropdownMenuSeparator className="bg-gray-200 m-0" />
            <DropdownMenuItem
              className="cursor-pointer m-2 rounded-lg font-semibold text-white justify-center py-2.5 focus:text-white"
              style={{ backgroundColor: '#7d853a' }}
              onSelect={(event) => {
                event.preventDefault();
                router.push('/waiters/orders');
              }}
            >
              View All Orders
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Profile */}
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100 hover:border-gray-300 transition-all"
          aria-label="Profile"
        >
          <User size={18} />
        </Button>

        {/* Logout */}
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-xl border-2 border-gray-200 bg-gray-50 text-gray-600 hover:bg-red-50 hover:border-red-200 hover:text-red-500 transition-all"
          onClick={handleLogout}
          aria-label="Log out"
        >
          <LogOut size={18} />
        </Button>
      </div>
    </nav>
  );
}
