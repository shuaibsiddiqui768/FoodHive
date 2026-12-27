import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AboutPageClient from '@/components/AboutPageClient';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <h1 className="sr-only">About FoodHive</h1>
      <AboutPageClient />
      <Footer />
    </div>
  );
}
