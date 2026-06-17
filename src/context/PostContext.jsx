import { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, serverTimestamp, Timestamp, query, orderBy, onSnapshot } from 'firebase/firestore';

const PostContext = createContext();

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // Fetch all posts sorted by newest, then we manually filter out expired ones
    // This avoids needing complex composite indexes on Firestore immediately
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      const now = new Date();
      
      const activePosts = allPosts.filter(post => {
        // Exclude posts with no expiry or passed expiry
        if (!post.expiresAt) return false;
        // Check if expiresAt has a toDate method (Timestamp object)
        const expiryDate = post.expiresAt.toDate ? post.expiresAt.toDate() : new Date(post.expiresAt);
        return expiryDate > now;
      }).map(post => {
        // Map backend schema to existing UI feed schema
        return {
          id: post.id,
          author: post.userId || 'Anonymous',
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${post.userId || Math.random()}&scale=80`,
          content: post.content,
          location: 'Nearby',
          // Gracefully fallback to Date.now() if createdAt is still pending server Timestamp resolving
          timestamp: post.createdAt?.toDate ? post.createdAt.toDate().getTime() : Date.now(),
          likes: 0,
          comments: 0
        };
      });

      setPosts(activePosts);
    }, (error) => {
      console.error("Error fetching posts:", error);
    });

    return () => unsubscribe();
  }, []);

  const addPost = async (content, isAnonymous) => {
    try {
      const oneHourFromNow = new Date();
      oneHourFromNow.setHours(oneHourFromNow.getHours() + 1);
      
      // Fire-and-forget; onSnapshot listener takes care of UI updates automatically!
      await addDoc(collection(db, 'posts'), {
        content: content,
        userId: "user1",
        createdAt: serverTimestamp(),
        expiresAt: Timestamp.fromDate(oneHourFromNow)
      });
    } catch (error) {
      console.error("Error writing post to Firestore:", error);
    }
  };

  return (
    <PostContext.Provider value={{ posts, addPost }}>
      {children}
    </PostContext.Provider>
  );
};

export const usePosts = () => useContext(PostContext);
