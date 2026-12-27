'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ChefHat, Heart, Award, Users, Leaf, Shield, Globe } from 'lucide-react';

export default function AboutPageClient() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-white py-16 md:py-24 border-b border-gray-200">
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute top-10 left-10 w-20 h-20 bg-gray-200 rounded-full blur-xl"></div>
          <div className="absolute top-32 right-16 w-16 h-16 bg-gray-300 rounded-full blur-lg"></div>
          <div className="absolute bottom-20 left-1/4 w-24 h-24 bg-gray-200 rounded-full blur-2xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-8 shadow-lg bg-white border-2 border-gray-200">
            <ChefHat className="h-10 w-10" style={{ color: '#a6ba3f' }} />
          </div>
          <h1
            className="text-5xl md:text-6xl font-extrabold mb-6"
            style={{ color: '#7d853a' }}
          >
            About FoodHive
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-medium">
            A Healthy & Hygienic Delight where passion for exceptional cuisine meets the art of creating memorable dining experiences.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Our Story Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-gray-100 rounded-lg border border-gray-200">
                  <Heart className="h-8 w-8 text-gray-700" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Our Story</h2>
              </div>
              <p className="text-lg text-gray-600 leading-relaxed">
                FoodHive was born from a simple idea — everyone deserves access to fresh, wholesome, and delicious food. We set out to build a platform that connects food lovers with carefully crafted meals, prepared with the highest standards of quality and hygiene.
              </p>
              <p className="text-lg text-gray-600 leading-relaxed">
                Our team of passionate chefs works tirelessly to curate a menu that celebrates authentic flavors while maintaining our commitment to health and hygiene. From birthday parties to kitty parties, meetings to meal packs, we cater to all your special occasions.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl shadow-lg overflow-hidden border-2 border-gray-200">
                <Image
                  src="https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771271386/emini_Generated_Image_sifu9hsifu9hsifu_1_snaazd.png"
                  alt="Chef preparing delicious food at FoodHive"
                  fill
                  className="object-cover hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
            </div>
          </div>

          {/* Our Mission Section */}
          <div className="bg-white rounded-3xl shadow-lg border-2 border-gray-200 p-8 md:p-12 mb-20">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 shadow-md bg-white border-2 border-gray-200">
                <Award className="h-8 w-8" style={{ color: '#a6ba3f' }} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                At FoodHive, our mission is to serve delicious, high-quality food that brings joy to every customer. We believe in using fresh, locally-sourced ingredients and we're committed to maintaining the highest standards of hygiene and food safety.
              </p>
            </div>
          </div>

          {/* What Sets Us Apart */}
          <div className="mb-20">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 shadow-md bg-white border-2 border-gray-200">
                <Users className="h-8 w-8" style={{ color: '#a6ba3f' }} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">What Sets Us Apart</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  title: "Health & Hygiene",
                  description: "Highest standards of cleanliness and food safety",
                  icon: Shield,
                  color: "#10b981"
                },
                {
                  title: "Fresh Ingredients",
                  description: "Quality ingredients sourced from trusted suppliers",
                  icon: Leaf,
                  color: "#22c55e"
                },
                {
                  title: "Special Events",
                  description: "Birthday parties, kitty parties, and small events",
                  icon: Users,
                  color: "#7d853a"
                },
                {
                  title: "Meal Packs",
                  description: "Convenient meal packs for any occasion",
                  icon: ChefHat,
                  color: "#f59e0b"
                },
                {
                  title: "Easy Ordering",
                  description: "Quick phone orders and friendly service",
                  icon: Heart,
                  color: "#ef4444"
                },
                {
                  title: "Local Favorite",
                  description: "Proudly serving our community with love",
                  icon: Globe,
                  color: "#3b82f6"
                }
              ].map((item, index) => (
                <div key={index} className="bg-white rounded-xl shadow-md border-2 border-gray-200 p-6 hover:shadow-lg hover:border-gray-300 transition-all duration-300">
                  <div className="mb-4 inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100">
                    <item.icon className="h-6 w-6" style={{ color: item.color }} />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>




          {/* Call to Action */}
          <div className="rounded-3xl p-8 md:p-12 text-center text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #7d853a 0%, #a6ba3f 100%)' }}>
            <h2 className="text-3xl font-bold mb-4">Join Us on This Culinary Journey</h2>
            <p className="text-xl mb-8 opacity-90">
              Whether you're dining in, ordering for delivery, or planning a special event, we invite you to experience the FoodHive difference. Come taste the moments that make life delicious!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/" className="bg-white text-gray-900 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-colors shadow-lg text-center">
                Order Now
              </Link>
              <Link href="/menu" className="border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-gray-900 transition-colors text-center">
                View Menu
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
