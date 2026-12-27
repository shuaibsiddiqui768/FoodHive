'use client';

import { useState, useEffect, useRef, useCallback, MouseEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, RefreshCw, CheckCircle, User, UtensilsCrossed } from 'lucide-react';

interface AssignedUser {
  _id: string;
  name: string;
  phone: string;
  email?: string;
}

interface Table {
  _id: string;
  tableNumber: number;
  status: string;
  qrCodeUrl: string;
  qrCodeData: string;
  restaurantId?: string;
  createdAt?: string;
  updatedAt?: string;
  assignedUser?: AssignedUser | null;
  currentOrder?: Order | null;
}

interface Order {
  _id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  orderType: string;
  tableNumber: string;
  items: any[];
  total: number;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

interface TableWithOrder extends Table {
  currentOrder?: Order | null;
}

const REFRESH_INTERVAL_MS = 3000;
const MIN_REFRESH_INTERVAL_MS = 1000;
const TABLE_REFRESH_EVENT = 'waiter-table-refresh';

type FetchTablesOptions = {
  showLoading?: boolean;
};

const broadcastWaiterTableRefresh = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(TABLE_REFRESH_EVENT));
  }
};

export default function TablesPage() {
  const [tables, setTables] = useState<TableWithOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const lastSnapshotRef = useRef<string>('');
  const autoRefreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fetchTablesRef = useRef<(() => Promise<void>) | null>(null);
  const persistentOrdersRef = useRef<Record<string, Order | undefined>>({});

  const computeSnapshot = useCallback((tableList: TableWithOrder[]) => {
    return JSON.stringify(
      tableList.map(table => ({
        id: table._id,
        status: table.status,
        orderId: table.currentOrder?._id || null,
      }))
    );
  }, []);

  const fetchTables = useCallback(async ({ showLoading = true }: FetchTablesOptions = {}) => {
    if (showLoading) {
      setLoading(true);
    }

    try {
      const tablesResponse = await fetch('/api/tables');
      const tablesData = await tablesResponse.json();

      if (!tablesData.success) {
        throw new Error('Failed to fetch tables');
      }

      const ordersResponse = await fetch('/api/orders', { cache: 'no-store' });
      const ordersData = await ordersResponse.json();

      const dineInOrders: Order[] = (ordersData.success ? ordersData.data : [])
        .filter((order: Order) => order.orderType === 'dine-in')
        .sort((a: Order, b: Order) => {
          const aTime = new Date(a.updatedAt ?? a.createdAt).getTime();
          const bTime = new Date(b.updatedAt ?? b.createdAt).getTime();
          return bTime - aTime;
        });

      const latestOrderByTableNumber: Partial<Record<string, Order>> = {};
      dineInOrders.forEach((order) => {
        const tableKey = order.tableNumber.toString();
        const existing = latestOrderByTableNumber[tableKey];
        const orderTime = new Date(order.updatedAt ?? order.createdAt).getTime();
        const existingTime = existing ? new Date(existing.updatedAt ?? existing.createdAt).getTime() : -Infinity;

        if (!existing || orderTime >= existingTime) {
          latestOrderByTableNumber[tableKey] = order;
        }
      });

      const tablesWithOrders: TableWithOrder[] = tablesData.data.map((table: Table) => {
        const tableKey = table.tableNumber.toString();
        const persistedOrder = persistentOrdersRef.current[table._id];
        const shouldAttachOrders = table.status !== 'available';

        let currentOrder = shouldAttachOrders
          ? latestOrderByTableNumber[tableKey] ?? table.currentOrder ?? persistedOrder
          : undefined;

        if (shouldAttachOrders && currentOrder) {
          currentOrder = {
            ...persistedOrder,
            ...table.currentOrder,
            ...currentOrder,
          };
          persistentOrdersRef.current[table._id] = currentOrder;
        } else {
          delete persistentOrdersRef.current[table._id];
        }

        if (currentOrder && currentOrder.status === 'closed') {
          delete persistentOrdersRef.current[table._id];
          currentOrder = undefined;
        }

        const derivedStatus = currentOrder || table.assignedUser ? 'occupied' : table.status;

        return { ...table, status: derivedStatus, currentOrder };
      });

      const snapshot = computeSnapshot(tablesWithOrders);
      let shouldBroadcast = false;
      if (snapshot !== lastSnapshotRef.current) {
        setTables(tablesWithOrders);
        lastSnapshotRef.current = snapshot;
        shouldBroadcast = true;
      }
      setLastRefresh(new Date());
      if (shouldBroadcast) {
        broadcastWaiterTableRefresh();
      }
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, [computeSnapshot]);

  useEffect(() => {
    fetchTables({ showLoading: true });
  }, [fetchTables]);

  useEffect(() => {
    fetchTablesRef.current = () => fetchTables({ showLoading: false });

    return () => {
      fetchTablesRef.current = null;
    };
  }, [fetchTables]);

  useEffect(() => {
    if (!fetchTablesRef.current) {
      return undefined;
    }

    const scheduleNextRefresh = (delay: number) => {
      if (autoRefreshTimeoutRef.current) {
        clearTimeout(autoRefreshTimeoutRef.current);
      }

      autoRefreshTimeoutRef.current = setTimeout(async () => {
        try {
          await fetchTablesRef.current?.();
        } catch (error) {
          console.error('Failed to refresh tables automatically:', error);
        } finally {
          scheduleNextRefresh(Math.max(REFRESH_INTERVAL_MS, MIN_REFRESH_INTERVAL_MS));
        }
      }, Math.max(delay, MIN_REFRESH_INTERVAL_MS));
    };

    scheduleNextRefresh(REFRESH_INTERVAL_MS);

    return () => {
      if (autoRefreshTimeoutRef.current) {
        clearTimeout(autoRefreshTimeoutRef.current);
        autoRefreshTimeoutRef.current = null;
      }
    };
  }, [fetchTables]);

  const handleManualRefresh = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setRefreshing(true);
    await fetchTables();
    setRefreshing(false);
  };

  const updateTableStatus = async (tableInfo: TableWithOrder, status: string) => {
    try {
      setErrorMessage('');
      setSuccessMessage('');

      const response = await fetch('/api/tables', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tableId: tableInfo._id, status }),
      });

      const data = await response.json();
      if (data.success) {
        setTables(prevTables => prevTables.map(table => {
          if (table._id !== tableInfo._id) {
            return table;
          }

          const nextCurrentOrder = status === 'available' ? undefined : (data.data.currentOrder ?? table.currentOrder);
          const nextAssignedUser = status === 'available' ? undefined : (data.data.assignedUser ?? table.assignedUser);

          if (status === 'available') {
            delete persistentOrdersRef.current[tableInfo._id];
          }

          return {
            ...table,
            ...data.data,
            currentOrder: nextCurrentOrder,
            assignedUser: nextAssignedUser,
          };
        }));
        
        const statusText = status === 'available' ? 'marked as available' : 'updated';
        setSuccessMessage(`Table ${tableInfo.tableNumber} ${statusText}`);

        if (status === 'available' && tableInfo.currentOrder) {
          try {
            await fetch(`/api/orders/${tableInfo.currentOrder._id}`, {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ status: 'completed' }),
            });
          } catch (orderError) {
            console.error('Failed to update order status:', orderError);
          }
        }
        
        await fetchTables();

        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setErrorMessage(data.message || 'Failed to update table');
        setTimeout(() => setErrorMessage(''), 3000);
      }
    } catch (error) {
      console.error('Failed to update table status:', error);
      setErrorMessage('Failed to update table status');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: '#7d853a' }}
            >
              <UtensilsCrossed size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tables Management</h1>
              <p className="text-sm text-gray-500">Monitor and manage restaurant tables</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
          <div className="flex items-center justify-center gap-3">
            <RefreshCw className="animate-spin text-gray-400" size={20} />
            <p className="text-gray-600">Loading tables...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: '#7d853a' }}
            >
              <UtensilsCrossed size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tables Management</h1>
              <p className="text-sm text-gray-500">Monitor and manage restaurant tables</p>
              <p className="text-xs text-gray-400 mt-1">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </p>
            </div>
          </div>
          <Button
            onClick={handleManualRefresh}
            variant="outline"
            size="sm"
            disabled={refreshing}
            className="gap-2 rounded-lg border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
            title="Refresh tables"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {/* Toasts */}
      {successMessage && (
        <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle size={20} className="text-emerald-600 flex-shrink-0" />
          <p className="text-emerald-800 font-medium">{successMessage}</p>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
          <p className="text-red-800 font-medium">{errorMessage}</p>
        </div>
      )}

      {/* Tables grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tables.map((table) => (
          <Card key={table._id} className="border-2 border-gray-200 hover:shadow-md transition-all bg-white rounded-xl">
            <CardHeader className="border-b border-gray-100">
              <CardTitle className="flex items-center justify-between text-gray-900">
                <span className="text-lg font-bold">Table {table.tableNumber}</span>
                <Badge
                  className={
                    table.status === 'available'
                      ? 'bg-emerald-100 text-emerald-700 border-0 font-semibold'
                      : table.status === 'reserved'
                      ? 'bg-amber-100 text-amber-700 border-0 font-semibold'
                      : 'bg-pink-100 text-[#6b7230] border-0 font-semibold'
                  }
                >
                  {table.status.charAt(0).toUpperCase() + table.status.slice(1)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {table.assignedUser && (
                  <div className="p-3 bg-blue-50 rounded-lg border-2 border-blue-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-md bg-blue-500 flex items-center justify-center">
                        <User size={14} className="text-white" />
                      </div>
                      <span className="text-sm font-bold text-blue-900">Assigned Guest</span>
                    </div>
                    <div className="text-sm text-gray-700 space-y-1">
                      <p><span className="text-gray-500">Name:</span> <span className="font-medium">{table.assignedUser.name}</span></p>
                      {table.assignedUser.phone && (
                        <p><span className="text-gray-500">Phone:</span> <span className="font-medium">{table.assignedUser.phone}</span></p>
                      )}
                      {table.assignedUser.email && (
                        <p><span className="text-gray-500">Email:</span> <span className="font-medium">{table.assignedUser.email}</span></p>
                      )}
                    </div>
                  </div>
                )}

                {table.currentOrder && (
                  <div className="p-3 bg-purple-50 rounded-lg border-2 border-purple-100">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-md bg-purple-500 flex items-center justify-center">
                        <Users size={14} className="text-white" />
                      </div>
                      <span className="text-sm font-bold text-purple-900">Current Order</span>
                    </div>
                    <div className="text-sm text-gray-700 space-y-1">
                      <p><span className="text-gray-500">Customer:</span> <span className="font-medium">{table.currentOrder.customerName}</span></p>
                      <p><span className="text-gray-500">Phone:</span> <span className="font-medium">{table.currentOrder.customerPhone}</span></p>
                      {table.currentOrder.customerEmail && (
                        <p><span className="text-gray-500">Email:</span> <span className="font-medium">{table.currentOrder.customerEmail}</span></p>
                      )}
                      <div className="pt-2 mt-2 border-t border-purple-200">
                        <p className="font-bold" style={{ color: '#7d853a' }}>Total: ₹{table.currentOrder.total}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className="bg-purple-200 text-purple-800 border-0 text-xs font-semibold">
                            {table.currentOrder.status}
                          </Badge>
                          <span className="text-xs text-gray-500">{table.currentOrder.items.length} items</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {!table.currentOrder && table.status === 'available' && (
                  <div className="p-3 bg-gray-50 rounded-lg border-2 border-gray-100 text-center">
                    <p className="text-sm text-gray-500">No active order</p>
                  </div>
                )}

                <div className="flex gap-2 mt-4 flex-wrap">
                  {table.status === 'occupied' && (
                    <Button
                      size="sm"
                      onClick={() => updateTableStatus(table, 'available')}
                      title="Mark table as available when customer leaves"
                      className="flex-1 rounded-lg text-white font-semibold shadow-md"
                      style={{ backgroundColor: '#7d853a' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                    >
                      Mark Available
                    </Button>
                  )}
                  {table.status === 'reserved' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateTableStatus(table, 'available')}
                      className="flex-1 rounded-lg border-2 border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 font-semibold"
                    >
                      Cancel Reservation
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
