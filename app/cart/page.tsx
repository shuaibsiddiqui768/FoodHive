import Navbar from '@/components/Navbar';
import CartPageClient from '@/components/CartPageClient';

export default function CartPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <h1 className="sr-only">Shopping Cart | FoodHive</h1>
      <CartPageClient />
    </div>
  );
}
