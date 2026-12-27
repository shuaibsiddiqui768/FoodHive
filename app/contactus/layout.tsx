import { Metadata } from "next";

// ⭐ High-quality Cloudinary OG image
const CONTACT_OG_IMAGE =
  "https://res.cloudinary.com/dmls6aaof/image/upload/v1764849903/foodhub/images/fgdbomsmgcimwzdn7jnn.jpg";

export const metadata: Metadata = {
  title: "Contact Us | FoodHive | Call, Visit & Connect",
  description:
    "Contact FoodHive in Lucknow. Reach us for food orders, reservations, catering services, and event bookings. Call +91 6306438696 or email poppys.Lucknow@gmail.com.",
  keywords: [
    "contact FoodHive",
    "Lucknow restaurant contact",
    "restaurant phone number",
    "event booking Lucknow",
    "restaurant email",
    "FoodHive contact",
    "catering contact",
    "food order contact",
    "restaurant address",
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

  authors: [{ name: "FoodHive" }],
  creator: "FoodHive",
  publisher: "FoodHive",



  openGraph: {
    title: "Contact FoodHive | Lucknow",
    description:
      "Get in touch with FoodHive for food orders, inquiries, reservations, catering, and party bookings. Located in Sahabganj, Rampath Lucknow.",
    type: "website",
    siteName: "FoodHive",
    locale: "en_US",
    url: "https://www.poppysrestaurant.in/contactus",
    images: [
      {
        url: CONTACT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FoodHive - Contact Us",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact FoodHive",
    description:
      "Call +91 6306438696 | Email poppys.Lucknow@gmail.com | Address: Sahabganj, Rampath Lucknow.",
    creator: "@FoodHive",
    images: [CONTACT_OG_IMAGE],
  },

  alternates: {
    canonical: "/contactus",
  },
};

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
