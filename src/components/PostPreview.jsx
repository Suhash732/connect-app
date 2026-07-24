import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

// In-memory cache to prevent duplicate Firestore reads across multiple notification cards
const postCache = new Map();

const PostPreview = ({ postId }) => {
  const [postData, setPostData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!postId) {
      setLoading(false);
      setError(true);
      return;
    }

    let isMounted = true;

    const fetchPost = async () => {
      // 1. Check cache first
      if (postCache.has(postId)) {
        setPostData(postCache.get(postId));
        setLoading(false);
        if (postCache.get(postId) === null) {
          setError(true);
        }
        return;
      }

      // 2. Fetch if not in cache
      try {
        const postRef = doc(db, 'posts', postId);
        const postSnap = await getDoc(postRef);

        if (postSnap.exists()) {
          const data = postSnap.data();
          postCache.set(postId, data); // Store in cache
          if (isMounted) {
            setPostData(data);
            setLoading(false);
          }
        } else {
          postCache.set(postId, null); // Cache the negative result too
          if (isMounted) {
            setError(true);
            setLoading(false);
          }
        }
      } catch (err) {
        console.error("Failed to fetch post preview:", err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => {
      isMounted = false;
    };
  }, [postId]);

  if (loading) {
    return (
      <div style={{
        marginTop: '12px',
        height: '60px',
        borderRadius: '8px',
        backgroundColor: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.05)',
        animation: 'pulse 1.5s infinite'
      }} />
    );
  }

  if (error || !postData) {
    return (
      <div style={{
        marginTop: '12px',
        padding: '12px 16px',
        borderRadius: '8px',
        backgroundColor: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        fontStyle: 'italic',
        color: 'rgba(255,255,255,0.4)',
        fontSize: '0.85rem'
      }}>
        Post unavailable
      </div>
    );
  }

  return (
    <div style={{
      marginTop: '12px',
      borderRadius: '8px',
      overflow: 'hidden',
      backgroundColor: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.05)',
      display: 'flex',
      height: '80px',
      alignItems: 'stretch'
    }}>
      {postData.imageUrl || postData.image ? (
        <img 
          src={postData.imageUrl || postData.image} 
          alt="Post thumbnail" 
          style={{
            width: '80px',
            height: '100%',
            objectFit: 'cover',
            flexShrink: 0
          }}
        />
      ) : (
        <div style={{
          width: '80px',
          height: '100%',
          background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(147,51,234,0.1))',
          flexShrink: 0
        }} />
      )}
      <div style={{ padding: '8px 12px', flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <p style={{ 
          margin: 0, 
          fontSize: '0.85rem', 
          color: 'rgba(255,255,255,0.7)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: '1.4'
        }}>
          {postData.content || 'Image post'}
        </p>
      </div>
    </div>
  );
};

export default React.memo(PostPreview);
