'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, UtensilsCrossed } from 'lucide-react';

interface MenuItemCardProps {
  item: FoodItem;
  cartItems: CartItem[];
  onAddToCart: (item: FoodItem, variant: Variant | null) => void;
  onUpdateQuantity: (itemId: string, quantity: number, variant: Variant | null | undefined) => void;
}

interface Variant {
  label: string;
  price: number;
}

interface FoodItem {
  _id: string;
  name: string;
  category: string;
  description: string;
  price?: number;
  variants?: Variant[];
  image: string;
  available: boolean;
  preparationTime: number;
  spicy: boolean;
  vegetarian: boolean;
}

interface CartItem extends FoodItem {
  quantity: number;
  selectedVariant?: Variant | null;
}

function MenuItemCard({ item, cartItems, onAddToCart, onUpdateQuantity }: MenuItemCardProps) {
  const hasVariants = item.variants && item.variants.length > 0;
  const defaultVariant = hasVariants ? item.variants![0] : null;
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(defaultVariant ?? null);
  const [isInitialized, setIsInitialized] = useState(false);
  
  useEffect(() => {
    if (!isInitialized && item.available) {
      if (hasVariants && defaultVariant) {
        onAddToCart(item, defaultVariant);
      } else if (!hasVariants) {
        onAddToCart(item, null);
      }
      setIsInitialized(true);
    }
  }, [item, hasVariants, defaultVariant, onAddToCart, isInitialized]);
  
  useEffect(() => {
    if (isInitialized && hasVariants && selectedVariant && !cartItems.find(c => c._id === item._id && JSON.stringify(c.selectedVariant) === JSON.stringify(selectedVariant))) {
      onAddToCart(item, selectedVariant);
    }
  }, [selectedVariant, item, hasVariants, onAddToCart, cartItems, isInitialized]);
  
  const itemCartItems = cartItems.filter(c => c._id === item._id);
  const cartItem = selectedVariant 
    ? itemCartItems.find(c => JSON.stringify(c.selectedVariant) === JSON.stringify(selectedVariant))
    : (hasVariants ? null : itemCartItems[0]);

  const currentPrice = selectedVariant 
    ? selectedVariant.price 
    : (item.price ?? 0);

  return (
    <Card
      key={`${item._id}-${selectedVariant?.label || 'default'}`}
      className={`relative transition-all ${
        item.available
          ? 'hover:shadow-md border-2 border-gray-200 bg-white'
          : 'border-2 border-dashed border-gray-300 bg-gray-50'
      } rounded-lg sm:rounded-xl`}
    >
      {item.image && (
        <div className="relative h-32 sm:h-40 md:h-48 overflow-hidden rounded-t-lg sm:rounded-t-xl">
          <img
            src={item.image}
            alt={item.name}
            className={`w-full h-full object-cover ${item.available ? '' : 'grayscale opacity-50'}`}
          />
          {!item.available && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/60">
              <Badge className="bg-gray-700 text-white border-0 font-bold text-xs sm:text-sm">
                Not Available
              </Badge>
            </div>
          )}
        </div>
      )}
      <CardHeader className="border-b border-gray-100 p-3 sm:p-4 md:p-6">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm sm:text-base font-bold text-gray-900 line-clamp-1">{item.name}</CardTitle>
            <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 sm:mt-1 truncate">{item.category}</p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap gap-1 sm:gap-1.5 justify-end flex-shrink-0">
            {item.vegetarian && (
              <Badge className="bg-green-100 text-green-700 border-0 text-[10px] sm:text-xs font-semibold whitespace-nowrap">
                🌱 Veg
              </Badge>
            )}
            {item.spicy && (
              <Badge className="bg-red-100 text-red-700 border-0 text-[10px] sm:text-xs font-semibold whitespace-nowrap">
                🌶️ Spicy
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3 sm:pt-4 p-3 sm:p-4 md:p-6">
        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-2">{item.description}</p>
        
        {hasVariants && (
          <div className="mb-3 sm:mb-4">
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5 sm:mb-2">
              Select Size
            </label>
            <select
              value={selectedVariant ? JSON.stringify(selectedVariant) : ''}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedVariant(JSON.parse(e.target.value));
                }
              }}
              className="w-full px-2 sm:px-3 py-1.5 sm:py-2 border-2 border-gray-200 rounded-lg focus:border-gray-400 focus:outline-none text-xs sm:text-sm"
            >
              {item.variants?.map((variant, idx) => (
                <option key={idx} value={JSON.stringify(variant)}>
                  {variant.label} - ₹{variant.price.toFixed(0)}
                </option>
              ))}
            </select>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <p 
            className="text-xl sm:text-2xl font-bold"
            style={{ color: '#7d853a' }}
          >
            ₹{currentPrice.toFixed(0)}
          </p>
          {!item.available && (
            <Badge className="bg-gray-100 text-gray-600 border-0 font-semibold text-xs sm:text-sm">
              Unavailable
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Fetch menu items from API
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/food');
        const data = await response.json();

        if (data.success) {
          setMenuItems(data.data);
        } else {
          setError(data.message || 'Failed to fetch menu items');
        }
      } catch (err) {
        setError('Failed to load menu items');
        console.error('Error fetching menu items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMenuItems();
  }, [refreshTrigger]);

  // Listen for real-time updates from admin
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

  const addToCart = (item: FoodItem, selectedVariant: Variant | null = null) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(
        cartItem => cartItem._id === item._id && 
        JSON.stringify(cartItem.selectedVariant) === JSON.stringify(selectedVariant)
      );
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem._id === item._id && 
          JSON.stringify(cartItem.selectedVariant) === JSON.stringify(selectedVariant)
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: 1, selectedVariant }];
    });
  };

  const removeFromCart = (itemId: string, variant: Variant | null | undefined = null) => {
    setCart(prevCart => 
      prevCart.filter(item => !(item._id === itemId && JSON.stringify(item.selectedVariant) === JSON.stringify(variant)))
    );
  };

  const updateQuantity = (itemId: string, quantity: number, variant: Variant | null | undefined = null) => {
    if (quantity <= 0) {
      removeFromCart(itemId, variant);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item._id === itemId && JSON.stringify(item.selectedVariant) === JSON.stringify(variant)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => {
      const itemPrice = item.selectedVariant ? item.selectedVariant.price : (item.price ?? 0);
      return total + itemPrice * item.quantity;
    }, 0);
  };

  // Get unique categories
  const categories = ['All', ...Array.from(new Set(menuItems.map((item) => item.category)))];

  // Filter items based on search and category
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const availableItems = filteredItems.filter((item) => item.available);
  const unavailableItems = filteredItems.filter((item) => !item.available);

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6 px-3 sm:px-0">
        <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: '#7d853a' }}
            >
              <UtensilsCrossed size={20} className="sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Menu Overview</h1>
              <p className="text-xs sm:text-sm text-gray-500">Loading menu items...</p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="border-2 border-gray-200 bg-white rounded-lg sm:rounded-xl">
              <div className="h-32 sm:h-40 md:h-48 bg-gray-200 rounded-t-lg sm:rounded-t-xl animate-pulse"></div>
              <CardHeader className="p-3 sm:p-4 md:p-6">
                <div className="h-3 sm:h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                <div className="h-2 sm:h-3 bg-gray-200 rounded w-1/2 mt-2 animate-pulse"></div>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 md:p-6">
                <div className="h-2 sm:h-3 bg-gray-200 rounded w-full mb-2 animate-pulse"></div>
                <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/4 animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 sm:space-y-6 px-3 sm:px-0">
        <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-4 sm:p-6 shadow-sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <div 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center text-white shadow-md"
              style={{ backgroundColor: '#7d853a' }}
            >
              <UtensilsCrossed size={20} className="sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Menu Overview</h1>
              <p className="text-xs sm:text-sm text-gray-500">Error loading menu items</p>
            </div>
          </div>
        </div>
        <Card className="border-2 border-red-200 bg-red-50 rounded-xl">
          <CardContent className="p-4 sm:p-6 text-center">
            <p className="text-sm sm:text-base text-red-800 font-medium mb-3 sm:mb-4">{error}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="rounded-lg text-white font-semibold text-sm sm:text-base h-9 sm:h-10"
              style={{ backgroundColor: '#7d853a' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 px-3 sm:px-0">
      {/* Heading with Cart Summary */}
      <div className="bg-white rounded-xl sm:rounded-2xl border-2 border-gray-200 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div 
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl flex items-center justify-center text-white shadow-md flex-shrink-0"
              style={{ backgroundColor: '#7d853a' }}
            >
              <UtensilsCrossed size={20} className="sm:w-6 sm:h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Menu Overview</h1>
              <p className="text-xs sm:text-sm text-gray-500">View available menu items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <Input
          placeholder="Search menu items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9 sm:pl-10 rounded-lg border-2 border-gray-200 focus:border-gray-400 h-10 sm:h-11 text-sm sm:text-base"
        />
      </div>

      {/* Category Filter Controls */}
      <div className="flex gap-2 flex-wrap">
        {categories.map((category) => (
          <Button
            key={category}
            variant="outline"
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className={`rounded-lg border-2 font-semibold transition-all text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 ${
              selectedCategory === category
                ? 'text-white border-transparent'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300'
            }`}
            style={selectedCategory === category ? { backgroundColor: '#7d853a' } : undefined}
            onMouseEnter={(e) => {
              if (selectedCategory === category) {
                e.currentTarget.style.backgroundColor = '#6b7230';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedCategory === category) {
                e.currentTarget.style.backgroundColor = '#7d853a';
              }
            }}
          >
            {category}
          </Button>
        ))}
      </div>

      {availableItems.length > 0 && (
        <section className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 sm:h-6 rounded-full" style={{ backgroundColor: '#7d853a' }}></div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Available Items</h2>
            <Badge className="bg-emerald-100 text-emerald-700 border-0 font-semibold text-xs sm:text-sm">
              {availableItems.length}
            </Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
            {availableItems.map((item) => (
              <MenuItemCard
                key={item._id}
                item={item}
                cartItems={cart}
                onAddToCart={addToCart}
                onUpdateQuantity={updateQuantity}
              />
            ))}
          </div>
        </section>
      )}

      {unavailableItems.length > 0 && (
        <section className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 sm:h-6 bg-gray-400 rounded-full"></div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Currently Unavailable</h2>
            <Badge className="bg-gray-100 text-gray-600 border-0 font-semibold text-xs sm:text-sm">
              {unavailableItems.length}
            </Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
            {unavailableItems.map((item) => (
              <MenuItemCard
                key={item._id}
                item={item}
                cartItems={cart}
                onAddToCart={addToCart}
                onUpdateQuantity={updateQuantity}
              />
            ))}
          </div>
        </section>
      )}

      {availableItems.length === 0 && unavailableItems.length === 0 && (
        <Card className="border-2 border-gray-200 bg-white rounded-xl">
          <CardContent className="p-6 sm:p-8 text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Search size={24} className="sm:w-8 sm:h-8 text-gray-400" />
            </div>
            <p className="text-sm sm:text-base text-gray-600 font-medium">No menu items found matching your criteria</p>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">Try adjusting your search or filters</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
