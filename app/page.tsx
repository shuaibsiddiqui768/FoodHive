import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HomePageClient from '@/components/HomePageClient';
import { FoodItem } from '@/lib/data';
import { getServerFoodItems, getServerCategories, getServerBanners } from '@/lib/server-data';

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Order Delicious Food Online | FoodHive",
  description: 'Order your favorite meals from FoodHive. Fresh, delicious food delivered hot to your door. Browse pizza, burgers, pasta, salads, and more.',
  keywords: ['food delivery', 'restaurant', 'pizzas', 'burgers', 'pasta', 'salads', 'online ordering', 'fast food', 'cafe'],
  authors: [{ name: "FoodHive" }],
  creator: "FoodHive",
  publisher: "FoodHive",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: "Order Delicious Food Online | FoodHive",
    description: 'Discover fresh, delicious meals from FoodHive. Fast delivery, quality guaranteed.',
    type: 'website',
    siteName: "FoodHive",
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Order Delicious Food Online | FoodHive",
    description: 'Fresh, delicious food delivered hot to your door from FoodHive.',
    creator: "@FoodHive",
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  applicationName: "FoodHive",
  category: 'food and drink',
  classification: 'restaurant',
};

export default async function Home() {
  const [foodItems, categories, banners] = await Promise.all([
    getServerFoodItems(),
    getServerCategories(),
    getServerBanners(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <h1 className="sr-only">FoodHive - Order Fresh Food Online</h1>
      <HomePageClient
        initialFoodItems={foodItems}
        initialCategories={categories}
        initialBanners={banners}
      />
      <Footer />
    </div>
  );
}
