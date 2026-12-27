'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import FoodMenu from '@/components/FoodMenu';
import { FoodItem, mongoFoodToFoodItem, MongoFoodItem } from '@/lib/data';

interface MenuPageClientProps {
  initialFoodItems: FoodItem[];
}

export default function MenuPageClient({ initialFoodItems }: MenuPageClientProps) {
  const [foodItems, setFoodItems] = useState<FoodItem[]>(initialFoodItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const searchParams = useSearchParams();
  const searchQuery = searchParams?.get('search')?.trim() ?? '';

  const fetchFoodItems = async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      const queryString = query ? `?search=${encodeURIComponent(query)}` : '';
      const response = await fetch(`/api/food${queryString}`);
      const data = await response.json();

      if (data.success && data.data) {
        const transformedItems = data.data.map((mongoFood: MongoFoodItem) =>
          mongoFoodToFoodItem(mongoFood)
        );
        const availableItems = transformedItems.filter((item: FoodItem) => item.is_available);
        setFoodItems(availableItems);
      } else {
        setError('Failed to load menu items. Please try again later.');
      }
    } catch (error) {
      setError('Failed to load menu items. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery || refreshTrigger > 0) {
      fetchFoodItems(searchQuery);
    }
  }, [searchQuery, refreshTrigger]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const bc = new BroadcastChannel('food-menu-updates');
      bc.onmessage = (event) => {
        if (event.data.type === 'refresh') {
          setRefreshTrigger(prev => prev + 1);
        }
      };
      return () => bc.close();
    }
  }, []);

  return (
    <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8">
      <Link href="/" className="flex items-center text-[#a6ba3f] hover:text-[#7d853a] mb-6 font-semibold">
        <ArrowLeft className="h-5 w-5 mr-2" />
        Back
      </Link>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#7d853a]"></div>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-20 px-4">
          <div className="text-center">
            <p className="text-red-600 text-lg font-semibold mb-4">{error}</p>
            <button
              onClick={() => fetchFoodItems(searchQuery)}
              className="bg-[#7d853a] text-white px-6 py-2 rounded-lg hover:bg-[#6b7230] transition"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <FoodMenu items={foodItems} />
      )}
    </div>
  );
}
