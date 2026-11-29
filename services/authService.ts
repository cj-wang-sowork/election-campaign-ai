import { 
  auth 
} from "./firestoreService";
import { 
  signInWithPopup, 
  signInWithRedirect,
  GoogleAuthProvider, 
  sendSignInLinkToEmail, 
  isSignInWithEmailLink, 
  signInWithEmailLink, 
  onAuthStateChanged, 
  signOut,
  User
} from "firebase/auth";

const googleProvider = new GoogleAuthProvider();

// 偵測是否在預覽環境 (usercontent.goog)
const isPreviewEnv = () => {
  return window.location.hostname.endsWith('usercontent.goog') || window.location.hostname === 'localhost';
};

// 模擬使用者物件類型
const createMockUser = (name: string, email: string): any => ({
  uid: `guest_${Date.now()}`,
  displayName: name,
  email: email,
  photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF6B35&color=fff`,
  isAnonymous: false,
  isGuest: true,
  emailVerified: true,
  metadata: { creationTime: new Date().toISOString(), lastSignInTime: new Date().toISOString() }
});

let mockAuthStateListener: ((user: any) => void) | null = null;

/**
 * 處理驗證錯誤
 */
const handleAuthError = (error: any) => {
  console.error("Auth Error Code:", error.code);
  
  if (error.code === 'auth/unauthorized-domain' || error.code === 'auth/popup-blocked') {
    // 這些錯誤通常發生在預覽環境
    console.warn("驗證受限，建議使用試用模式進入。");
  } else {
    alert("驗證程序發生錯誤：" + (error.message || "未知錯誤"));
  }
  throw error;
};

export const authService = {
  isPreviewEnv,

  // 新增：直接以訪客身份登入
  signInAsGuest: (displayName: string) => {
    const guestUser = createMockUser(displayName, "");
    localStorage.setItem('guestUser', JSON.stringify(guestUser));
    if (mockAuthStateListener) mockAuthStateListener(guestUser);
    return guestUser;
  },

  signInWithGoogle: async () => {
    try {
      return await signInWithPopup(auth, googleProvider);
    } catch (error) {
      return handleAuthError(error);
    }
  },

  signInWithGoogleRedirect: async () => {
    try {
      return await signInWithRedirect(auth, googleProvider);
    } catch (error) {
      return handleAuthError(error);
    }
  },

  sendEmailLink: async (email: string) => {
    try {
      const actionCodeSettings = {
        url: window.location.origin,
        handleCodeInApp: true,
      };
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      localStorage.setItem('emailForSignIn', email);
    } catch (error) {
      return handleAuthError(error);
    }
  },

  completeEmailLinkSignIn: async () => {
    try {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        let email = localStorage.getItem('emailForSignIn');
        if (!email) {
          email = window.prompt('請輸入您的 Email 以驗證登入：');
        }
        if (email) {
          const result = await signInWithEmailLink(auth, email, window.location.href);
          localStorage.removeItem('emailForSignIn');
          return result;
        }
      }
      return null;
    } catch (error) {
      return handleAuthError(error);
    }
  },

  signOut: async () => {
    localStorage.removeItem('guestUser');
    await signOut(auth);
    if (mockAuthStateListener) mockAuthStateListener(null);
  },

  onAuthChange: (callback: (user: any | null) => void) => {
    mockAuthStateListener = callback;
    
    // 優先檢查本地訪客狀態
    const savedGuest = localStorage.getItem('guestUser');
    if (savedGuest) {
      const user = JSON.parse(savedGuest);
      callback(user);
    }

    // 監聽真實 Firebase 狀態
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        localStorage.removeItem('guestUser'); // 有真實登入則移除訪客
        callback(user);
      } else if (!localStorage.getItem('guestUser')) {
        callback(null);
      }
    });

    return unsubscribe;
  },

  getCurrentUser: () => {
    const savedGuest = localStorage.getItem('guestUser');
    if (savedGuest) return JSON.parse(savedGuest);
    return auth.currentUser;
  }
};
