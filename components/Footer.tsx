'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Heart, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Footer() {
  const handleAdminClick = () => {
    // Clear admin login state to force fresh login
    if (typeof window !== 'undefined') {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminTokenExpiresAt');
      localStorage.removeItem('adminData');
      window.dispatchEvent(new Event('admin-login-change'));
      window.open('/admin/login', '_blank', 'noopener,noreferrer');
    }
  };

  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { href: '/', label: 'Home' },
    { href: '/menu', label: 'Menu' },
    { href: '/about', label: 'About Us' },
    { href: '/contactus', label: 'Contact Us' },
  ];

  const adminLinks = [
    { href: '/admin/login', label: 'Admin Panel', onClick: handleAdminClick },
    { href: '/waiters/login', label: 'Waiters Dashboard', onClick: null },
  ];

  return (
    <footer className="relative bg-white text-gray-800 border-t border-gray-200">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 xl:grid-cols-4">
          {/* Brand Section */}
          <div className="space-y-6 animate-fade-in-up">
            <div className="flex items-center gap-4 group">
              <div className="relative">
                <Image
                  src="https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771251924/logo1_glrj1h.png"
                  alt="FoodHive Logo"
                  width={250}
                  height={160}
                  className="w-28 sm:w-40 h-auto drop-shadow-md group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div>
                <p className="text-xl font-extrabold sm:text-3xl" style={{ color: '#7d853a' }}>
                  FoodHive
                </p>
                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em]" style={{ color: '#a6ba3f' }}>
                  Restaurant and Cafe
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-gray-600">
              Your favorite meals, freshly prepared and delivered with care. Discover curated menus and vibrant flavors crafted for every craving.
            </p>

            {/* Social Media Links */}
            <div className="flex gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="group rounded-full border-2 border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 transition-all duration-300 hover:scale-110"
              >
                <Facebook className="h-5 w-5 group-hover:scale-110 transition-transform" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="group rounded-full border-2 border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 transition-all duration-300 hover:scale-110"
              >
                <Twitter className="h-5 w-5 group-hover:scale-110 transition-transform" />
              </Button>
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="group rounded-full border-2 border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 transition-all duration-300 hover:scale-110"
                >
                  <Instagram className="h-5 w-5 group-hover:scale-110 transition-transform" />
                </Button>
              </a>
            </div>
          </div>

          {/* Quick Links Section */}
          <div className="animate-fade-in-up delay-100">
            <h3 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <div className="h-1 w-8 rounded-full" style={{ backgroundColor: '#a6ba3f' }} />
              Quick Links
            </h3>
            <div className="space-y-2">
              {quickLinks.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-gray-700 border border-gray-200 transition-all duration-300 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm hover:translate-x-1"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <ChevronRight className="h-4 w-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
                  <span className="group-hover:text-gray-900 transition-colors">{link.label}</span>
                </Link>
              ))}

              <div className="pt-2 space-y-2">
                {adminLinks.map((link, index) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={link.onClick || undefined}
                    className="group flex items-center gap-2 rounded-xl bg-gray-50 px-4 py-3 font-semibold text-gray-700 border border-gray-200 transition-all duration-300 hover:bg-gray-100 hover:border-gray-300 hover:shadow-sm hover:translate-x-1"
                  >
                    <ChevronRight className="h-4 w-4 text-gray-400 group-hover:translate-x-1 transition-transform" />
                    <span className="group-hover:text-gray-900 transition-colors">{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="animate-fade-in-up delay-200">
            <h3 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <div className="h-1 w-8 rounded-full" style={{ backgroundColor: '#a6ba3f' }} />
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="group flex items-start gap-3 rounded-xl bg-white p-4 border border-gray-200 transition-all duration-300 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm">
                <div className="mt-0.5 p-2 rounded-full bg-gray-100 group-hover:bg-gray-200 group-hover:scale-110 transition-all">
                  <MapPin className="h-4 w-4 text-gray-600" />
                </div>
                <span className="text-sm text-gray-600 leading-relaxed">Lucknow,Uttar Pradesh</span>
              </li>
              <li className="group flex items-center gap-3 rounded-xl bg-white p-4 border border-gray-200 transition-all duration-300 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm">
                <div className="p-2 rounded-full bg-gray-100 group-hover:bg-gray-200 group-hover:scale-110 transition-all">
                  <Phone className="h-4 w-4 text-gray-600" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-gray-700">+91 6306438696</span>
                </div>
              </li>
              <li className="group flex items-center gap-3 rounded-xl bg-white p-4 border border-gray-200 transition-all duration-300 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm">
                <div className="p-2 rounded-full bg-gray-100 group-hover:bg-gray-200 group-hover:scale-110 transition-all">
                  <Mail className="h-4 w-4 text-gray-600" />
                </div>
                <span className="text-sm font-semibold text-gray-700">foodhive@gmail.com</span>
              </li>
            </ul>
          </div>

          {/* Map Section */}
          <div className="space-y-4 animate-fade-in-up delay-300">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <div className="h-1 w-8 rounded-full" style={{ backgroundColor: '#a6ba3f' }} />
              Find Us
            </h3>
            <a
              href="https://www.google.com/maps/place/Lucknow,+Uttar+Pradesh/@26.8467,80.9462,12z"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-2xl shadow-md ring-2 ring-gray-200 hover:ring-gray-300 transition-all duration-300 hover:shadow-lg hover:scale-105"
            >
              <iframe
                title="FoodHive location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d227748.3825624477!2d80.72729839453126!3d26.848388699999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x399bfd991f32b16b%3A0x93ccba8909978be7!2sLucknow%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="pointer-events-none h-48 w-full border-0"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent transition-opacity group-hover:opacity-70" />
              <div
                className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-sm px-4 py-2 text-sm font-bold shadow-lg group-hover:scale-105 transition-transform"
                style={{ color: '#7d853a' }}
              >
                <MapPin className="h-4 w-4" />
                View on Google Maps
              </div>
            </a>
            <p className="text-xs text-gray-600 bg-gray-50 rounded-lg p-3 border border-gray-200">
              Tap the map to open directions and plan your next visit to FoodHive.
            </p>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t-2 border-gray-200 animate-fade-in">
          <div className="flex flex-col items-center justify-center gap-4 text-sm text-gray-600">
            <p className="flex items-center gap-2 font-medium">
              © 2025 FoodHive.
              {/* <Heart className="h-4 w-4 animate-pulse-heart" style={{ color: '#7d853a', fill: '#7d853a' }} /> */}
            </p>
            <p className="text-xs text-gray-600 font-medium">
              Made by Shuaib
            </p>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse-heart {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.2);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out both;
        }

        .animate-pulse-heart {
          animation: pulse-heart 1.5s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }

        .delay-100 {
          animation-delay: 0.1s;
        }

        .delay-200 {
          animation-delay: 0.2s;
        }

        .delay-300 {
          animation-delay: 0.3s;
        }
      `}</style>
    </footer>
  );
}
