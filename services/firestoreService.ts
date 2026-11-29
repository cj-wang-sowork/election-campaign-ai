import { initializeApp, getApp, getApps } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  deleteDoc,
  serverTimestamp,
  Firestore
} from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";
import { BrandDNA, CandidateProfile } from "../types";

const env = (import.meta as any).env || {};

// Firebase 設定改由環境變數提供，請參考 .env.example
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  measurementId: env.VITE_FIREBASE_MEASUREMENT_ID
};

// 沒有設定 Firebase 時不初始化，App 會以訪客模式運作（資料只存在本機）
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = isFirebaseConfigured ? (!getApps().length ? initializeApp(firebaseConfig) : getApp()) : null;
export const auth: Auth = app ? getAuth(app) : ({ currentUser: null } as unknown as Auth);
export const db: Firestore | null = app ? getFirestore(app) : null;

// 判斷是否為訪客或模擬使用者
const isMockUser = () => {
  return localStorage.getItem('guestUser') !== null || localStorage.getItem('win2026_mock_user') !== null;
};

const getUserId = () => {
  const savedGuest = localStorage.getItem('guestUser');
  if (savedGuest) {
    const user = JSON.parse(savedGuest);
    return user.uid || 'guest';
  }
  const savedMock = localStorage.getItem('win2026_mock_user');
  if (savedMock) {
    const user = JSON.parse(savedMock);
    return user.uid || 'guest';
  }
  return auth.currentUser?.uid || 'guest';
};

export const firestoreService = {
  isAvailable: () => !!db && !isMockUser(),

  // --- 使用者文件 ---
  ensureUserDoc: async (uid: string, data: any) => {
    if (!db || isMockUser()) return; // 未設定 Firebase 或試用模式時不寫入雲端
    try {
      const userRef = doc(db!, "users", uid);
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        await setDoc(userRef, {
          ...data,
          role: 'trial',
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp()
        });
      } else {
        await setDoc(userRef, { lastLoginAt: serverTimestamp() }, { merge: true });
      }
    } catch (e) {
      console.warn("Firestore save skipped (maybe permission denied in trial):", e);
    }
  },

  // --- 候選人資料 ---
  saveCandidate: async (profile: CandidateProfile) => {
    if (!firestoreService.isAvailable()) return;
    try {
      const userId = getUserId();
      const docRef = doc(db!, "candidates", userId);
      await setDoc(docRef, { ...profile, userId, lastSync: serverTimestamp() }, { merge: true });
    } catch (e) {
      console.warn("Firestore saveCandidate skipped:", e);
    }
  },

  // --- 戰略 DNA ---
  saveDNA: async (dna: BrandDNA) => {
    if (!firestoreService.isAvailable()) return;
    try {
      const userId = getUserId();
      const docRef = doc(db!, "dna_strategies", dna.id);
      await setDoc(docRef, { 
        ...dna, 
        userId, 
        lastSync: serverTimestamp() 
      });
    } catch (e) {
      console.warn("Firestore saveDNA skipped:", e);
    }
  },

  getDNAHistory: async (): Promise<BrandDNA[]> => {
    if (!firestoreService.isAvailable()) return [];
    try {
      const userId = getUserId();
      const q = query(
        collection(db!, "dna_strategies"), 
        where("userId", "==", userId),
        orderBy("lastSync", "desc")
      );
      const snap = await getDocs(q);
      return snap.docs.map(d => d.data() as BrandDNA);
    } catch (e) {
      console.warn("Firestore getDNAHistory skipped:", e);
      return [];
    }
  }
};
