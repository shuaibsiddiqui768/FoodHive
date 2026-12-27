import { Metadata } from "next";

// ⭐ Cloudinary image for OG & Twitter preview
const CART_OG_IMAGE =
  "https://res.cloudinary.com/dmls6aaof/image/upload/v1764849903/foodhub/images/fgdbomsmgcimwzdn7jnn.jpg";

export const metadata: Metadata = {
  title: "Shopping Cart | FoodHive",
  description:
    "Review your food items, adjust quantities, and proceed to checkout. Choose dine-in, takeaway, or delivery options at FoodHive.",
  keywords: [
    "shopping cart",
    "food cart",
    "checkout",
    "order summary",
    "online food order",
    "restaurant cart",
    "delivery order",
    "dine-in food checkout",
  ],

  // ⭐ Cart page should not be indexed
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      "max-image-preview": "none",
    },
  },

  authors: [{ name: "FoodHive" }],
  creator: "FoodHive",
  publisher: "FoodHive",



  openGraph: {
    title: "Shopping Cart | FoodHive",
    description:
      "Review your selected food items and proceed to checkout. Enjoy fast ordering with dine-in, delivery, and takeaway options.",
    url: "https://www.poppysrestaurant.in/cart",
    type: "website",
    siteName: "FoodHive",
    locale: "en_US",
    images: [
      {
        url: CART_OG_IMAGE, // ⭐ Absolute URL required for link previews
        width: 1200,
        height: 630,
        alt: "FoodHive - Shopping Cart",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Shopping Cart | FoodHive",
    description:
      "Check your food order summary and proceed to checkout quickly and easily.",
    images: [CART_OG_IMAGE],
    creator: "@FoodHive",
  },
};

export default function CartLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
