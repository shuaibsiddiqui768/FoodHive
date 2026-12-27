'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { IOrder } from '@/models/Order';

interface NewOrderNotificationContextType {
  newOrderModalOpen: boolean;
  currentNewOrder: IOrder | null;
  setNewOrderModalOpen: (open: boolean) => void;
  setCurrentNewOrder: (order: IOrder | null) => void;
  markOrderAsSeen: (orderId: string) => void;
}

const NewOrderNotificationContext = createContext<NewOrderNotificationContextType | undefined>(undefined);

export function NewOrderNotificationProvider({ children }: { children: React.ReactNode }) {
  const [newOrderModalOpen, setNewOrderModalOpen] = useState(false);
  const [currentNewOrder, setCurrentNewOrder] = useState<IOrder | null>(null);

  const markOrderAsSeen = useCallback((orderId: string) => {
    if (currentNewOrder && currentNewOrder._id?.toString() === orderId) {
      setCurrentNewOrder(null);
    }
    setNewOrderModalOpen(false);
  }, [currentNewOrder]);

  useEffect(() => {
    const handleNewOrder = async () => {
      try {
        const response = await fetch('/api/orders', {
          cache: 'no-store' as RequestCache,
        });

        if (!response.ok) {
          throw new Error('Failed to fetch orders');
        }

        const data = await response.json();

        if (data.success) {
          const newOrders = data.data;
          const unseenOrder = newOrders.find((order: IOrder) => !order.isSeen);
          if (unseenOrder && !newOrderModalOpen) {
            setCurrentNewOrder(unseenOrder);
            setNewOrderModalOpen(true);
          }
        }
      } catch (error) {
        console.error('Error fetching new orders:', error);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('newOrderPlaced', handleNewOrder);
    }

    const interval = setInterval(() => {
      handleNewOrder();
    }, 5000);

    return () => {
      clearInterval(interval);
      if (typeof window !== 'undefined') {
        window.removeEventListener('newOrderPlaced', handleNewOrder);
      }
    };
  }, [newOrderModalOpen]);

  return (
    <NewOrderNotificationContext.Provider
      value={{
        newOrderModalOpen,
        currentNewOrder,
        setNewOrderModalOpen,
        setCurrentNewOrder,
        markOrderAsSeen,
      }}
    >
      {children}
    </NewOrderNotificationContext.Provider>
  );
}

export function useNewOrderNotification() {
  const context = useContext(NewOrderNotificationContext);
  if (context === undefined) {
    throw new Error('useNewOrderNotification must be used within NewOrderNotificationProvider');
  }
  return context;
}