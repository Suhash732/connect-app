import { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('connect_user');
    let user = null;
    if (userStr) {
      user = JSON.parse(userStr);
      setCurrentUser(user);
    }
    setLoading(false);

    let interval;
    if (user) {
      const userRef = doc(db, 'users', user.id);
      
      const setOnline = async () => {
        try {
          await setDoc(userRef, {
            userId: user.id,
            username: user.username || "User",
            avatar: user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${Math.random()}&scale=80`,
            isOnline: true,
            lastActive: serverTimestamp()
          }, { merge: true });
        } catch (e) {
          console.error("Presence update failed", e);
        }
      };

      setOnline();
      interval = setInterval(setOnline, 60000); 

      const handleUnload = () => {
        setDoc(userRef, { isOnline: false, lastActive: serverTimestamp() }, { merge: true });
      };
      window.addEventListener('beforeunload', handleUnload);

      return () => {
        clearInterval(interval);
        window.removeEventListener('beforeunload', handleUnload);
        setDoc(userRef, { isOnline: false, lastActive: serverTimestamp() }, { merge: true }).catch(()=>{});
      };
    }
  }, []);

  const login = (username) => {
    const user = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`
    };
    setCurrentUser(user);
    localStorage.setItem('connect_user', JSON.stringify(user));
  };

  const logout = () => {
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
