import { unstable_cache } from 'next/cache';
import connectDB from '@/lib/mongodb';
import Food from '@/models/Food';
import CategoryModel from '@/models/Category';
import Banner from '@/models/Banner';
import {
  FoodItem,
  Category,
  mongoFoodToFoodItem,
  apiCategoryToCategory,
  MongoFoodItem,
  ApiCategory,
} from '@/lib/data';

const ALL_CATEGORY: Category = {
  id: '1',
  name: 'All',
  slug: 'all',
  icon: 'UtensilsCrossed',
  display_order: 0,
  created_at: new Date(0).toISOString(),
};

export const getServerFoodItems = unstable_cache(
  async (): Promise<FoodItem[]> => {
    try {
      await connectDB();
      const foods = await Food.find({ available: true })
        .sort({ createdAt: -1 })
        .lean();

      return foods.map((doc: any) =>
        mongoFoodToFoodItem({
          ...(doc as MongoFoodItem),
          _id: doc._id.toString(),
          createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : '',
          updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : '',
        })
      );
    } catch (error) {
      console.error('getServerFoodItems error:', error);
      return [];
    }
  },
  ['server-food-items'],
  { revalidate: 30, tags: ['food'] }
);

export const getServerCategories = unstable_cache(
  async (): Promise<Category[]> => {
    try {
      await connectDB();
      const docs = await CategoryModel.find().sort({ createdAt: -1 }).lean();

      const transformed = docs.map((doc: any) =>
        apiCategoryToCategory({
          ...(doc as ApiCategory),
          _id: doc._id.toString(),
          createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : '',
          updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : '',
        })
      );

      return [ALL_CATEGORY, ...transformed];
    } catch (error) {
      console.error('getServerCategories error:', error);
      return [ALL_CATEGORY];
    }
  },
  ['server-categories'],
  { revalidate: 30, tags: ['categories'] }
);

export const getServerBanners = unstable_cache(
  async (): Promise<string[]> => {
    try {
      await connectDB();
      const banners = await Banner.find().sort({ createdAt: -1 }).lean();
      return banners.map((b: any) => b.imageUrl).filter(Boolean);
    } catch (error) {
      console.error('getServerBanners error:', error);
      return [];
    }
  },
  ['server-banners'],
  { revalidate: 60, tags: ['banners'] }
);
