# NULL FASHIONS — Zero Limits
## Premium E-Commerce Website

Built by **Dark Empire Technologies (D.E.T)**

---

## 🚀 Quick Start

### 1. Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project: `null-fashions`
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database** → Start in production mode
5. Copy your config from Project Settings → Your Apps → Web

### 2. Configure `firebase-config.js`

Open `/firebase-config.js` and replace all placeholder values:

```js
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "null-fashions.firebaseapp.com",
  projectId: "null-fashions",
  storageBucket: "null-fashions.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

const PAYSTACK_PUBLIC_KEY = "pk_live_YOUR_KEY"; // or pk_test_ for testing
```

### 3. Firestore Security Rules

Paste these rules in Firebase Console → Firestore → Rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users can read/write their own doc
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Products: public read, admin write
    match /products/{id} {
      allow read: if true;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Categories: public read, admin write
    match /categories/{id} {
      allow read: if true;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Coupons: authenticated read, admin write
    match /coupons/{id} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Orders: user reads own, admin reads all, authenticated creates
    match /orders/{id} {
      allow create: if request.auth != null || true; // allow guest checkout
      allow read: if request.auth != null && (
        resource.data.userId == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
      allow update: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Reviews: public read, authenticated write
    match /reviews/{id} {
      allow read: if true;
      allow create: if request.auth != null;
    }

    // Settings: public read, admin write
    match /settings/{id} {
      allow read: if true;
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Newsletter: authenticated write
    match /newsletter/{email} {
      allow write: if true;
    }
  }
}
```

### 4. Create Your Admin Account

1. Go to `/pages/login.html` → Create Account with your admin email
2. In Firebase Console → Firestore → `users` collection
3. Find your user document and change `role` from `"customer"` to `"admin"`
4. Now go to `/admin/login.html` and sign in

### 5. Paystack Setup

1. Create account at [paystack.com](https://paystack.com)
2. Get your **Public Key** from Dashboard → Settings → API Keys
3. Replace `pk_test_YOUR_PAYSTACK_PUBLIC_KEY` in:
   - `/firebase-config.js`
   - `/pages/checkout.html` (the `PaystackPop.setup` call)

---

## 📁 File Structure

```
null-fashions/
├── index.html                  ← Homepage
├── firebase-config.js          ← 🔑 Config (update this first)
├── robots.txt
├── sitemap.xml
│
├── css/
│   └── main.css                ← All styles + themes + animations
│
├── js/
│   ├── firebase-services.js    ← All Firestore + Auth operations
│   └── utils.js                ← Cart, Toast, Theme, Paystack, etc.
│
├── components/
│   ├── inject.js               ← Navbar, Footer, Search Modal, WhatsApp
│   └── README.md
│
├── pages/
│   ├── shop.html               ← Shop with filters + search + sort
│   ├── product.html            ← Product detail + reviews + related
│   ├── category.html           ← Dynamic category pages
│   ├── cart.html               ← Cart with coupons
│   ├── checkout.html           ← Checkout + Paystack
│   ├── order-success.html      ← Post-payment confirmation
│   ├── login.html              ← Login + Register + Forgot password
│   ├── dashboard.html          ← User account + orders + wishlist
│   ├── track.html              ← Order tracking
│   ├── wishlist.html           ← Wishlist page
│   ├── faq.html                ← FAQ accordion
│   ├── privacy.html            ← Privacy policy
│   └── terms.html              ← Terms of service
│
├── admin/
│   ├── login.html              ← Admin-only login
│   ├── admin-layout.js         ← Sidebar + topbar injector
│   ├── dashboard.html          ← Stats + recent orders + top products
│   ├── products.html           ← Full CRUD for products
│   ├── categories.html         ← Full CRUD for categories
│   ├── orders.html             ← Order management + status updates
│   ├── coupons.html            ← Coupon CRUD
│   ├── users.html              ← User management
│   └── settings.html           ← Site-wide settings
│
└── assets/
    └── favicon.svg
```

---

## 🛍 Adding Products (Admin)

1. Sign in at `/admin/login.html`
2. Go to **Products → Add Product**
3. Fill in:
   - **Product Name**: e.g. "Null Essentials Hoodie"
   - **Price**: e.g. `25000` (in Naira)
   - **Image URL**: e.g. `https://files.catbox.moe/yourimage.jpg`
   - **Category**: Hoodies / Tees / etc.
   - **Sizes**: Check all applicable
   - **Supplier**: Manual (direct stock), Printful, or Printify
   - **Flags**: Featured, Newly Added, Best Seller, Limited Drop

---

## 💳 Payment Flow

```
Customer → Cart → Checkout form → Paystack popup
→ Payment success → createOrder(status: 'pending')
→ Paystack callback → updateOrder(status: 'paid')
→ POD check:
    if supplier == 'printful' → log Printful order (server-side)
    if supplier == 'printify' → log Printify order (server-side)
→ Redirect to /pages/order-success.html
```

> **Note**: Printful and Printify API calls should be moved to Firebase Cloud Functions in production to keep API keys server-side.

---

## 🎨 Brand Colors

| Name   | Hex       |
|--------|-----------|
| Black  | `#000000` |
| Gold   | `#D4AF37` |
| Silver | `#C0C0C0` |
| White  | `#FFFFFF` |

---

## 🌐 Deployment

### Option A: Firebase Hosting (Recommended)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting  # select null-fashions project, set public dir to "."
firebase deploy
```

### Option B: Vercel

```bash
npm install -g vercel
cd null-fashions
vercel --prod
```

### Option C: Netlify

Drag and drop the `null-fashions` folder into [app.netlify.com](https://app.netlify.com/drop)

---

## 🔒 Security Checklist

- [ ] Firebase Firestore rules applied (see above)
- [ ] Paystack **live** key set for production
- [ ] Admin account created and role set to `admin` in Firestore
- [ ] POD API calls moved to Cloud Functions
- [ ] Firebase App Check enabled for production

---

## 🧩 Firestore Collections

| Collection   | Purpose                          |
|--------------|----------------------------------|
| `users`      | Customer profiles, roles         |
| `products`   | All product data                 |
| `categories` | Shop categories                  |
| `orders`     | All orders with status tracking  |
| `coupons`    | Discount codes                   |
| `reviews`    | Product reviews                  |
| `settings`   | Global site config               |
| `newsletter` | Newsletter subscribers           |

---

Built with 🖤 by **Dark Empire Technologies**  
*Zero Limits.*
