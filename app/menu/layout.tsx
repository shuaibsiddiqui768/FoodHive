import { Metadata } from "next";

// ⭐ High-quality Cloudinary OG image for previews
const MENU_OG_IMAGE =
  "https://res.cloudinary.com/dmls6aaof/image/upload/v1764849903/foodhub/images/fgdbomsmgcimwzdn7jnn.jpg";

export const metadata: Metadata = {
  title: "Browse Menu | FoodHive | Fresh & Delicious Food",
  description:
    "Explore FoodHive full menu including pizzas, burgers, pasta, shakes, salads, snacks, beverages, desserts, and more. Fresh ingredients, premium taste. Order online now!",
  keywords: [
    "restaurant menu",
    "food menu Ayodhya",
    "pizzas",
    "burgers",
    "pasta",
    "snacks",
    "cafe menu",
    "meals",
    "order food online",
    "FoodHive menu",
    "best food near me",
  ],

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },



  openGraph: {
    title: "Browse Our Menu | FoodHive",
    description:
      "Explore our full range of delicious dishes — pizzas, burgers, pasta, salads, shakes, and more. Freshly prepared using high-quality ingredients.",
    type: "website",
    siteName: "FoodHive",
    locale: "en_US",
    url: "https://www.poppysrestaurant.in/menu",
    images: [
      {
        url: MENU_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FoodHive Menu Preview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Browse Our Menu | FoodHive",
    description:
      "Discover delicious dishes including pizza, pasta, burgers, shakes, and more at FoodHive.",
    creator: "@FoodHive",
    images: [MENU_OG_IMAGE],
  },

  alternates: {
    canonical: "/menu",
  },
};

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
