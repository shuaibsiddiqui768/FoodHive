'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FoodItem, Variant } from '@/lib/data';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Minus } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface FoodMenuProps {
  items: FoodItem[];
}

const ITEMS_PER_PAGE = 12;

export default function FoodMenu({ items }: FoodMenuProps) {
  const { addToCart, cart, updateQuantity, removeFromCart } = useCart();
  const { toast } = useToast();
  const router = useRouter();
  const [selectedItem, setSelectedItem] = useState<FoodItem | null>(null);
  const [visibleCount, setVisibleCount] = useState(Math.min(items.length, ITEMS_PER_PAGE));
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [dialogSelectedVariant, setDialogSelectedVariant] = useState<string>('');

  useEffect(() => {
    setVisibleCount(Math.min(items.length, ITEMS_PER_PAGE));
  }, [items, updateTrigger]);

  // Listen for real-time updates from admin
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const bc = new BroadcastChannel('food-menu-updates');
      bc.onmessage = (event) => {
        if (event.data.type === 'refresh') {
          setUpdateTrigger((prev) => prev + 1);
        }
      };
      return () => bc.close();
    }
  }, []);

  const handleViewMore = () => {
    setVisibleCount((prev) => Math.min(prev + ITEMS_PER_PAGE, items.length));
  };

  const ensureAuthenticated = useCallback(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    const stored = window.localStorage.getItem('foodhubUser');
    if (!stored) {
      toast({
        title: 'Login required',
        description: 'Please log in to add items to your cart.',
        duration: 2000,
      });
      router.push('/login');
      return false;
    }
    return true;
  }, [router, toast]);

  const getSelectedVariant = (itemId: string, itemVariants?: Variant[]): Variant | undefined => {
    if (!itemVariants || itemVariants.length === 0) return undefined;
    const selectedLabel = selectedVariants[itemId];
    if (!selectedLabel) return itemVariants[0];
    return itemVariants.find((v) => v.label === selectedLabel);
  };

  const getPriceForItem = (item: FoodItem): number => {
    if (!item.variants || item.variants.length === 0) {
      return item.price || 0;
    }
    const variant = getSelectedVariant(item.id, item.variants);
    return variant?.price || item.price || 0;
  };

  const getItemQuantity = (itemId: string, variantLabel?: string) => {
    const cartItem = cart.find((item) => {
      if (item.id !== itemId) return false;
      if (!variantLabel) return !item.selectedVariant;
      return item.selectedVariant?.label === variantLabel;
    });
    return cartItem?.quantity || 0;
  };

  const handleAddToCart = (item: FoodItem) => {
    if (!ensureAuthenticated()) {
      return;
    }
    const variant = getSelectedVariant(item.id, item.variants);
    addToCart(item, variant);
    toast({
      title: 'Added to cart',
      description: `${item.name} has been added to your cart`,
      duration: 2000,
    });
  };

  const handleIncreaseQuantity = (item: FoodItem) => {
    const variant = getSelectedVariant(item.id, item.variants);
    const currentQuantity = getItemQuantity(item.id, variant?.label);
    if (currentQuantity === 0) {
      handleAddToCart(item);
      return;
    }
    updateQuantity(item.id, currentQuantity + 1, variant?.label);
  };

  const handleDecreaseQuantity = (item: FoodItem) => {
    const variant = getSelectedVariant(item.id, item.variants);
    const currentQuantity = getItemQuantity(item.id, variant?.label);
    if (currentQuantity <= 0) {
      return;
    }
    if (currentQuantity === 1) {
      removeFromCart(item.id, variant?.label);
      toast({
        title: 'Removed from cart',
        description: `${item.name} has been removed`,
        duration: 2000,
      });
      return;
    }
    updateQuantity(item.id, currentQuantity - 1, variant?.label);
  };

  const visibleItems = items.slice(0, visibleCount);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 sm:py-20 bg-gray-50 rounded-2xl mx-4 border border-gray-200">
        <div className="text-gray-400 text-center">
          <div className="text-5xl sm:text-6xl mb-4">🍽️</div>
          <p className="text-lg sm:text-xl font-semibold mb-2 text-gray-700">No items found</p>
          <p className="text-sm sm:text-base">Try searching for something else</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-12">
      {/* Header Section */}
      <div className="flex flex-col items-center justify-center mb-6 sm:mb-10 gap-2 sm:gap-3">
        <h2
          className="text-2xl sm:text-4xl font-extrabold tracking-tight"
          style={{ color: '#7d853a' }}
        >
          Our Menu
        </h2>
        <Badge
          variant="secondary"
          className="text-xs sm:text-base px-3 sm:px-4 py-1 sm:py-1.5 bg-gray-100 text-gray-700 border border-gray-200"
        >
          {items.length} items available
        </Badge>
      </div>

      {/* Food Items Grid - Mobile: 2 columns, Small: 2 columns, Medium: 3 columns, Large+: 4 columns */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6">
        {visibleItems.map((item) => (
          <Card
            key={item.id}
            className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer border-2 border-gray-200 hover:border-gray-300 rounded-xl sm:rounded-2xl bg-white flex flex-col"
            onClick={() => setSelectedItem(item)}
          >
            {/* Image Section */}
            <div className="relative overflow-hidden h-32 xs:h-40 sm:h-48 md:h-52 lg:h-56 flex-shrink-0">
              <img
                src={
                  item.image_url ||
                  'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800'
                }
                alt={item.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                onError={(e) => {
                  console.log('Food menu image failed to load:', item.name, item.image_url);
                  (e.target as HTMLImageElement).src =
                    'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2264%22%20height%3D%2264%22%20viewBox%3D%220%200%2064%2064%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%2264%22%20height%3D%2264%22%20fill%3D%22%23EEEEEE%22%3E%3C%2Frect%3E%3Ctext%20x%3D%2232%22%20y%3D%2232%22%20dy%3D%22.3em%22%20fill%3D%22%23AAAAAA%22%20font-family%3D%22sans-serif%22%20font-size%3D%2212%22%20text-anchor%3D%22middle%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E';
                }}
              />

              {!item.is_available && (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center">
                  <Badge
                    variant="destructive"
                    className="text-xs sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 font-bold"
                  >
                    Out of Stock
                  </Badge>
                </div>
              )}
            </div>

            {/* Content Section */}
            <CardContent className="p-2.5 sm:p-4 md:p-5 flex-grow flex flex-col">
              <h3 className="font-bold text-sm sm:text-base md:text-lg mb-1 sm:mb-2 line-clamp-1 text-gray-800">
                {item.name}
              </h3>
              {/* Description - Now visible on mobile */}
              <p className="text-xs sm:text-sm text-gray-600 mb-2 sm:mb-3 md:mb-4 line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem]">
                {item.description || 'Delicious food item prepared with fresh ingredients'}
              </p>

              {/* Fixed height container for variant dropdown */}
              <div className="mb-2 sm:mb-3 md:mb-4 min-h-[2.5rem] sm:min-h-[3.5rem]">
                {item.variants && item.variants.length > 0 ? (
                  <>
                    <label className="text-xs font-semibold text-gray-700 block mb-1 sm:mb-1.5">
                      Size
                    </label>
                    <select
                      value={selectedVariants[item.id] || item.variants[0].label}
                      onChange={(e) =>
                        setSelectedVariants((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      className="w-full px-1.5 sm:px-2 py-1 sm:py-1.5 text-xs border border-gray-300 rounded-lg focus:outline-none focus:border-[#7d853a] bg-white"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.variants.map((variant) => (
                        <option key={variant.label} value={variant.label}>
                          {variant.label}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <div className="h-full"></div>
                )}
              </div>

              <div className="flex items-center justify-between mt-auto">
                <span className="text-lg sm:text-xl md:text-2xl font-bold" style={{ color: '#a6ba3f' }}>
                  ₹{getPriceForItem(item).toFixed(0)}
                </span>
              </div>
            </CardContent>

            {/* Footer Section */}
            <CardFooter className="p-2.5 pt-0 sm:p-4 sm:pt-0 md:p-5 md:pt-0 mt-auto">
              {item.is_available ? (
                (() => {
                  const variant = getSelectedVariant(item.id, item.variants);
                  const qty = getItemQuantity(item.id, variant?.label);
                  return qty === 0 ? (
                    <Button
                      onClick={(event) => {
                        event.stopPropagation();
                        handleAddToCart(item);
                      }}
                      className="w-full text-white font-semibold rounded-lg sm:rounded-xl shadow-md hover:shadow-lg transition-all duration-300 h-9 sm:h-10 md:h-11 text-xs sm:text-sm md:text-base"
                      style={{ backgroundColor: '#7d853a' }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#6b7230')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#7d853a')}
                    >
                      <Plus className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                      <span className="hidden xs:inline">Add to Cart</span>
                      <span className="xs:hidden">Add</span>
                    </Button>
                  ) : (
                    <div className="flex items-center justify-between w-full bg-gray-50 rounded-lg sm:rounded-xl px-2 sm:px-3 border-2 border-gray-200 h-9 sm:h-10 md:h-11">
                      <Button
                        variant="ghost"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDecreaseQuantity(item);
                        }}
                        className="text-gray-700 hover:bg-gray-100 rounded-lg h-full px-1 sm:px-2"
                      >
                        <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                      <span className="font-bold text-base sm:text-lg" style={{ color: '#a6ba3f' }}>
                        {qty}
                      </span>
                      <Button
                        variant="ghost"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleIncreaseQuantity(item);
                        }}
                        className="text-gray-700 hover:bg-gray-100 rounded-lg h-full px-1 sm:px-2"
                      >
                        <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </div>
                  );
                })()
              ) : (
                <Button
                  disabled
                  className="w-full rounded-lg sm:rounded-xl h-9 sm:h-10 md:h-11 text-xs sm:text-sm"
                  onClick={(event) => event.stopPropagation()}
                >
                  Out of Stock
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* View More Button */}
      {visibleCount < items.length && (
        <div className="mt-8 sm:mt-10 flex justify-center">
          <Button
            variant="outline"
            onClick={handleViewMore}
            className="px-6 sm:px-8 text-sm sm:text-base font-semibold border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 rounded-xl transition-all duration-300 h-10 sm:h-11"
          >
            View More Items
          </Button>
        </div>
      )}

      {/* Detail Dialog */}
      <Dialog
        open={!!selectedItem}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedItem(null);
            setDialogSelectedVariant('');
          }
        }}
      >
        <DialogContent className="max-w-2xl rounded-2xl border-2 border-gray-200 max-h-[90vh] overflow-y-auto">
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl sm:text-2xl font-bold" style={{ color: '#7d853a' }}>
                  {selectedItem.name}
                </DialogTitle>
                <DialogDescription className="text-sm sm:text-base text-gray-600">
                  View the full food details and manage quantity before adding to your cart.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <img
                  src={
                    selectedItem.image_url ||
                    'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800'
                  }
                  alt={selectedItem.name}
                  className="w-full h-52 sm:h-72 object-cover rounded-xl border-2 border-gray-200"
                  onError={(e) => {
                    console.log(
                      'Food detail image failed to load:',
                      selectedItem.name,
                      selectedItem.image_url,
                    );
                    (e.target as HTMLImageElement).src =
                      'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22800%22%20height%3D%22400%22%20viewBox%3D%220%200%20800%20400%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22800%22%20height%3D%22400%22%20fill%3D%22%23EEEEEE%22%3E%3C%2Frect%3E%3Ctext%20x%3D%22400%22%20y%3D%22200%22%20dy%3D%22.3em%22%20fill%3D%22%23AAAAAA%22%20font-family%3D%22sans-serif%22%20font-size%3D%2224%22%20text-anchor%3D%22middle%22%3ENo%20Image%20Available%3C%2Ftext%3E%3C%2Fsvg%3E';
                  }}
                />

                <div className="space-y-2 bg-gray-50 p-3 sm:p-4 rounded-xl border border-gray-200">
                  <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                    {selectedItem.description || 'Delicious food item prepared with fresh ingredients'}
                  </p>
                </div>

                {selectedItem.variants && selectedItem.variants.length > 0 && (
                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                      Size/Option
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selectedItem.variants.map((variant) => (
                        <button
                          key={variant.label}
                          onClick={() => setDialogSelectedVariant(variant.label)}
                          className={`px-2 py-1 rounded-md font-medium text-xs transition-all border whitespace-nowrap ${(dialogSelectedVariant || selectedItem.variants![0].label) ===
                              variant.label
                              ? 'border-[#7d853a] bg-[#f4f5e7] text-gray-900'
                              : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400'
                            }`}
                        >
                          {variant.label} - ₹{variant.price}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <span className="text-sm font-semibold text-gray-700">Price:</span>
                    <span className="text-xl font-bold" style={{ color: '#a6ba3f' }}>
                      ₹
                      {(() => {
                        if (!selectedItem.variants || selectedItem.variants.length === 0) {
                          return selectedItem.price || 0;
                        }
                        const selectedLabel =
                          dialogSelectedVariant || selectedItem.variants[0].label;
                        const variant = selectedItem.variants.find(
                          (v) => v.label === selectedLabel,
                        );
                        return variant?.price || selectedItem.price || 0;
                      })().toFixed(0)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  {(() => {
                    const variantLabel =
                      dialogSelectedVariant || selectedItem.variants?.[0]?.label;
                    const qty = getItemQuantity(selectedItem.id, variantLabel);
                    return qty === 0 ? (
                      <Button
                        onClick={() => {
                          const variant = selectedItem.variants?.find(
                            (v) =>
                              v.label ===
                              (dialogSelectedVariant || selectedItem.variants![0].label),
                          );
                          addToCart(selectedItem, variant);
                          toast({
                            title: 'Added to cart',
                            description: `${selectedItem.name} has been added to your cart`,
                            duration: 2000,
                          });
                        }}
                        disabled={!selectedItem.is_available}
                        className="flex-1 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 h-11"
                        style={{ backgroundColor: '#7d853a' }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#6b7230')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#7d853a')}
                      >
                        <Plus className="h-5 w-5 mr-2" />
                        Add to Cart
                      </Button>
                    ) : (
                      <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-xl px-3 border-2 border-gray-200 h-11">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            if (qty === 1) {
                              removeFromCart(selectedItem.id, variantLabel);
                              toast({
                                title: 'Removed from cart',
                                description: `${selectedItem.name} has been removed`,
                                duration: 2000,
                              });
                            } else {
                              updateQuantity(selectedItem.id, qty - 1, variantLabel);
                            }
                          }}
                          className="text-gray-700 hover:bg-gray-100 font-bold text-xl rounded-lg h-full px-2"
                        >
                          −
                        </Button>
                        <span className="flex-1 text-center font-bold text-xl" style={{ color: '#a6ba3f' }}>
                          {qty}
                        </span>
                        <Button
                          variant="ghost"
                          onClick={() => {
                            updateQuantity(selectedItem.id, qty + 1, variantLabel);
                          }}
                          className="text-gray-700 hover:bg-gray-100 font-bold text-xl rounded-lg h-full px-2"
                        >
                          +
                        </Button>
                      </div>
                    );
                  })()}
                  <Button
                    onClick={() => setSelectedItem(null)}
                    variant="outline"
                    className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl font-semibold h-11"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
