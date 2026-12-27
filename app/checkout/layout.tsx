import type { Metadata } from "next";

// ⭐ Cloudinary image used for OG + Twitter previews
const CHECKOUT_OG_IMAGE =
  "https://res.cloudinary.com/dmls6aaof/image/upload/v1764849903/foodhub/images/fgdbomsmgcimwzdn7jnn.jpg";

export const metadata: Metadata = {
  title: "Checkout | Secure Payment | FoodHive",
  description:
    "Complete your order securely using UPI, Google Pay, PhonePe, Paytm, or Cash on Delivery. Fast and secure checkout experience at FoodHive.",
  keywords: [
    "checkout",
    "secure payment",
    "online food payment",
    "UPI payment",
    "Google Pay",
    "PhonePe",
    "Paytm",
    "cash on delivery",
    "order confirmation",
    "restaurant checkout",
  ],

  // ⭐ Checkout pages must not be indexed (SEO best practice)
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
    title: "Checkout | Secure Payment",
    description:
      "Complete your order securely with UPI, Google Pay, PhonePe, Paytm, or Cash on Delivery.",
    url: "https://www.poppysrestaurant.in/checkout",
    type: "website",
    siteName: "FoodHive",
    locale: "en_US",
    images: [
      {
        url: CHECKOUT_OG_IMAGE, // ⭐ Required: absolute image URL
        width: 1200,
        height: 630,
        alt: "FoodHive Checkout",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Checkout | Secure Payment",
    description:
      "Pay securely with multiple payment options including UPI and Cash on Delivery.",
    images: [CHECKOUT_OG_IMAGE],
    creator: "@FoodHive",
  },
};

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
