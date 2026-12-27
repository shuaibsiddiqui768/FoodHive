import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import MenuPageClient from '@/components/MenuPageClient';
import { getServerFoodItems } from '@/lib/server-data';

export const revalidate = 30;

export default async function MenuPage() {
  const foodItems = await getServerFoodItems();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <h1 className="sr-only">Browse Our Menu | FoodHive</h1>
      <MenuPageClient initialFoodItems={foodItems} />
      <Footer />
    </div>
  );
}
