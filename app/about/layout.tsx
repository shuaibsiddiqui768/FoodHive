import { Metadata } from "next";

// ⭐ High-quality Cloudinary OG Image
const ABOUT_OG_IMAGE =
  "https://res.cloudinary.com/dsb0vh0vu/image/upload/v1771271386/emini_Generated_Image_sifu9hsifu9hsifu_1_snaazd.png";

export const metadata: Metadata = {
  title: "About Us | FoodHive | Quality Food & Events",
  description:
    "Discover the story of FoodHive — serving hygienic, delicious food and offering premium event catering services. Learn about our vision, quality standards, and commitment to fresh dining experiences.",
  keywords: [
    "About FoodHive",
    "About FoodHive",
    "Restaurant story",
    "Hygienic restaurant",
    "Event catering services",
    "Best food delivery",
    "Healthy food restaurant",
    "Cafe near me",
    "Premium catering services",
  ],

  authors: [{ name: "FoodHive" }],
  creator: "FoodHive",
  publisher: "FoodHive",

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
    title: "About FoodHive | Quality Food & Events",
    description:
      "Learn more about FoodHive — serving healthy, freshly prepared dishes and offering reliable catering services .",
    type: "website",
    siteName: "FoodHive",
    locale: "en_US",

    images: [
      {
        url: ABOUT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FoodHive - About Us Preview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "About FoodHive",
    description:
      "Discover our commitment to quality, fresh ingredients, and top-notch customer experience.",
    creator: "@FoodHive",
    images: [ABOUT_OG_IMAGE],
  },

  alternates: {
    canonical: "/about",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
