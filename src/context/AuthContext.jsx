import { createContext, useContext, useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged, signOut } from 'firebase/auth';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Initial Load: Restore session via Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userStr = localStorage.getItem('connect_user');
        let userObj = userStr ? JSON.parse(userStr) : {
          username: "User",
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${firebaseUser.uid}&scale=80`
        };
        // Guarantee we use the Firebase UID, replacing any old Math.random() ID
        userObj = { ...userObj, id: firebaseUser.uid };
        setCurrentUser(userObj);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Presence Management: Reacts to currentUser changes
  useEffect(() => {
    if (!currentUser) return;

    const userRef = doc(db, 'users', currentUser.id);
    let interval;
    let isActive = true;
    
    const setOnline = async () => {
      if (!isActive) return;
      try {
        await setDoc(userRef, {
          userId: currentUser.id,
          username: currentUser.username || "User",
          avatar: currentUser.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${Math.random()}&scale=80`,
          isOnline: true,
          lastActive: serverTimestamp()
        }, { merge: true });
      } catch (e) {
        console.error("Presence update failed", e);
      }
    };

    // Delay the initial online broadcast by 1500ms to allow any dying page's
    // network packets (from refresh/unload) to clear the Firebase server first.
    // This prevents the phantom offline race condition while keeping presence intact.
    const initialTimeout = setTimeout(() => {
      if (isActive) {
        setOnline();
        interval = setInterval(setOnline, 60000); 
      }
    }, 1500);

    return () => {
      isActive = false;
      clearTimeout(initialTimeout);
      if (interval) clearInterval(interval);
      // We purposefully DO NOT use beforeunload to send isOnline: false.
      // Unreliable browser unloads cause severe race conditions. We instead
      // rely on the 60s heartbeat and ChatContext's lastActive client-side filter.
    };
  }, [currentUser]);

  const login = async (username) => {
    try {
      // Authenticate anonymously first
      const userCredential = await signInAnonymously(auth);
      const uid = userCredential.user.uid;
      
      const user = {
        id: uid,
        username,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
      };
      
      setCurrentUser(user);
      localStorage.setItem('connect_user', JSON.stringify(user));

      // After successful authentication, create the user document in Firestore
      const userRef = doc(db, 'users', user.id);
      await setDoc(userRef, {
        userId: user.id,
        username: user.username,
        avatar: user.avatar,
        isOnline: true,
        lastActive: serverTimestamp(),
        notificationPreferences: {
          likes: true,
          comments: true,
          messages: true,
          waves: true
        }
      }, { merge: true });
    } catch (e) {
      console.error("Firebase Authentication/Firestore error during login:", e.code, e.message, e);
      throw e;
    }
  };

  const logout = async () => {
    if (currentUser) {
      // Safely set offline ONLY on explicit logout
      const userRef = doc(db, 'users', currentUser.id);
      setDoc(userRef, { isOnline: false, lastActive: serverTimestamp() }, { merge: true }).catch(()=>{});
    }
    setCurrentUser(null);
    localStorage.removeItem('connect_user');
    await signOut(auth).catch(()=>{});
  };

  const updateProfile = (updates) => {
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    localStorage.setItem('connect_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, updateProfile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
