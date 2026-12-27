'use client';

import { useState } from 'react';
import { FoodForm } from '../components/FoodForm';
import { FoodTable } from '../components/FoodTable';

export default function ManageFood() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleFoodAdded = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="relative">
          <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6 sm:p-8">
            <div className="mb-4">
              {/* Title and Description */}
              <div>
                <h1 
                  className="text-2xl sm:text-4xl font-bold tracking-tight mb-2"
                  style={{ color: '#7d853a' }}
                >
                  Manage Food
                </h1>
                <p className="text-gray-600 text-sm sm:text-base font-medium">
                  Add, edit, and delete food items from your menu
                </p>
              </div>
            </div>

            {/* Info Pills */}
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span className="text-xs font-semibold text-gray-700">Quick Edit</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Form Section */}
          <div className="lg:col-span-1">
            <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-5 sm:p-6">
              <div className="mb-4 pb-4 border-b-2 border-gray-200">
                <div className="flex items-center gap-2 mb-2">
                  <svg 
                    className="w-5 h-5" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    style={{ color: '#7d853a' }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <h2 className="text-lg font-bold text-gray-900">
                    Add / Edit Food
                  </h2>
                </div>
                <p className="text-xs text-gray-500 font-medium ml-7">Create or update menu items</p>
              </div>
              <FoodForm onFoodAdded={handleFoodAdded} />
            </div>
          </div>

          {/* Table Section */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-5 sm:p-6">
              <div className="mb-4 pb-4 border-b-2 border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg 
                    className="w-5 h-5" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    style={{ color: '#7d853a' }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                  <h2 className="text-lg font-bold text-gray-900">
                    Food Items
                  </h2>
                </div>
                <span className="text-[10px] sm:text-xs text-gray-500 font-medium bg-gray-50 px-2 py-1 rounded-lg border border-gray-200">
                  Auto-refreshes
                </span>
              </div>
              <div className="transform transition-all duration-200">
                <FoodTable refreshTrigger={refreshKey} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
