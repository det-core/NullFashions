// ============================================================
// NULL FASHIONS — Firebase Services
// ============================================================
import { firebaseConfig } from '../firebase-config.js';

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore, collection, doc, getDoc, getDocs, addDoc, setDoc,
  updateDoc, deleteDoc, query, where, orderBy, limit, startAfter,
  onSnapshot, increment, arrayUnion, arrayRemove, serverTimestamp,
  writeBatch, runTransaction, getCountFromServer
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ─── Auth ────────────────────────────────────────────────────
export const loginUser = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

export const registerUser = async (email, password, displayName) => {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  await setDoc(doc(db, 'users', cred.user.uid), {
    uid: cred.user.uid, email, displayName,
    role: 'customer', createdAt: serverTimestamp(),
    disabled: false, orders: [], wishlist: [], addresses: []
  });
  return cred;
};

export const logoutUser = () => signOut(auth);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
export const onAuthChange = (cb) => onAuthStateChanged(auth, cb);

export const getCurrentUser = () => auth.currentUser;

export const getUserDoc = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const updateUserDoc = (uid, data) =>
  updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });

export const isAdmin = async (uid) => {
  const user = await getUserDoc(uid);
  return user?.role === 'admin';
};

// ─── Products ────────────────────────────────────────────────
export const getProducts = async (filters = {}) => {
  let q = collection(db, 'products');
  const constraints = [];
  if (filters.category) constraints.push(where('category', '==', filters.category));
  if (filters.featured) constraints.push(where('featured', '==', true));
  if (filters.newlyAdded) constraints.push(where('newlyAdded', '==', true));
  if (filters.bestSeller) constraints.push(where('bestSeller', '==', true));
  if (filters.limitedDrop) constraints.push(where('limitedDrop', '==', true));
  if (filters.orderByField) constraints.push(orderBy(filters.orderByField, filters.orderDir || 'desc'));
  if (filters.limitCount) constraints.push(limit(filters.limitCount));
  if (filters.after) constraints.push(startAfter(filters.after));
  const snap = await getDocs(query(q, ...constraints));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getProduct = async (id) => {
  const snap = await getDoc(doc(db, 'products', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const addProduct = (data) =>
  addDoc(collection(db, 'products'), { ...data, createdAt: serverTimestamp(), views: 0, sales: 0 });

export const updateProduct = (id, data) =>
  updateDoc(doc(db, 'products'), { ...data, updatedAt: serverTimestamp() });

export const deleteProduct = (id) => deleteDoc(doc(db, 'products', id));

export const incrementProductViews = (id) =>
  updateDoc(doc(db, 'products', id), { views: increment(1) });

// ─── Categories ──────────────────────────────────────────────
export const getCategories = async () => {
  const snap = await getDocs(query(collection(db, 'categories'), orderBy('order', 'asc')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const addCategory = (data) =>
  addDoc(collection(db, 'categories'), { ...data, createdAt: serverTimestamp() });

export const updateCategory = (id, data) =>
  updateDoc(doc(db, 'categories', id), data);

export const deleteCategory = (id) => deleteDoc(doc(db, 'categories', id));

// ─── Orders ──────────────────────────────────────────────────
export const createOrder = async (orderData) => {
  const ref = await addDoc(collection(db, 'orders'), {
    ...orderData, createdAt: serverTimestamp(),
    status: 'pending', invoiceNumber: `NF-${Date.now()}`
  });
  return ref.id;
};

export const getOrder = async (id) => {
  const snap = await getDoc(doc(db, 'orders', id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getUserOrders = async (uid) => {
  const snap = await getDocs(query(
    collection(db, 'orders'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc')
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getAllOrders = async () => {
  const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const updateOrderStatus = (id, status, extra = {}) =>
  updateDoc(doc(db, 'orders', id), { status, ...extra, updatedAt: serverTimestamp() });

// ─── Coupons ─────────────────────────────────────────────────
export const getCoupon = async (code) => {
  const snap = await getDocs(query(collection(db, 'coupons'), where('code', '==', code.toUpperCase())));
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
};

export const getAllCoupons = async () => {
  const snap = await getDocs(collection(db, 'coupons'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const addCoupon = (data) =>
  addDoc(collection(db, 'coupons'), { ...data, usedCount: 0, createdAt: serverTimestamp() });

export const updateCoupon = (id, data) => updateDoc(doc(db, 'coupons', id), data);
export const deleteCoupon = (id) => deleteDoc(doc(db, 'coupons', id));

export const incrementCouponUsage = (id) =>
  updateDoc(doc(db, 'coupons', id), { usedCount: increment(1) });

// ─── Reviews ─────────────────────────────────────────────────
export const getProductReviews = async (productId) => {
  const snap = await getDocs(query(
    collection(db, 'reviews'),
    where('productId', '==', productId),
    orderBy('createdAt', 'desc')
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const addReview = (data) =>
  addDoc(collection(db, 'reviews'), { ...data, createdAt: serverTimestamp() });

// ─── Wishlist ────────────────────────────────────────────────
export const toggleWishlist = async (uid, productId) => {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  const wishlist = snap.data()?.wishlist || [];
  const inList = wishlist.includes(productId);
  await updateDoc(ref, {
    wishlist: inList ? arrayRemove(productId) : arrayUnion(productId)
  });
  return !inList;
};

// ─── Settings ────────────────────────────────────────────────
export const getSettings = async () => {
  const snap = await getDoc(doc(db, 'settings', 'global'));
  return snap.exists() ? snap.data() : {};
};

export const updateSettings = (data) =>
  setDoc(doc(db, 'settings', 'global'), data, { merge: true });

// ─── Newsletter ──────────────────────────────────────────────
export const subscribeNewsletter = (email) =>
  setDoc(doc(db, 'newsletter', email), { email, subscribedAt: serverTimestamp() });

// ─── Users (Admin) ───────────────────────────────────────────
export const getAllUsers = async () => {
  const snap = await getDocs(collection(db, 'users'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const disableUser = (uid, disabled) =>
  updateDoc(doc(db, 'users', uid), { disabled });
