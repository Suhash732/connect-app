import { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Initial Load: Read from localStorage ONCE on mount
  useEffect(() => {
    const userStr = localStorage.getItem('connect_user');
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
    setLoading(false);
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
    const user = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
    };
    setCurrentUser(user);
    localStorage.setItem('connect_user', JSON.stringify(user));

    // Immediately create the user in Firestore so presence works without delay
    try {
      const userRef = doc(db, 'users', user.id);
      await setDoc(userRef, {
        userId: user.id,
        username: user.username,
        avatar: user.avatar,
        isOnline: true,
        lastActive: serverTimestamp()
      }, { merge: true });
    } catch (e) {
      console.error("Firebase Firestore write error during login:", e.code, e.message, e);
      throw e;
    }
  };

  const logout = () => {
    if (currentUser) {
      // Safely set offline ONLY on explicit logout
      const userRef = doc(db, 'users', currentUser.id);
      setDoc(userRef, { isOnline: false, lastActive: serverTimestamp() }, { merge: true }).catch(()=>{});
    }
    setCurrentUser(null);
    localStorage.removeItem('connect_user');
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
