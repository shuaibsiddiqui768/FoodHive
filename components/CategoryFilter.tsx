'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Category, ApiCategory, apiCategoryToCategory } from '@/lib/data';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Sparkles, UtensilsCrossed } from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

const DEFAULT_CATEGORY_IMAGE = 'https://images.pexels.com/photos/1410235/pexels-photo-1410235.jpeg?auto=compress&cs=tinysrgb&w=400';

export default function CategoryFilter({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const allCategory: Category = {
    id: '1',
    name: 'All',
    slug: 'all',
    icon: 'UtensilsCrossed',
    display_order: 0,
    created_at: new Date().toISOString(),
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/categories', { cache: 'no-store' });
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();

        const apiCategories: ApiCategory[] = data.data || [];
        const transformedCategories: Category[] = [allCategory];

        apiCategories.forEach((apiCat) => {
          const transformed = apiCategoryToCategory(apiCat);
          if (transformed) {
            transformedCategories.push(transformed);
          }
        });

        setCategories(transformedCategories);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories([allCategory]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();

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
  }, []);

  const scrollByAmount = (dir: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.8;
    el.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' });
  };

  return (
    <div className="bg-white border-b border-gray-200 top-16 sm:top-20 z-40">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* Header Section */}
        <div className="flex flex-col items-center mb-8 sm:mb-10 animate-fade-in-down">
          <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
            <h2
              className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight"
              style={{ color: '#7d853a' }}
            >
              Browse by Category
            </h2>
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
          </div>
          <p className="text-gray-600 text-xs sm:text-sm lg:text-base font-medium">Discover your favorite dishes</p>
          <div className="h-1 w-20 sm:w-24 rounded-full mt-3 sm:mt-4" style={{ backgroundColor: '#a6ba3f' }} />
        </div>

        {/* Slider Wrapper */}
        <div className="relative group">
          {/* Left Navigation Button - Desktop */}
          <button
            onClick={() => scrollByAmount('left')}
            className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 items-center justify-center w-12 h-12 rounded-full bg-white shadow-lg hover:shadow-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-300 hover:scale-110 group-hover:translate-x-0 opacity-0 group-hover:opacity-100"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-6 w-6 text-gray-600" />
          </button>

          {/* Right Navigation Button - Desktop */}
          <button
            onClick={() => scrollByAmount('right')}
            className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 items-center justify-center w-12 h-12 rounded-full bg-white shadow-lg hover:shadow-xl border-2 border-gray-200 hover:border-gray-300 transition-all duration-300 hover:scale-110 group-hover:translate-x-0 opacity-0 group-hover:opacity-100"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-6 w-6 text-gray-600" />
          </button>

          {/* Scrollable Container */}
          <div
            ref={scrollContainerRef}
            className={cn(
              'flex gap-3 sm:gap-6 md:gap-8 overflow-x-auto scroll-smooth',
              'py-6 px-2',
              'min-h-[180px] sm:min-h-[200px]',
              'scrollbar-hide [scrollbar-width:none] [ms-overflow-style:none] [&::-webkit-scrollbar]:hidden',
              'snap-x snap-mandatory'
            )}
          >
            {categories.map((category, index) => {
              const isSelected = selectedCategory === category.slug;
              const imageUrl = category.image || DEFAULT_CATEGORY_IMAGE;

              return (
                <button
                  key={category.id}
                  onClick={() => onSelectCategory(category.slug)}
                  className={cn(
                    'flex flex-col items-center gap-3 flex-shrink-0 transition-all duration-500 group/item',
                    'snap-start',
                    'p-3 rounded-3xl',
                    'animate-slide-in-up'
                  )}
                  style={{
                    width: 'clamp(110px, 28vw, 150px)',
                    animationDelay: `${index * 0.1}s`,
                  }}
                >
                  {/* Image/Icon Container */}
                  <div className="relative">
                    <div
                      className={cn(
                        'relative h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28 rounded-full overflow-hidden flex-shrink-0 shadow-md transition-all duration-300 flex items-center justify-center',
                        isSelected ? 'shadow-lg scale-105 ring-4' : 'ring-0 hover:shadow-lg'
                      )}
                      style={isSelected ? { '--tw-ring-color': '#7d853a' } as React.CSSProperties : {}}
                    >
                      {category.slug === 'all' ? (
                        <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7d853a 0%, #a6ba3f 100%)' }}>
                          <UtensilsCrossed className="h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 text-white drop-shadow-lg" />
                        </div>
                      ) : (
                        <img
                          src={imageUrl}
                          alt={category.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {isSelected && (
                        <div
                          className="absolute inset-0 rounded-full ring-4"
                          style={{ '--tw-ring-color': '#a6ba3f' } as React.CSSProperties}
                        />
                      )}
                    </div>
                  </div>

                  {/* Category Name */}
                  <div className="flex flex-col items-center gap-1">
                    <span
                      className={cn(
                        'text-sm sm:text-base font-bold text-center transition-all duration-300 whitespace-nowrap px-2',
                        isSelected ? 'text-gray-900' : 'text-gray-700'
                      )}
                    >
                      {category.name}
                    </span>

                    {/* Active Indicator */}
                    {isSelected && (
                      <div className="h-1 w-10 rounded-full animate-expand" style={{ backgroundColor: '#a6ba3f' }} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scroll Navigation for Mobile - Functional */}
        <div className="flex md:hidden justify-center mt-4 sm:mt-6 gap-3 animate-fade-in">
          {/* Left Arrow Button */}
          <button
            onClick={() => scrollByAmount('left')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-gray-200 hover:border-gray-300 active:bg-gray-50 transition-all duration-200 shadow-sm active:scale-95"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
          </button>

          {/* Center Text */}
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full border border-gray-200">
            <span className="text-xs font-semibold text-gray-600">Swipe to explore</span>
          </div>

          {/* Right Arrow Button */}
          <button
            onClick={() => scrollByAmount('right')}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white border-2 border-gray-200 hover:border-gray-300 active:bg-gray-50 transition-all duration-200 shadow-sm active:scale-95"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes expand {
          from {
            width: 0;
          }
          to {
            width: 2.5rem;
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-fade-in-down {
          animation: fade-in-down 0.8s ease-out;
        }

        .animate-slide-in-up {
          animation: slide-in-up 0.6s ease-out both;
        }

        .animate-expand {
          animation: expand 0.4s ease-out;
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </div>
  );
}
