'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useState, useEffect } from 'react';

interface BannerProps {
  onOrderClick: () => void;
  onViewMenuClick: () => void;
  initialBanners?: string[];
}

const Banner = ({ onOrderClick, onViewMenuClick, initialBanners }: BannerProps) => {
  const defaultImages = [
    'https://res.cloudinary.com/dmls6aaof/image/upload/v1764597084/pexels-muffin-1653877_pdtena.jpg',
    'https://res.cloudinary.com/dmls6aaof/image/upload/v1764597084/pexels-valeriya-1639557_i14ddn.jpg',
    'https://res.cloudinary.com/dmls6aaof/image/upload/v1764597084/pexels-anand-raj-222546-5775684_fvnm3k.jpg',
    'https://res.cloudinary.com/dmls6aaof/image/upload/v1764597084/pexels-sebastian-coman-photography-1598188-3625372_qczxle.jpg',
    'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'https://res.cloudinary.com/dmls6aaof/image/upload/v1764597084/pexels-suzyhazelwood-1209029_pwn5xf.jpg',
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [images, setImages] = useState<string[]>(
    initialBanners && initialBanners.length > 0 ? initialBanners : defaultImages
  );

  useEffect(() => {
    if (initialBanners && initialBanners.length > 0) {
      return;
    }
    const fetchBanner = async () => {
      try {
        const response = await fetch('/api/settings/banner');
        const result = await response.json();

        if (result.banners && Array.isArray(result.banners) && result.banners.length > 0) {
          const bannerUrls = result.banners.map((banner: any) => banner.url);
          setImages(bannerUrls);
        } else {
          setImages(defaultImages);
        }
      } catch (error) {
        console.error('Failed to fetch banner:', error);
        setImages(defaultImages);
      }
    };

    fetchBanner();
  }, []);

  useEffect(() => {
    const interval = setInterval(
      () => setCurrentSlide((prev) => (prev + 1) % images.length),
      5000
    );
    return () => clearInterval(interval);
  }, [images.length]);

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % images.length);
  };

  return (
    <section className="relative min-h-[48vh] sm:min-h-[80vh] flex items-center justify-start overflow-hidden w-full rounded-none">

      {/* Background Images */}
      {images.map((image, index) => (
        <div
          key={index}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[1500ms] ease-in-out
            ${index === currentSlide ? 'opacity-90 scale-105 blur-[1px]' : 'opacity-0 scale-100'}
          `}
          style={{ backgroundImage: `url(${image})` }}
        />
      ))}

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]" />

      {/* Content (Middle Left, Smaller Text) */}
      <div className="relative w-full px-6 sm:px-12 md:px-16 lg:px-24 flex items-center">
        <div className="max-w-xl space-y-6 text-left animate-fadeInUp">

          <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight drop-shadow-lg">
            Your Favorite Food,
            <span className="block text-[#a6ba3f] drop-shadow-md">
              Delivered Hot & Fresh
            </span>
          </h1>

          <p className="text-base md:text-lg text-gray-200 leading-relaxed">
            Experience delicious meals prepared with love and delivered fast from the best restaurants in town.
          </p>

          <div className="flex flex-wrap gap-4 animate-slideUp">
            <Button
              size="lg"
              className="gap-2 shadow-md bg-[#7d853a] hover:bg-[#6b7230] text-white rounded-full px-6 py-4 text-base"
              onClick={onOrderClick}
            >
              Order Now
              <ChevronRight className="h-5 w-5" />
            </Button>

            <Link href="/menu">
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20 rounded-full px-6 py-4 text-base"
                onClick={onViewMenuClick}
              >
                View Menu
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Left Arrow */}
      <button
        onClick={handlePrevSlide}
        className="hidden sm:block absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/10 backdrop-blur-md hover:bg-white/20 p-2.5 rounded-full transition-all"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5 text-white" />
      </button>

      {/* Right Arrow */}
      <button
        onClick={handleNextSlide}
        className="hidden sm:block absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/10 backdrop-blur-md hover:bg-white/20 p-2.5 rounded-full transition-all"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5 text-white" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {images.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all ${index === currentSlide ? 'w-8 bg-[#a6ba3f]' : 'w-2 bg-white/50'
              }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Animations */}
      <style jsx>{`
        .animate-fadeInUp {
          animation: fadeInUp 1.2s ease-out forwards;
        }
        .animate-slideUp {
          animation: slideUp 1.4s ease-out forwards;
        }
        @keyframes fadeInUp {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slideUp {
          0% {
            opacity: 0;
            transform: translateY(40px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
};

export default Banner;
