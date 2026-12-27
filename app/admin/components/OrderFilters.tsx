'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface OrderFiltersProps {
  statusFilter: string;
  onStatusChange: (value: string) => void;
  dateFilter: string;
  onDateChange: (value: string) => void;
  onClearFilters: () => void;
}

export function OrderFilters({
  statusFilter,
  onStatusChange,
  dateFilter,
  onDateChange,
  onClearFilters,
}: OrderFiltersProps) {
  const getStatusLabel = (value: string) => {
    switch (value) {
      case 'all':
        return 'All Orders';
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'preparing':
        return 'Preparing';
      case 'ready':
        return 'Ready';
      case 'completed':
        return 'Completed';
      default:
        return 'Filter by Status';
    }
  };

  const getDateLabel = (value: string) => {
    switch (value) {
      case 'all':
        return 'All Dates';
      case 'today':
        return 'Today';
      case 'week':
        return 'This Week';
      case 'month':
        return 'This Month';
      default:
        return 'Date Range';
    }
  };

  return (
    <div className="flex gap-3 sm:gap-4 flex-wrap items-center">
      {/* Status Filter */}
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-bold text-gray-700 mb-2">
          Order Status
        </label>
        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full h-10 border-2 border-gray-200 rounded-xl hover:border-gray-300 transition-all font-semibold">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-2 border-gray-200">
            <SelectItem value="all" className="font-semibold">All Orders</SelectItem>
            <SelectItem value="pending" className="font-semibold">Pending</SelectItem>
            <SelectItem value="confirmed" className="font-semibold">Confirmed</SelectItem>
            <SelectItem value="preparing" className="font-semibold">Preparing</SelectItem>
            <SelectItem value="ready" className="font-semibold">Ready</SelectItem>
            <SelectItem value="completed" className="font-semibold">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Date Filter */}
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-bold text-gray-700 mb-2">
          Date Range
        </label>
        <Select value={dateFilter} onValueChange={onDateChange}>
          <SelectTrigger className="w-full h-10 border-2 border-gray-200 rounded-xl hover:border-gray-300 transition-all font-semibold">
            <SelectValue placeholder="Date Range" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-2 border-gray-200">
            <SelectItem value="all" className="font-semibold">All Dates</SelectItem>
            <SelectItem value="today" className="font-semibold">Today</SelectItem>
            <SelectItem value="week" className="font-semibold">This Week</SelectItem>
            <SelectItem value="month" className="font-semibold">This Month</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters Button */}
      <div className="flex-shrink-0 w-full sm:w-auto self-end">
        <Button 
          variant="outline" 
          onClick={onClearFilters} 
          className="w-full sm:w-auto h-10 border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-xl transition-all"
        >
          Clear Filters
        </Button>
      </div>
    </div>
  );
}
