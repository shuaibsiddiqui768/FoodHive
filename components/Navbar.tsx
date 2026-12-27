'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { ShoppingCart, ClipboardList, LogIn, User, LogOut, Menu, X, Home, UtensilsCrossed, Phone, Info } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { LoginDialogContent } from '@/components/LoginDialogContent';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Navbar() {
  const { getTotalItems } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: session } = useSession();
  const loginOpen = pathname === '/login';
  const [variant, setVariant] = useState<'login' | 'signup'>('login');
  const [user, setUser] = useState<any>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const syncUser = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const stored = window.localStorage.getItem('foodhubUser');
    if (!stored) {
      setUser(null);
      return;
    }
    try {
      setUser(JSON.parse(stored));
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (loginOpen) {
      const mode = searchParams.get('mode');
      if (mode === 'signup') {
        setVariant('signup');
      } else {
        setVariant('login');
      }
    } else {
      setVariant('login');
    }
  }, [loginOpen, searchParams]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    syncUser();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'foodhubUser') {
        syncUser();
      }
    };

    const handleAuthChange = () => {
      syncUser();
    };

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('foodhub-auth-change', handleAuthChange);
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('foodhub-auth-change', handleAuthChange);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [syncUser]);

  const handleOpen = (mode: 'login' | 'signup') => {
    const query = mode === 'signup' ? '?mode=signup' : '';
    router.push(`/login${query}`);
    setVariant(mode);
  };

  const handleLogout = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.removeItem('foodhubUser');
    const guestCartKey = window.localStorage.getItem('guestCartId');
    if (guestCartKey) {
      window.localStorage.removeItem(`cart_guest_${guestCartKey}`);
    }
    const storedUser = user?._id ?? user?.id ?? null;
    if (storedUser) {
      window.localStorage.removeItem(`cart_user_${storedUser}`);
    }
    window.dispatchEvent(new Event('foodhub-auth-change'));
    setUser(null);
    if (session) {
      signOut({ callbackUrl: '/' });
    } else {
      router.push('/');
    }
  }, [router, user, session]);

  const displayName = user?.name ?? user?.email ?? 'Account';

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/menu', label: 'Menu', icon: UtensilsCrossed },
    { href: '/about', label: 'About Us', icon: Info },
    { href: '/contactus', label: 'Contact Us', icon: Phone },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200/50' : 'bg-transparent'
        }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo Section */}
          <Link
            href="/"
            className="flex items-center space-x-0 hover:scale-105 transition-all duration-300 group animate-fade-in z-10"
          >
            <Image
              src="https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771251924/logo1_glrj1h.png"
              alt="FoodHive Logo"
              width={100}
              height={60}
              priority
              className="h-12 w-auto sm:h-16 drop-shadow-lg group-hover:drop-shadow-xl transition-all duration-300"
            />
            <Image
              src="https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771251946/Gemini_Generated_Image_phtgnxphtgnxphtg_1_gflowf.png"
              alt="FoodHub Text"
              width={70}
              height={60}
              priority
              className="h-12 w-auto sm:h-16 drop-shadow-lg group-hover:drop-shadow-xl transition-all duration-300"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center space-x-1 animate-fade-in">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant="ghost"
                    className={`group relative flex items-center space-x-2 px-4 py-2 transition-all duration-300 rounded-xl ${isActive(link.href)
                      ? 'bg-gray-50 text-gray-900 font-bold'
                      : 'hover:bg-gray-50'
                      }`}
                  >
                    <Icon
                      className={`h-4 w-4 transition-all duration-300 ${isActive(link.href) ? 'text-gray-900' : 'text-gray-600 group-hover:text-gray-900'
                        }`}
                    />
                    <span
                      className={`font-semibold transition-colors ${isActive(link.href) ? 'text-gray-900' : 'text-gray-700 group-hover:text-gray-900'
                        }`}
                    >
                      {link.label}
                    </span>
                    {isActive(link.href) && (
                      <div
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 rounded-full"
                        style={{ backgroundColor: '#a6ba3f' }}
                      />
                    )}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Desktop Right Section - Cart & User */}
          <div className="hidden lg:flex items-center space-x-3 animate-slide-in-right">
            {/* Cart Button */}
            <Link href="/cart">
              <Button
                variant="ghost"
                size="sm"
                className="group relative flex items-center space-x-2 border-2 border-transparent hover:border-gray-200 hover:bg-gray-50 transition-all duration-300 rounded-xl px-4 py-2"
              >
                <ShoppingCart className="h-5 w-5 group-hover:scale-110 transition-all duration-300" style={{ color: '#a6ba3f' }} />
                <span className="font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">Cart</span>
                {getTotalItems() > 0 && (
                  <Badge
                    className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-white text-xs font-bold border-2 border-white shadow-lg animate-bounce-subtle"
                    style={{ backgroundColor: '#a6ba3f' }}
                  >
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* User Section */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="group flex items-center space-x-2 border-2 border-transparent hover:border-gray-200 hover:bg-gray-50 transition-all duration-300 rounded-xl px-4 py-2"
                  >
                    <div className="relative">
                      <User className="h-5 w-5 group-hover:scale-110 transition-all duration-300" style={{ color: '#a6ba3f' }} />
                      <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full border border-white animate-pulse" />
                    </div>
                    <span className="max-w-[8rem] truncate text-left font-semibold text-gray-700 group-hover:text-gray-900 transition-colors">
                      {displayName}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 border-2 border-gray-200 shadow-xl rounded-xl bg-white animate-scale-in">
                  <DropdownMenuLabel className="max-w-full truncate text-gray-900 font-bold bg-gray-50 rounded-t-lg">
                    {displayName}
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      router.push('/orders');
                    }}
                    className="hover:bg-gray-50 cursor-pointer transition-all duration-300 group"
                  >
                    <ClipboardList className="mr-2 h-4 w-4 text-gray-700 group-hover:scale-110 transition-transform" />
                    <span className="font-medium">Track orders</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-gray-200" />
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      handleLogout();
                    }}
                    className="hover:bg-red-50 text-red-600 cursor-pointer transition-all duration-300 group"
                  >
                    <LogOut className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                    <span className="font-medium">Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                type="button"
                size="sm"
                className="group flex items-center space-x-2 text-white font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 rounded-xl border-0 px-5 py-2"
                style={{ backgroundColor: '#7d853a' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                onClick={() => handleOpen('login')}
              >
                <LogIn className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                <span>Login</span>
              </Button>
            )}
          </div>

          {/* Mobile Right Section - Cart, Login & Hamburger */}
          <div className="flex lg:hidden items-center space-x-2">
            {/* Mobile Cart */}
            <Link href="/cart">
              <Button variant="ghost" size="sm" className="relative p-2 hover:bg-gray-50 transition-all rounded-xl">
                <ShoppingCart className="h-5 w-5" style={{ color: '#a6ba3f' }} />
                {getTotalItems() > 0 && (
                  <Badge
                    className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 text-white text-[10px] font-bold border border-white"
                    style={{ backgroundColor: '#7d853a' }}
                  >
                    {getTotalItems()}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* Mobile Login/User */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="relative p-2 hover:bg-gray-50 transition-all rounded-xl">
                    <User className="h-5 w-5" style={{ color: '#a6ba3f' }} />
                    <div className="absolute bottom-1 right-1 w-2 h-2 bg-green-400 rounded-full border border-white" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 border-2 border-gray-200 shadow-xl rounded-xl bg-white animate-scale-in">
                  <DropdownMenuLabel className="max-w-full truncate text-gray-900 font-bold bg-gray-50">
                    {displayName}
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      router.push('/orders');
                    }}
                    className="hover:bg-gray-50 cursor-pointer"
                  >
                    <ClipboardList className="mr-2 h-4 w-4 text-gray-700" />
                    <span className="font-medium">Track orders</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-gray-200" />
                  <DropdownMenuItem
                    onSelect={(event) => {
                      event.preventDefault();
                      handleLogout();
                    }}
                    className="hover:bg-red-50 text-red-600 cursor-pointer"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span className="font-medium">Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="p-2 hover:bg-gray-50 transition-all rounded-xl"
                onClick={() => handleOpen('login')}
              >
                <LogIn className="h-5 w-5" style={{ color: '#7d853a' }} />
              </Button>
            )}

            {/* Hamburger Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-gray-50 transition-all rounded-xl"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6 text-gray-700" /> : <Menu className="h-6 w-6 text-gray-700" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-500 ease-in-out ${mobileMenuOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0'
            }`}
        >
          <div className="flex flex-col space-y-2 pt-4 animate-slide-down border-t border-gray-200">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href} onClick={() => setMobileMenuOpen(false)}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start flex items-center space-x-3 px-4 py-3 transition-all duration-300 rounded-xl ${isActive(link.href)
                      ? 'bg-gray-50 text-gray-900 font-bold'
                      : 'hover:bg-gray-50'
                      }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${isActive(link.href) ? 'text-gray-900' : 'text-gray-600'}`}
                    />
                    <span className={`font-semibold ${isActive(link.href) ? 'text-gray-900' : 'text-gray-700'}`}>
                      {link.label}
                    </span>
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <Dialog
        open={loginOpen}
        onOpenChange={(open) => {
          if (open) {
            const query = variant === 'signup' ? '?mode=signup' : '';
            router.push(`/login${query}`);
          } else {
            router.push('/');
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <LoginDialogContent
            variant={variant}
            onSubmit={() => router.push('/')}
            onToggleVariant={(nextVariant) => {
              setVariant(nextVariant);
              const query = nextVariant === 'signup' ? '?mode=signup' : '';
              router.replace(`/login${query}`);
            }}
          />
        </DialogContent>
      </Dialog>

      <style jsx global>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-in-right {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes bounce-subtle {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-3px);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-slide-in-right {
          animation: slide-in-right 0.6s ease-out;
        }

        .animate-slide-down {
          animation: slide-down 0.4s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }

        .animate-bounce-subtle {
          animation: bounce-subtle 2s ease-in-out infinite;
        }
      `}</style>
    </nav>
  );
}
