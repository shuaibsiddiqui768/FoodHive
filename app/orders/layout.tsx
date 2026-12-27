import type { Metadata } from "next";

// ⭐ Cloudinary image for OG & Twitter preview
const ORDERS_OG_IMAGE =
  "https://res.cloudinary.com/dmls6aaof/image/upload/v1764849903/foodhub/images/fgdbomsmgcimwzdn7jnn.jpg";

export const metadata: Metadata = {
  title: "Track Your Orders | Real-time Food Order Status",
  description:
    "Track your food orders in real-time. View order status, preparation progress, and estimated delivery time from FoodHive.",
  keywords: [
    "track order",
    "order tracking",
    "live food order status",
    "delivery tracking",
    "order updates",
    "food delivery status",
    "FoodHive order tracking",
  ],

  // ⭐ Correct for user-specific pages — prevents indexing
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      "max-image-preview": "none",
    },
  },

  openGraph: {
    title: "Track Your Orders | Live Status Updates",
    description:
      "Track your food orders in real-time with live status updates and estimated delivery time.",
    url: "https://www.poppysrestaurant.in/orders",
    type: "website",
    siteName: "FoodHive",
    locale: "en_US",
    images: [
      {
        url: ORDERS_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FoodHive Order Tracking",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Track Your Orders | FoodHive",
    description:
      "Live tracking for your food orders with real-time preparation and delivery updates.",
    images: [ORDERS_OG_IMAGE],
    creator: "@FoodHive",
  },
};

export default function OrdersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
