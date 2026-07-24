import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, writeBatch, doc, limit, startAfter, getDocs } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import NotificationService from '../services/notificationService';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  console.log("NotificationProvider rendered");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastVisibleDocument, setLastVisibleDocument] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [paginationError, setPaginationError] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadCount(0);
      setLoading(false);
      setLastVisibleDocument(null);
      setHasMore(true);
      return;
    }

    const notificationsRef = collection(db, 'users', currentUser.id, 'notifications');
    const q = query(notificationsRef, orderBy('createdAt', 'desc'), limit(20));

    console.log("Notification listener started");
    console.log("Current user ID", currentUser.id);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      console.log("Notification snapshot count:", snapshot.docs.length);
      const fetchedNotifications = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      if (snapshot.docs.length > 0) {
        setLastVisibleDocument(prev => prev || snapshot.docs[snapshot.docs.length - 1]);
        if (snapshot.docs.length < 20) setHasMore(false);
      } else {
        setHasMore(false);
      }

      setNotifications(prev => {
        const existingMap = new Map(prev.map(n => [n.id, n]));
        fetchedNotifications.forEach(n => existingMap.set(n.id, n));
        return Array.from(existingMap.values()).sort((a, b) => {
          const timeA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : (a.createdAt?.toMillis ? a.createdAt.toMillis() : Date.parse(a.createdAt) || 0);
          const timeB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : (b.createdAt?.toMillis ? b.createdAt.toMillis() : Date.parse(b.createdAt) || 0);
          return timeB - timeA;
        });
      });
      
      setLoading(false);
    }, (error) => {
      console.error("Error fetching notifications:", error);
      setLoading(false);
    });

    return () => {
      console.log("Notification listener destroyed");
      unsubscribe();
    };
  }, [currentUser]);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.isRead).length);
  }, [notifications]);

  const loadMoreNotifications = async () => {
    if (!currentUser || isLoadingMore || !hasMore || !lastVisibleDocument) return;
    
    setIsLoadingMore(true);
    setPaginationError(false);
    
    try {
      const notificationsRef = collection(db, 'users', currentUser.id, 'notifications');
      const q = query(notificationsRef, orderBy('createdAt', 'desc'), startAfter(lastVisibleDocument), limit(20));
      const snapshot = await getDocs(q);
      
      const fetched = snapshot.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      
      if (snapshot.docs.length > 0) {
        setLastVisibleDocument(snapshot.docs[snapshot.docs.length - 1]);
      }
      if (snapshot.docs.length < 20) {
        setHasMore(false);
      }
      
      setNotifications(prev => {
        const existingMap = new Map(prev.map(n => [n.id, n]));
        fetched.forEach(n => existingMap.set(n.id, n));
        return Array.from(existingMap.values()).sort((a, b) => {
          const timeA = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : (a.createdAt?.toMillis ? a.createdAt.toMillis() : Date.parse(a.createdAt) || 0);
          const timeB = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : (b.createdAt?.toMillis ? b.createdAt.toMillis() : Date.parse(b.createdAt) || 0);
          return timeB - timeA;
        });
      });
    } catch (error) {
      console.error("Error loading more notifications:", error);
      setPaginationError(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const markAsRead = async (notificationId) => {
    if (!currentUser) return;
    await NotificationService.markAsRead(currentUser.id, notificationId);
  };

  const markAllAsRead = async () => {
    if (!currentUser) return;
    const unreadNotifications = notifications.filter(n => !n.isRead);
    await NotificationService.markAllAsRead(currentUser.id, unreadNotifications);
  };

  const deleteNotification = async (notificationId) => {
    if (!currentUser || !notificationId) return;
    
    // Optimistic UI
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    
    try {
      const batch = writeBatch(db);
      const docRef = doc(db, 'users', currentUser.id, 'notifications', notificationId);
      batch.delete(docRef);
      await batch.commit();
    } catch (error) {
      console.error("Failed to delete notification:", error);
      // Let snapshot handle reverting on failure, or could manually revert here
      throw error; 
    }
  };

  const deleteNotificationGroup = async (notificationIds) => {
    if (!currentUser || !notificationIds || notificationIds.length === 0) return;
    
    // Optimistic UI
    setNotifications(prev => prev.filter(n => !notificationIds.includes(n.id)));
    
    try {
      const batch = writeBatch(db);
      notificationIds.forEach(id => {
        const docRef = doc(db, 'users', currentUser.id, 'notifications', id);
        batch.delete(docRef);
      });
      await batch.commit();
    } catch (error) {
      console.error("Failed to delete notification group:", error);
      throw error;
    }
  };

  const clearAllNotifications = async () => {
    if (!currentUser || notifications.length === 0) return;
    
    const allIds = notifications.map(n => n.id);
    
    // Optimistic UI
    setNotifications([]);
    
    try {
      const CHUNK_SIZE = 500;
      for (let i = 0; i < allIds.length; i += CHUNK_SIZE) {
        const chunk = allIds.slice(i, i + CHUNK_SIZE);
        const batch = writeBatch(db);
        chunk.forEach(id => {
          const docRef = doc(db, 'users', currentUser.id, 'notifications', id);
          batch.delete(docRef);
        });
        await batch.commit();
      }
    } catch (error) {
      console.error("Failed to clear notifications:", error);
      throw error;
    }
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      loading,
      hasMore,
      isLoadingMore,
      paginationError,
      loadMoreNotifications,
      markAsRead,
      markAllAsRead,
      deleteNotification,
      deleteNotificationGroup,
      clearAllNotifications
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
