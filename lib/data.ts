export interface ApiCategory {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  imagePublicId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  icon: string;
  display_order: number;
  created_at: string;
}

export interface Variant {
  label: string;
  price: number;
}

export interface MongoFoodItem {
  _id: string;
  name: string;
  category: string;
  description?: string;
  price?: number;
  variants?: Variant[];
  image?: string;
  available: boolean;
  preparationTime: number;
  spicy: boolean;
  vegetarian: boolean;
  rating: number;
  totalOrders: number;
  createdAt: string;
  updatedAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  description?: string;
  price?: number;
  variants?: Variant[];
  image_url?: string;
  category_id: string;
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem extends FoodItem {
  quantity: number;
  selectedVariant?: Variant;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const iconMap: Record<string, string> = {
  pizza: 'Pizza',
  burgers: 'Hamburger',
  pasta: 'UtensilsCrossed',
  salads: 'Leaf',
  drinks: 'Coffee',
  desserts: 'Cake',
  all: 'UtensilsCrossed',
};

export function apiCategoryToCategory(apiCategory: ApiCategory): Category {
  const slug = slugify(apiCategory.name);
  
  return {
    id: slug,
    name: apiCategory.name,
    slug,
    image: apiCategory.image,
    icon: iconMap[slug] || 'UtensilsCrossed',
    display_order: 0,
    created_at: apiCategory.createdAt,
  };
}

export function mongoFoodToFoodItem(mongoFood: MongoFoodItem): FoodItem {
  return {
    id: mongoFood._id,
    name: mongoFood.name,
    description: mongoFood.description,
    price: mongoFood.price,
    variants: mongoFood.variants,
    image_url: mongoFood.image,
    category_id: mongoFood.category,
    is_available: mongoFood.available,
    created_at: mongoFood.createdAt,
    updated_at: mongoFood.updatedAt,
  };
}
