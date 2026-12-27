'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Table2, UtensilsCrossed, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SidebarProps {
  readyCount: number;
  tableCount: number;
  onOrdersViewed: () => void;
  onTablesViewed: () => void;
}

export function Sidebar({ readyCount, tableCount, onOrdersViewed, onTablesViewed }: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { href: '/waiters/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/waiters/tables', label: 'Tables', icon: Table2 },
    { href: '/waiters/orders', label: 'Orders', icon: ShoppingCart },
    { href: '/waiters/menu', label: 'Menu', icon: UtensilsCrossed },
  ];

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleLinkClick = (href: string) => {
    if (href === '/waiters/orders') {
      onOrdersViewed();
    }
    if (href === '/waiters/tables') {
      onTablesViewed();
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const ordersBadgeValue = readyCount > 9 ? '9+' : readyCount.toString();
  const tablesBadgeValue = tableCount > 9 ? '9+' : tableCount.toString();

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        className="fixed top-3 left-3 z-50 md:hidden h-10 w-10 rounded-xl border-2 border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:border-gray-300 shadow-sm"
      >
        <Menu size={20} />
      </Button>

      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'bg-white border-r-2 border-gray-200 p-5 z-50 transition-all duration-300 ease-in-out',
          'fixed md:sticky top-0 h-screen',
          isOpen ? 'left-0 shadow-xl' : '-left-full md:left-0',
          'w-64 md:w-64 flex-shrink-0'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
              style={{ backgroundColor: '#7d853a' }}
            >
              <UtensilsCrossed size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                FoodHive
              </h1>
              <p className="text-xs text-gray-500">Waiter Panel</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="md:hidden h-8 w-8 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} />
          </Button>
        </div>

        {/* Navigation Label */}
        <div className="px-3 mb-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Navigation</p>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5">
          {links.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => handleLinkClick(href)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-sm group',
                  isActive
                    ? 'text-white font-semibold shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
                style={isActive ? { backgroundColor: '#7d853a' } : undefined}
              >
                <div 
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                    isActive 
                      ? 'bg-white/20' 
                      : 'bg-gray-100 group-hover:bg-gray-200'
                  )}
                >
                  <Icon 
                    size={16} 
                    className={cn(
                      isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'
                    )} 
                  />
                </div>
                <span className="flex-1">{label}</span>
                {href === '/waiters/tables' && tableCount > 0 && (
                  <span 
                    className={cn(
                      'inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-xs font-bold shadow-sm',
                      isActive 
                        ? 'bg-white text-[#7d853a]' 
                        : 'text-white'
                    )}
                    style={!isActive ? { backgroundColor: '#7d853a' } : undefined}
                  >
                    {tablesBadgeValue}
                  </span>
                )}
                {href === '/waiters/orders' && readyCount > 0 && (
                  <span 
                    className={cn(
                      'inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-xs font-bold shadow-sm',
                      isActive 
                        ? 'bg-white text-[#7d853a]' 
                        : 'text-white'
                    )}
                    style={!isActive ? { backgroundColor: '#7d853a' } : undefined}
                  >
                    {ordersBadgeValue}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
