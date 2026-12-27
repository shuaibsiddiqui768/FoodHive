'use client';

import { TableList } from '../components/TableList';

export default function ManageTable() {
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="relative">
          {/* Header Content */}
          <div className="relative bg-white rounded-2xl border-2 border-gray-200 shadow-lg p-6 sm:p-8">
            <div className="mb-4">
              {/* Title and Description */}
              <div>
                <h1 
                  className="text-2xl sm:text-4xl font-bold tracking-tight mb-2"
                  style={{ color: '#7d853a' }}
                >
                  Manage Tables
                </h1>
                <p className="text-gray-600 text-sm sm:text-base font-medium">
                  Configure and manage restaurant tables with real-time updates
                </p>
              </div>
            </div>

            {/* Stats or Info Pills */}
            <div className="flex flex-wrap gap-2 mt-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                <div 
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: '#7d853a' }}
                ></div>
                <span className="text-xs font-semibold text-gray-700">Live Updates</span>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: '#7d853a' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="text-xs font-semibold text-gray-700">Auto-refresh: 3s</span>
              </div>
            </div>
          </div>
        </div>

        {/* Table List Section */}
        <div className="transform transition-all duration-200">
          <TableList refreshIntervalMs={3000} />
        </div>
      </div>
    </div>
  );
}
