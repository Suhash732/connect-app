import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Heart, Share2, Send } from 'lucide-react';
import { db } from '../firebase';
import { doc, setDoc, deleteDoc, collection, addDoc, onSnapshot, serverTimestamp, query, orderBy, getDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import NotificationService from '../services/notificationService';

const PostItem = ({ post, index }) => {
  const { currentUser } = useAuth();
  
  const [likes, setLikes] = useState([]);
  const [hasLiked, setHasLiked] = useState(false);
  
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Likes Listener
  useEffect(() => {
    const likesRef = collection(db, 'posts', post.id, 'likes');
    const unsubscribe = onSnapshot(likesRef, (snapshot) => {
      const likesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLikes(likesData);
      
      if (currentUser) {
        setHasLiked(likesData.some(like => like.id === currentUser.id));
      } else {
        setHasLiked(false);
      }
    }, (error) => {
      console.error("Error listening to likes for post:", post.id, error);
    });

    return () => unsubscribe();
  }, [post.id, currentUser]);

  // Comments Listener
  useEffect(() => {
    const commentsRef = collection(db, 'posts', post.id, 'comments');
    const q = query(commentsRef, orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setComments(commentsData);
    }, (error) => {
      console.error("Error listening to comments for post:", post.id, error);
    });

    return () => unsubscribe();
  }, [post.id]);

  const toggleLike = async () => {
    if (!currentUser) {
      console.error("User not logged in. Cannot like.");
      return;
    }

    try {
      const likeRef = doc(db, 'posts', post.id, 'likes', currentUser.id);
      
      // Before liking: Check if this document exists.
      const likeDoc = await getDoc(likeRef);
      
      if (likeDoc.exists()) {
        await deleteDoc(likeRef);
      } else {
        await setDoc(likeRef, {
          userId: currentUser.id,
          username: currentUser.username || "Anonymous",
          avatar: currentUser.avatar || "",
          createdAt: serverTimestamp()
        });

        // Get post author's userId to send notification
        const postRef = doc(db, 'posts', post.id);
        const postSnap = await getDoc(postRef);
        if (postSnap.exists()) {
          const receiverId = postSnap.data().userId;
          if (receiverId && receiverId !== "anonymous") {
            await NotificationService.sendLikeNotification(currentUser, receiverId, post.id);
          }
        }
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
    }
  };

  const submitComment = async (e) => {
    e?.preventDefault();
    if (!currentUser) {
      console.error("User not logged in. Cannot comment.");
      return;
    }

    const trimmedText = commentText.trim();
    if (!trimmedText) return;

    setIsSubmittingComment(true);

    try {
      const commentsRef = collection(db, 'posts', post.id, 'comments');
      await addDoc(commentsRef, {
        text: trimmedText,
        userId: currentUser.id,
        username: currentUser.username || "Anonymous",
        avatar: currentUser.avatar || "",
        createdAt: serverTimestamp()
      });
      
      // Get post author's userId to send notification
      const postRef = doc(db, 'posts', post.id);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const receiverId = postSnap.data().userId;
        if (receiverId && receiverId !== "anonymous") {
          await NotificationService.sendCommentNotification(currentUser, receiverId, post.id, trimmedText);
        }
      }
      
      setCommentText('');
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now'; // Handle null temporarily for serverTimestamp
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    const diff = Math.round((Date.now() - date.getTime()) / 60000);
    if (diff < 1) return 'Just now';
    if (diff < 60) return `${diff} minutes ago`;
    const hours = Math.floor(diff / 60);
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    return `${days} days ago`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="premium-panel"
      style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img src={post.avatar} alt="avatar" style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', objectFit: 'cover' }} />
          <div>
            <div style={{ fontWeight: '600', fontSize: '1rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{post.author}</div>
            <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{post.location}</div>
          </div>
        </div>
        <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>
          {Math.round((Date.now() - post.timestamp) / 60000)}m
        </div>
      </div>
      
      <p style={{ fontSize: '1.05rem', lineHeight: '1.5', color: 'var(--text-primary)', marginBottom: '20px', whiteSpace: 'pre-wrap', letterSpacing: '-0.01em' }}>
        {post.content}
      </p>

      <div style={{ display: 'flex', gap: '24px', borderTop: '1px solid rgba(255,255,255,0.02)', paddingTop: '16px', marginTop: '20px' }}>
        <button 
          onClick={toggleLike}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            color: hasLiked ? '#ef4444' : 'rgba(255,255,255,0.4)', 
            transition: 'all 0.2s', 
            padding: '4px' 
          }} 
          onMouseEnter={e => { if (!hasLiked) e.currentTarget.style.color = 'var(--text-primary)'; }} 
          onMouseLeave={e => { if (!hasLiked) e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; }}
        >
          <Heart size={22} strokeWidth={2} fill={hasLiked ? "#ef4444" : "none"} /> 
          <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
            {likes.length} {likes.length === 1 ? 'Like' : 'Likes'}
          </span>
        </button>

        <button 
          onClick={() => setShowComments(!showComments)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', transition: 'all 0.2s', padding: '4px' }} 
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} 
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
        >
          <MessageSquare size={22} strokeWidth={2} /> 
          <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
            {comments.length}
          </span>
        </button>
        <button style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', marginLeft: 'auto', transition: 'all 0.2s', padding: '4px' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
          <Share2 size={22} strokeWidth={2} />
        </button>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: 'hidden', marginTop: '16px' }}
          >
            <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              
              {/* Comment Input */}
              <form onSubmit={submitComment} style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <img src={currentUser?.avatar} alt="avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', objectFit: 'cover' }} />
                <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    placeholder="Write a comment..." 
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    style={{ 
                      width: '100%', 
                      backgroundColor: 'rgba(255,255,255,0.03)', 
                      border: '1px solid rgba(255,255,255,0.1)', 
                      borderRadius: '20px', 
                      padding: '10px 45px 10px 16px', 
                      color: 'var(--text-primary)', 
                      fontSize: '0.95rem',
                      outline: 'none'
                    }}
                    onFocus={e => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                    onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                  <button 
                    type="submit" 
                    disabled={isSubmittingComment || !commentText.trim()}
                    style={{ 
                      position: 'absolute', 
                      right: '8px', 
                      padding: '6px', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      backgroundColor: commentText.trim() ? 'var(--accent-blue)' : 'transparent',
                      color: commentText.trim() ? 'white' : 'rgba(255,255,255,0.3)',
                      borderRadius: '50%',
                      transition: 'all 0.2s',
                      cursor: (isSubmittingComment || !commentText.trim()) ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <Send size={16} />
                  </button>
                </div>
              </form>

              {/* Comments List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {comments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '10px', color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>
                    No comments yet. Be the first!
                  </div>
                ) : (
                  comments.map(comment => (
                    <div key={comment.id} style={{ display: 'flex', gap: '12px' }}>
                      <img src={comment.avatar} alt="avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', objectFit: 'cover' }} />
                      <div style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '0 16px 16px 16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontWeight: '600', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{comment.username}</span>
                          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>{formatTime(comment.createdAt)}</span>
                        </div>
                        <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.8)', lineHeight: '1.4', wordBreak: 'break-word' }}>
                          {comment.text}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PostItem;
