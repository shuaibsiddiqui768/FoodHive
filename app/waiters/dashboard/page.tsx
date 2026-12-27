'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Table2, ShoppingCart, DollarSign, Clock, CheckCircle } from 'lucide-react';
import { useState } from 'react';

// Dummy data
const stats = [
  { title: 'Active Tables', value: '12', change: '+2 from yesterday', icon: Table2, color: 'bg-blue-50 text-blue-600' },
  { title: 'Pending Orders', value: '8', change: '3 ready to serve', icon: Clock, color: 'bg-amber-50 text-amber-600' },
  { title: 'Completed Orders', value: '45', change: 'Today', icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
  { title: 'Total Revenue', value: '₹12,500', change: '+15% from yesterday', icon: DollarSign, color: 'bg-purple-50 text-purple-600' },
];

const chartData = [
  { name: 'Mon', orders: 12, revenue: 3200 },
  { name: 'Tue', orders: 19, revenue: 4500 },
  { name: 'Wed', orders: 15, revenue: 3800 },
  { name: 'Thu', orders: 25, revenue: 6200 },
  { name: 'Fri', orders: 22, revenue: 5800 },
  { name: 'Sat', orders: 30, revenue: 7500 },
  { name: 'Sun', orders: 18, revenue: 4200 },
];

const tableData = [
  { table: 'Table 1', status: 'Occupied', lastOrder: '5 min ago', waiter: 'John' },
  { table: 'Table 2', status: 'Available', lastOrder: '1 hour ago', waiter: '-' },
  { table: 'Table 3', status: 'Occupied', lastOrder: '2 min ago', waiter: 'Sarah' },
  { table: 'Table 4', status: 'Reserved', lastOrder: '-', waiter: '-' },
  { table: 'Table 5', status: 'Occupied', lastOrder: '8 min ago', waiter: 'Mike' },
];

const recentOrders = [
  { id: '001', table: 'Table 5', status: 'Pending', items: 'Pizza, Salad', time: '2 min ago', priority: 'High' },
  { id: '002', table: 'Table 3', status: 'Ready', items: 'Burger, Fries', time: '5 min ago', priority: 'Medium' },
  { id: '003', table: 'Table 7', status: 'Served', items: 'Pasta, Wine', time: '10 min ago', priority: 'Low' },
  { id: '004', table: 'Table 2', status: 'Pending', items: 'Steak, Soup', time: '1 min ago', priority: 'High' },
];

export default function WaitersDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md"
            style={{ backgroundColor: '#7d853a' }}
          >
            <Table2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Waiters Dashboard
            </h1>
            <p className="text-sm text-gray-500">Manage tables, orders, and service</p>
          </div>
        </div>
      </div>

      {/* Interactive Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card
              key={index}
              className="hover:shadow-md transition-all duration-200 border-2 border-gray-200 bg-white rounded-xl"
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-semibold text-gray-600">{stat.title}</CardTitle>
                <div className={`p-2.5 rounded-lg ${stat.color}`}>
                  <Icon size={18} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders Chart */}
        <Card className="border-2 border-gray-200 bg-white rounded-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-900 font-bold">Weekly Orders</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className={`rounded-lg border-2 transition-all ${
                    selectedPeriod === 'week'
                      ? 'text-white border-transparent'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                  style={selectedPeriod === 'week' ? { backgroundColor: '#7d853a' } : undefined}
                  onClick={() => setSelectedPeriod('week')}
                >
                  Week
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className={`rounded-lg border-2 transition-all ${
                    selectedPeriod === 'month'
                      ? 'text-white border-transparent'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                  style={selectedPeriod === 'month' ? { backgroundColor: '#7d853a' } : undefined}
                  onClick={() => setSelectedPeriod('month')}
                >
                  Month
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: '#e5e7eb' }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: '#e5e7eb' }} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '2px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  labelStyle={{ color: '#374151', fontWeight: 600 }}
                />
                <Bar dataKey="orders" fill="#7d853a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Chart */}
        <Card className="border-2 border-gray-200 bg-white rounded-xl">
          <CardHeader>
            <CardTitle className="text-gray-900 font-bold">Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: '#e5e7eb' }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: '#e5e7eb' }} />
                <Tooltip
                  formatter={(value: any) => [`₹${value}`, 'Revenue']}
                  contentStyle={{ borderRadius: 12, border: '2px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                  labelStyle={{ color: '#374151', fontWeight: 600 }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#7d853a" strokeWidth={3} dot={{ fill: '#7d853a', strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tables Status */}
      <Card className="border-2 border-gray-200 bg-white rounded-xl">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-gray-900 font-bold">Table Status Overview</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tableData.map((table, index) => (
              <div
                key={index}
                className="p-4 border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all bg-gray-50"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900">{table.table}</h3>
                  <Badge
                    className={
                      table.status === 'Available'
                        ? 'bg-emerald-100 text-emerald-700 border-0 font-semibold'
                        : table.status === 'Reserved'
                        ? 'bg-amber-100 text-amber-700 border-0 font-semibold'
                        : 'bg-pink-100 text-[#6b7230] border-0 font-semibold'
                    }
                  >
                    {table.status}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-gray-600">
                    <span className="text-gray-400">Last order:</span> {table.lastOrder}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="text-gray-400">Waiter:</span> {table.waiter}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Orders with Actions */}
      <Card className="border-2 border-gray-200 bg-white rounded-xl">
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-gray-900 font-bold">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between p-4 border-2 border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all bg-gray-50"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span 
                      className="text-xs font-bold px-2 py-0.5 rounded-md text-white"
                      style={{ backgroundColor: '#7d853a' }}
                    >
                      #{order.id}
                    </span>
                    <p className="font-semibold text-gray-900">{order.table}</p>
                    <Badge
                      className={
                        order.priority === 'High'
                          ? 'bg-red-100 text-red-700 border-0 font-semibold text-xs'
                          : order.priority === 'Medium'
                          ? 'bg-amber-100 text-amber-700 border-0 font-semibold text-xs'
                          : 'bg-sky-100 text-sky-700 border-0 font-semibold text-xs'
                      }
                    >
                      {order.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{order.items}</p>
                  <p className="text-xs text-gray-400 mt-1">{order.time}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    className={
                      order.status === 'Pending'
                        ? 'bg-red-100 text-red-700 border-0 font-semibold'
                        : order.status === 'Ready'
                        ? 'bg-amber-100 text-amber-700 border-0 font-semibold'
                        : 'bg-emerald-100 text-emerald-700 border-0 font-semibold'
                    }
                  >
                    {order.status}
                  </Badge>
                  {order.status === 'Pending' && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="rounded-lg border-2 border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-100"
                    >
                      Mark Ready
                    </Button>
                  )}
                  {order.status === 'Ready' && (
                    <Button 
                      size="sm" 
                      className="rounded-lg text-white shadow-md"
                      style={{ backgroundColor: '#7d853a' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                    >
                      Serve
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
