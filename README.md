# Poppy's Restaurant & Cafe 🍕🍔

Welcome to the official repository for **Poppy's Restaurant & Cafe**, a full-featured, modern web application for online food ordering, table management, and restaurant operations.

## 🌐 Live Demo
*   **Main Website:** [www.poppysrestaurant.in](https://www.poppysrestaurant.in/)
*   **Vercel Mirror:** [poppys.vercel.app](https://poppys.vercel.app)

---

<img width="1898" height="890" alt="Screenshot 2026-02-08 224352" src="https://github.com/user-attachments/assets/33780ce0-d68d-4ab7-a8dc-ffeac3f496dd" />
<img width="1897" height="907" alt="2" src="https://github.com/user-attachments/assets/fc433c49-2eea-4953-9457-7b4a2ea4f780" />


## ✨ Features

### 🍽️ Customer-Facing Frontend
*   **Interactive Menu:** Browse food items across multiple categories (Pizza, Burgers, Pasta, etc.) with real-time availability status.
*   **Smart Search & Filtering:** Quickly find your favorite dishes with category-based filtering.
*   **Shopping Cart:** seamless add-to-cart experience with quantity management.
*   **Checkout System:** Support for both **Takeaway** and **Delivery** options.
*   **Coupon System:** Apply discount codes during checkout to save on orders.
*   **Real-time Order Tracking:** Track your order from "Confirmed" to "Ready" using real-time countdown timers and status updates.
*   **Responsive Design:** Fully optimized for Mobile, Tablet, and Desktop views.
*   **User Authentication:** Secure login via Google OAuth (via NextAuth).
*   **Banquet & Services:** Information and booking details for banquet hall services.
  
<img width="1327" height="912" alt="Screenshot 2026-02-08 224546" src="https://github.com/user-attachments/assets/86a247a1-5044-405f-948e-ac6715e240f8" />
<img width="1896" height="907" alt="Screenshot 2026-02-08 224700" src="https://github.com/user-attachments/assets/b17ec206-db27-4b46-87b6-304042335b1a" />
<img width="1897" height="907" alt="Screenshot 2026-02-08 224957" src="https://github.com/user-attachments/assets/2a381251-70ca-4b47-bd2b-2c31c4bb2b21" />

### 🔐 Admin Dashboard
*   **Total Control:** Manage everything from food items to banners and staff.
*   **Order Management:** Real-time dashboard for managing incoming orders (Confirming, Preparing, Out for Delivery/Ready).
*   **Food CRUD:** Add, edit, or delete dishes with image uploads via Cloudinary.
*   **Category Management:** Dynamically manage menu categories.
*   **Coupon Management:** Create, expire, and track discount coupons.
*   **QR Code Management:** Generate and manage QR codes for table-based ordering.
*   **Table Management:** Monitor and manage physical table statuses.
*   **Banner Management:** Control the homepage hero section directly from the panel.
*   **Waiter Management:** Dedicated portal for restaurant staff.

<img width="1918" height="903" alt="Screenshot 2026-02-08 225111" src="https://github.com/user-attachments/assets/841f4b82-bf30-4b2a-be1f-fb32acbb242c" />
<img width="1887" height="908" alt="Screenshot 2026-02-08 224906" src="https://github.com/user-attachments/assets/170a2084-b134-462d-9d6b-ba812f230289" />

### 🕴️ Waiter Portal
*   Specialized interface for waiters to manage table orders and track statuses efficiently.

  <img width="1915" height="911" alt="Screenshot 2026-02-08 225211" src="https://github.com/user-attachments/assets/70090f92-0b13-41fa-8390-3a4a0bf46256" />


### 🖥️ Desktop Support
*   **Electron Integration:** A dedicated desktop app for admins to run on local restaurant hardware for better performance and persistence.

---


## 🛠️ Tech Stack

*   **Frontend:** [Next.js](https://nextjs.org/) (App Router), [React](https://reactjs.org/), [Tailwind CSS](https://tailwindcss.com/)
*   **Backend:** [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction), [Node.js](https://nodejs.org/)
*   **Database:** [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/) ODM
*   **Authentication:** [NextAuth.js](https://next-auth.js.org/) (Google Provider)
*   **Real-time:** [Socket.io](https://socket.io/) for instant order notifications
*   **Image Hosting:** [Cloudinary](https://cloudinary.com/)
*   **Desktop App:** [Electron](https://www.electronjs.org/)
*   **Testing:** [Playwright](https://playwright.dev/) for E2E testing
*   **Components:** [Radix UI](https://www.radix-ui.com/) / [Shadcn UI](https://ui.shadcn.com/)
*   **Animations:** [Framer Motion](https://www.framer.com/motion/)

---

## 📂 Project Structure

```text
├── app/                 # Next.js App Router (Pages & API Routes)
│   ├── admin/           # Admin Dashboard pages
│   ├── api/             # Backend API endpoints
│   ├── cart/            # Shopping cart management
│   ├── checkout/        # Order placement flow
│   ├── waiters/         # Waiter-specific portal
│   └── ...              # Legal and informational pages
├── components/          # Reusable React components (UI & Complex logic)
├── models/              # Mongoose Database Schemas (Order, Food, User, etc.)
├── lib/                 # Utility functions, MongoDB config, Socket setup
├── public/              # Static assets (Images, Icons)
├── scripts/             # Admin seeding and utility scripts
├── tests/               # E2E tests using Playwright
├── electron.js          # Electron main process configuration
└── package.json         # Project dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18+)
*   MongoDB Instance (Atlas or Local)
*   Cloudinary Account (for image uploads)
*   Google Developer Console project (for OAuth)

### Installation
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/shuaibsiddiqui768/poppys.git
    cd poppys
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env.local` file in the root directory and add the following:
    ```env
    # Database
    MONGODB_URI=your_mongodb_connection_string

    # API URLs
    NEXT_PUBLIC_API_URL=http://localhost:3000

    # Authentication
    GOOGLE_CLIENT_ID=your_google_client_id
    GOOGLE_CLIENT_SECRET=your_google_client_secret
    NEXTAUTH_SECRET=your_random_secret
    NEXTAUTH_URL=http://localhost:3000

    # Cloudinary
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_name
    CLOUDINARY_API_KEY=your_key
    CLOUDINARY_API_SECRET=your_secret

    # Custom Config
    NEXT_PUBLIC_ADMIN_PHONE_NUMBER=your_number
    NEXT_PUBLIC_UPI_ID=your_upi_id
    ```

4.  **Run Development Server:**
    ```bash
    npm run dev
    ```

---

## 📜 Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production server |
| `npm run electron-dev` | Starts both Next.js and Electron in dev mode |
| `npm run seed-admin` | Seeds the initial admin user into the database |
| `npm run lint` | Runs ESLint to check for code quality |

---

## 📦 Deployment

This project is optimized for deployment on **Vercel**. 
1.  Connect your GitHub repository to Vercel.
2.  Configure your Environment Variables in the Vercel Dashboard.
3.  Deploy!

---

## 📝 License
Proprietary. All rights reserved by **Poppy's Restaurant & Cafe**.

---
*Created by [Shuaib Siddiqui](https://github.com/shuaibsiddiqui768)*
