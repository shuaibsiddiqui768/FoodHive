'use client';

import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { Category, FoodItem, ApiCategory, apiCategoryToCategory } from '@/lib/data';
import Banner from './Banner';
import CategoryFilter from './CategoryFilter';
import FoodMenu from './FoodMenu';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

interface HomePageClientProps {
  initialFoodItems: FoodItem[];
  initialCategories?: Category[];
  initialBanners?: string[];
}

export default function HomePageClient({
  initialFoodItems,
  initialCategories,
  initialBanners,
}: HomePageClientProps) {
  const [foodItems, setFoodItems] = useState<FoodItem[]>(initialFoodItems);
  const [categories, setCategories] = useState<Category[]>(initialCategories || []);
  const [filteredItems, setFilteredItems] = useState<FoodItem[]>(initialFoodItems);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/categories', { cache: 'no-store' });
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        
        const apiCategories: ApiCategory[] = data.data || [];
        const transformedCategories: Category[] = [
          {
            id: '1',
            name: 'All',
            slug: 'all',
            icon: 'UtensilsCrossed',
            display_order: 0,
            created_at: new Date().toISOString(),
          }
        ];
        
        apiCategories.forEach((apiCat) => {
          const transformed = apiCategoryToCategory(apiCat);
          if (transformed) {
            transformedCategories.push(transformed);
          }
        });
        
        setCategories(transformedCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };

    if (!initialCategories || initialCategories.length === 0) {
      fetchCategories();
    }

    if (typeof window !== 'undefined') {
      const bc = new BroadcastChannel('category-updates');
      bc.onmessage = (event) => {
        if (event.data.type === 'refresh') {
          fetchCategories();
        }
      };

      return () => {
        bc.close();
      };
    }
  }, [initialCategories]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'adminOrderStatusBroadcast' && event.newValue) {
        try {
          const data = JSON.parse(event.newValue);
          const statusEmojis: Record<string, string> = {
            confirmed: '✅',
            preparing: '👨‍🍳',
            ready: '📦',
            completed: '🎉',
            cancelled: '❌',
          };
          
          const statusTexts: Record<string, string> = {
            confirmed: 'Order Confirmed',
            preparing: 'Preparing Your Order',
            ready: 'Order Ready for Pickup',
            completed: 'Order Completed',
            cancelled: 'Order Cancelled',
          };

          const emoji = statusEmojis[data.status] || '📝';
          const statusText = statusTexts[data.status] || 'Order Updated';

          toast.success(
            <div>
              <p className="font-bold">{emoji} {statusText}</p>
              <p className="text-sm">Order #{data.orderId?.slice(-6).toUpperCase()} status updated</p>
            </div>,
            {
              autoClose: 5000,
            }
          );
        } catch (error) {
          console.error('Error parsing order status data:', error);
        }
      }

      if (event.key === 'adminEstimatedTimeBroadcast' && event.newValue) {
        try {
          const data = JSON.parse(event.newValue);
          toast.info(
            <div>
              <p className="font-bold">⏱️ Estimated Time Updated</p>
              <p className="text-sm">Order #{data.orderId?.slice(-6).toUpperCase()} estimated time: {data.estimatedTime} minutes</p>
            </div>,
            {
              autoClose: 4000,
            }
          );
        } catch (error) {
          console.error('Error parsing estimated time data:', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const filterItems = useCallback(() => {
    let filtered = [...foodItems];

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((item) => slugify(item.category_id) === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query)
      );
    }

    setFilteredItems(filtered);
  }, [foodItems, selectedCategory, searchQuery]);

  useEffect(() => {
    filterItems();
  }, [filterItems]);

  const handleViewMenu = () => {
    const menuSection = document.querySelector('[data-section="menu"]');
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
  };

  return (
    <>
      <Banner onOrderClick={() => {}} onViewMenuClick={handleViewMenu} initialBanners={initialBanners} />
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={handleCategorySelect}
      />
      <div data-section="menu">
        <FoodMenu items={filteredItems} />
      </div>
    </>
  );
}
