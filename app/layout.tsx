import "./globals.css";
import "react-toastify/dist/ReactToastify.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { CartProvider } from "@/contexts/CartContext";
import { OrdersProvider } from "@/contexts/OrdersContext";
import { Toaster } from "@/components/ui/toaster";
import AuthProvider from "@/components/AuthProvider";
import { ToastContainer } from "react-toastify";

const inter = Inter({ subsets: ["latin"] });

// ⭐ High-quality OG image for all previews (Cloudinary)
const OG_IMAGE_URL =
  "https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771271386/emini_Generated_Image_sifu9hsifu9hsifu_1_snaazd.png";

export const metadata: Metadata = {
  title: {
    default: "FoodHive – Taste the Joy!",
    template: "%s | FoodHive",
  },

  description:
    "Order fresh and delicious food from FoodHive. Fast delivery, premium ingredients, and the best dining experience in town. Try our pizzas, burgers, shakes, and more!",

  keywords: [
    "FoodHive",
    "FoodHive Restaurant",
    "Best restaurant near me",
    "Food delivery India",
    "Online food order",
    "Cafe near me",
    "Restaurant in India",
    "Order Pizza Online",
    "Snacks and beverages",
    "Fresh food delivery",
    "Next.js food delivery app",
  ],

  applicationName: "FoodHive",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",

  authors: [{ name: "FoodHive" }],
  creator: "FoodHive Team",
  publisher: "FoodHive",

  metadataBase: new URL("https://www.poppysrestaurant.in/"),

  alternates: {
    canonical: "https://www.poppysrestaurant.in/",
  },

  viewport:
    "width=device-width, initial-scale=1.0, maximum-scale=5, viewport-fit=cover",

  icons: {
    icon: OG_IMAGE_URL,
    apple: OG_IMAGE_URL,
    shortcut: OG_IMAGE_URL,
  },

  themeColor: "#7d853a",

  // ⭐ Open Graph (Facebook, WhatsApp, LinkedIn)
  openGraph: {
    title: "FoodHive – Fast & Fresh Food Delivery",
    description:
      "Order your favourite dishes from FoodHive. Fast delivery, premium taste, and fresh ingredients.",
    url: "https://www.poppysrestaurant.in/",
    siteName: "FoodHive",

    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "FoodHive Banner",
      },
    ],

    locale: "en_US",
    type: "website",
  },

  // ⭐ Twitter preview card
  twitter: {
    card: "summary_large_image",
    title: "FoodHive – Fast & Fresh Food Delivery",
    description:
      "Order your favourite meals from FoodHive. Try the best pizzas, burgers, and beverages!",
    images: [OG_IMAGE_URL],
    creator: "@FoodHive",
  },

  // ⭐ Additional SEO fields
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },

  category: "Food & Restaurant",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      {/* ⭐ Structured Data for Google SEO */}
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Restaurant",
              name: "FoodHive",
              image: OG_IMAGE_URL,
              url: "https://www.poppysrestaurant.in/",
              servesCuisine: [
                "Indian",
                "Fast Food",
                "Pizza",
                "Beverages",
                "Snacks",
              ],
              address: {
                "@type": "Sahabganj, Rampath Ayodhya near (Punjab & Sind Bank, SSV School)",
                addressCountry: "40-250",
              },
              priceRange: "₹₹",
              telephone: "+91 6307799661 ",
            }),
          }}
        />
      </head>

      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <OrdersProvider>
              {children}

              {/* Toast Notification UI */}
              <Toaster />
              <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                pauseOnFocusLoss
                draggable
                pauseOnHover
              />
            </OrdersProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
