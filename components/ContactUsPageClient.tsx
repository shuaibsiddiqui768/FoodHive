'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, Clock, Users, Calendar, Package, Sparkles, MessageCircle } from 'lucide-react';

export default function ContactUsPageClient() {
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
            <MessageCircle className="h-10 w-10" style={{ color: '#a6ba3f' }} />
          </div>
          <h1
            className="text-5xl md:text-6xl font-extrabold mb-6"
            style={{ color: '#7d853a' }}
          >
            Get In Touch
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-medium">
            We'd love to hear from you! Whether you have questions about our menu, want to place an order, or need assistance with special arrangements, our team is here to help.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Contact Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[
              {
                icon: MapPin,
                title: "Visit Us",
                content: ["Lucknow, Uttar Pradesh"],
                link: "https://www.google.com/maps/place/Lucknow,+Uttar+Pradesh/@26.8467,80.9462,12z"
              },
              {
                icon: Phone,
                title: "Call For Order",
                content: ["+91 6306438696"],
                link: "tel:+916306438696"
              },
              {
                icon: Mail,
                title: "Email Us",
                content: ["foodhive@gmail.com"],
                link: "mailto:foodhive@gmail.com"
              },
              {
                icon: Clock,
                title: "Opening Hours",
                content: ["Mon-Sat: 9:00 AM - 10:00 PM", "Sunday: 10:00 AM - 9:00 PM"],
                link: null
              }
            ].map((item, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6 hover:shadow-xl hover:border-gray-300 transition-all duration-300 hover:-translate-y-1">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 shadow-md bg-gray-100">
                  <item.icon className="h-6 w-6" style={{ color: '#7d853a' }} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{item.title}</h3>
                <div className="space-y-1">
                  {item.content.map((line, i) => (
                    item.link && i === 0 ? (
                      <a
                        key={i}
                        href={item.link}
                        target={item.link.startsWith('http') ? '_blank' : undefined}
                        rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="text-gray-700 hover:text-gray-900 text-sm leading-relaxed font-semibold block transition-colors"
                      >
                        {line}
                      </a>
                    ) : (
                      <p key={i} className="text-gray-600 text-sm leading-relaxed">{line}</p>
                    )
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Map Section - Full Width */}
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6 md:p-8 mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <MapPin className="h-7 w-7" style={{ color: '#7d853a' }} />
              Find Us on Map
            </h2>
            <a
              href="https://www.google.com/maps/place/Lucknow,+Uttar+Pradesh/@26.8467,80.9462,12z"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-2xl shadow-lg ring-2 ring-gray-200 hover:ring-gray-300 transition-all duration-300 hover:shadow-xl"
            >
              <iframe
                title="FoodHive location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d227748.3825624477!2d80.72729839453126!3d26.848388699999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399bfd991f32b16b%3A0x93ccba8909978be7!2sLucknow%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="pointer-events-none w-full h-80 md:h-96 border-0"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent transition-opacity group-hover:opacity-70" />
              <div
                className="pointer-events-none absolute bottom-6 left-6 flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-sm px-5 py-3 text-base font-bold shadow-lg group-hover:scale-105 transition-transform"
                style={{ color: '#7d853a' }}
              >
                <MapPin className="h-5 w-5" />
                View on Google Maps
              </div>
            </a>
            <p className="text-sm text-gray-600 text-center mt-4 bg-gray-50 rounded-lg p-3 border border-gray-200">
              Click on the map to open directions and plan your visit to FoodHive
            </p>
          </div>

          {/* Special Arrangements Section */}
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 md:p-12 mb-16">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6 shadow-md bg-white border-2 border-gray-200">
                <Sparkles className="h-8 w-8" style={{ color: '#a6ba3f' }} />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Special Arrangements For</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                We cater to all your special occasions with personalized service and delicious food
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: Calendar, title: "Birthday Parties", color: "#ef4444" },
                { icon: Users, title: "Kitty Parties", color: "#f59e0b" },
                { icon: Users, title: "Meetings", color: "#3b82f6" },
                { icon: Sparkles, title: "Small Events", color: "#8b5cf6" },
                { icon: Package, title: "Meal Packs", color: "#10b981" },
                { icon: Calendar, title: "Corporate Events", color: "#06b6d4" },
                { icon: Users, title: "Family Gatherings", color: "#ec4899" },
                { icon: Phone, title: "Custom Orders", color: "#7d853a" }
              ].map((item, index) => (
                <div key={index} className="bg-gray-50 rounded-xl border-2 border-gray-200 p-5 hover:border-gray-300 hover:shadow-md transition-all text-center group">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white border border-gray-200 mb-3 group-hover:scale-110 transition-transform">
                    <item.icon className="h-6 w-6" style={{ color: item.color }} />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{item.title}</h3>
                </div>
              ))}
            </div>
          </div>

          {/* Why Choose FoodHive */}
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-8 md:p-12 mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Why Choose FoodHive?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: "Healthy & Hygienic",
                  description: "We maintain the highest standards of cleanliness and food safety in every dish we prepare.",
                  number: "01"
                },
                {
                  title: "Fresh Ingredients",
                  description: "Quality ingredients sourced from trusted local suppliers to ensure freshness and taste.",
                  number: "02"
                },
                {
                  title: "Fast & Reliable Service",
                  description: "Quick order processing and timely delivery to satisfy your cravings without delay.",
                  number: "03"
                },
                {
                  title: "Community Focused",
                  description: "Proudly serving our community with dedication and authentic flavors.",
                  number: "04"
                }
              ].map((item, index) => (
                <div key={index} className="flex gap-4 p-5 rounded-xl bg-gray-50 border-2 border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all">
                  <div
                    className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-md"
                    style={{ backgroundColor: '#7d853a' }}
                  >
                    {item.number}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-2 text-lg">{item.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="rounded-2xl p-8 md:p-12 text-center text-white shadow-lg" style={{ background: 'linear-gradient(135deg, #7d853a 0%, #a6ba3f 100%)' }}>
            <h3 className="text-3xl font-bold mb-4">Ready to Experience FoodHive?</h3>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join our satisfied customers who choose FoodHive for healthy, hygienic, and delicious food.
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
