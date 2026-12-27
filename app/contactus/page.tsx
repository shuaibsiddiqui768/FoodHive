import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactUsPageClient from '@/components/ContactUsPageClient';

export default function ContactUsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <h1 className="sr-only">Contact FoodHive</h1>
      <ContactUsPageClient />
      <Footer />
    </div>
  );
}
