import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch
} from 'https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js';
import {
  ADMIN_EMAIL,
  ADMIN_SETUP_CODE,
  ALLOW_ADMIN_SIGNUP,
  defaultIndividualPrices,
  defaultPackages,
  defaultServices,
  firebaseConfig
} from './config.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

setPersistence(auth, browserLocalPersistence).catch(() => {});

const COLLECTIONS = {
  services: 'services',
  prices: 'individual_prices',
  packages: 'packages'
};

function getTimeValue(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value === 'number') return value;
  return 0;
}

function sortItems(items) {
  return [...items].sort((a, b) => getTimeValue(a.createdAt) - getTimeValue(b.createdAt));
}

function mapSnapshot(snapshot) {
  return sortItems(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
}

function servicePayload(data, keepCreatedAt = false) {
  const payload = {
    title: String(data.title || '').trim(),
    icon: String(data.icon || '').trim() || '✦',
    description: String(data.description || '').trim(),
    active: data.active !== false,
    updatedAt: serverTimestamp()
  };

  if (!keepCreatedAt) payload.createdAt = serverTimestamp();
  return payload;
}

function pricePayload(data, keepCreatedAt = false) {
  const payload = {
    title: String(data.title || '').trim(),
    price: String(data.price || '').trim(),
    tag: String(data.tag || '').trim(),
    description: String(data.description || '').trim(),
    active: data.active !== false,
    updatedAt: serverTimestamp()
  };

  if (!keepCreatedAt) payload.createdAt = serverTimestamp();
  return payload;
}

function packagePayload(data, keepCreatedAt = false) {
  const features = Array.isArray(data.features)
    ? data.features
    : String(data.features || '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean);

  const payload = {
    title: String(data.title || '').trim(),
    price: String(data.price || '').trim(),
    tag: String(data.tag || '').trim(),
    features,
    featured: !!data.featured,
    gold: !!data.gold,
    active: data.active !== false,
    updatedAt: serverTimestamp()
  };

  if (!keepCreatedAt) payload.createdAt = serverTimestamp();
  return payload;
}

export function subscribeToCollection(kind, onData, onError) {
  return onSnapshot(
    collection(db, COLLECTIONS[kind]),
    (snapshot) => onData(mapSnapshot(snapshot)),
    onError
  );
}

export function watchAuth(onChange) {
  return onAuthStateChanged(auth, onChange);
}

export async function loginAdmin(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function logoutAdmin() {
  return signOut(auth);
}

export async function registerAdminAccount(email, password, setupCode) {
  if (!ALLOW_ADMIN_SIGNUP) {
    throw new Error('signup-disabled');
  }

  if (String(email || '').trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    throw new Error('wrong-admin-email');
  }

  if (String(setupCode || '').trim() !== ADMIN_SETUP_CODE) {
    throw new Error('wrong-setup-code');
  }

  return createUserWithEmailAndPassword(auth, email, password);
}

export async function addService(data) {
  return addDoc(collection(db, COLLECTIONS.services), servicePayload(data));
}

export async function updateService(id, data) {
  return updateDoc(doc(db, COLLECTIONS.services, id), servicePayload(data, true));
}

export async function deleteService(id) {
  return deleteDoc(doc(db, COLLECTIONS.services, id));
}

export async function addPrice(data) {
  return addDoc(collection(db, COLLECTIONS.prices), pricePayload(data));
}

export async function updatePrice(id, data) {
  return updateDoc(doc(db, COLLECTIONS.prices, id), pricePayload(data, true));
}

export async function deletePrice(id) {
  return deleteDoc(doc(db, COLLECTIONS.prices, id));
}

export async function addPackage(data) {
  return addDoc(collection(db, COLLECTIONS.packages), packagePayload(data));
}

export async function updatePackage(id, data) {
  return updateDoc(doc(db, COLLECTIONS.packages, id), packagePayload(data, true));
}

export async function deletePackage(id) {
  return deleteDoc(doc(db, COLLECTIONS.packages, id));
}

export async function seedDefaultData() {
  const batch = writeBatch(db);

  defaultServices.forEach((item, index) => {
    batch.set(doc(db, COLLECTIONS.services, `service_${index + 1}`), servicePayload(item));
  });

  defaultIndividualPrices.forEach((item, index) => {
    batch.set(doc(db, COLLECTIONS.prices, `price_${index + 1}`), pricePayload(item));
  });

  defaultPackages.forEach((item, index) => {
    batch.set(doc(db, COLLECTIONS.packages, `package_${index + 1}`), packagePayload(item));
  });

  return batch.commit();
}

export function getFriendlyError(error) {
  const code = error?.code || error?.message || '';

  if (code.includes('auth/invalid-credential') || code.includes('auth/wrong-password') || code.includes('auth/user-not-found')) {
    return 'الإيميل أو كلمة المرور غير صحيحة.';
  }

  if (code.includes('auth/email-already-in-use')) {
    return 'هذا الإيميل مستخدم من قبل.';
  }

  if (code.includes('auth/weak-password')) {
    return 'كلمة المرور ضعيفة. اختر كلمة مرور أقوى.';
  }

  if (code.includes('signup-disabled')) {
    return 'تم إيقاف إعداد أول مرة لهذا المشروع.';
  }

  if (code.includes('wrong-admin-email')) {
    return `إعداد أول مرة مسموح فقط للإيميل: ${ADMIN_EMAIL}`;
  }

  if (code.includes('wrong-setup-code')) {
    return 'كود الإعداد الأول غير صحيح.';
  }

  if (code.includes('permission-denied') || code.includes('insufficient permissions')) {
    return 'لا توجد صلاحية كافية. تأكد من تسجيل دخول المدير وقواعد Firestore.';
  }

  if (code.includes('auth/network-request-failed')) {
    return 'فشل الاتصال بالإنترنت أو بالـ Firebase.';
  }

  return error?.message || 'حدث خطأ غير متوقع.';
}

export { auth, db, ADMIN_EMAIL };
