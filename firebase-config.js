// ============================================================
// NULL FASHIONS — Firebase Configuration
// Replace these values with your actual Firebase project config
// ============================================================
const firebaseConfig = {
  apiKey: "AIzaSyDHrfpiZrbiswefvJZu1OMQ6SuAIAvxcwA",
  authDomain: "wealthfashions.firebaseapp.com",
  projectId: "wealthfashions",
  storageBucket: "wealthfashions.firebasestorage.app",
  messagingSenderId: "957995868670",
  appId: "1:957995868670:web:3c6ddde7ecc2e3b26fe0af"
};

// Paystack Public Key
const PAYSTACK_PUBLIC_KEY = "pk_test_YOUR_PAYSTACK_PUBLIC_KEY";

// Printful API Key (used in backend / Cloud Functions)
const PRINTFUL_API_KEY = "YOUR_PRINTFUL_API_KEY";

// Printify API Key
const PRINTIFY_API_KEY = "YOUR_PRINTIFY_API_KEY";
const PRINTIFY_SHOP_ID = "YOUR_PRINTIFY_SHOP_ID";

// Site config
const SITE_CONFIG = {
  siteName: "Null Fashions",
  tagline: "Zero Limits",
  currency: "NGN",
  currencySymbol: "₦",
  whatsapp: "2347030626048",
  email: "darkempiretech@gmail.com",
  shippingFee: 2800,
  freeShippingThreshold: 50000
};

export { firebaseConfig, PAYSTACK_PUBLIC_KEY, PRINTFUL_API_KEY, PRINTIFY_API_KEY, PRINTIFY_SHOP_ID, SITE_CONFIG };
