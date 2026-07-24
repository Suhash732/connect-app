import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import TopBar from './TopBar';
import { usePosts } from '../context/PostContext';
import PostItem from './PostItem';

const Feed = () => {
  const { posts } = usePosts();
  const [toast, setToast] = useState('');
  const location = useLocation();
  const highlightTimeoutRef = useRef(null);

  useEffect(() => {
    if (posts.length === 0) return;

    const params = new URLSearchParams(location.search);
    const postId = params.get('post');

    if (postId) {
      setTimeout(() => {
        const element = document.getElementById(`post-${postId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          
          element.style.transition = 'all 0.5s ease';
          element.style.boxShadow = '0 0 0 2px var(--accent-blue), 0 4px 20px rgba(59, 130, 246, 0.2)';
          element.style.backgroundColor = 'rgba(59, 130, 246, 0.08)';
          
          if (highlightTimeoutRef.current) {
            clearTimeout(highlightTimeoutRef.current);
          }
          
          highlightTimeoutRef.current = setTimeout(() => {
            if (element) {
              element.style.boxShadow = 'none';
              element.style.backgroundColor = 'transparent';
            }
          }, 2000);
        }
      }, 100);
    }
    
    return () => {
      if (highlightTimeoutRef.current) clearTimeout(highlightTimeoutRef.current);
    };
  }, [location.search, posts.length]);

  useEffect(() => {
    const t = sessionStorage.getItem('connect_toast');
    if (t) {
      setToast(t);
      sessionStorage.removeItem('connect_toast');
      setTimeout(() => setToast(''), 3000);
    }
  }, []);


  return (
    <div className="animate-fade-in pb-4" style={{ position: 'relative' }}>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            style={{ 
              position: 'absolute', 
              top: '76px', 
              left: '50%', 
              backgroundColor: 'var(--accent-blue)', 
              color: 'white', 
              padding: '12px 24px', 
              borderRadius: '24px', 
              fontWeight: '500', 
              zIndex: 100, 
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)',
              whiteSpace: 'nowrap'
            }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <TopBar brand={true} />
      
      {/* Subtle structural background */}
      <div className="ambient-glow-subtle" />

      <div style={{ display: 'flex', flexDirection: 'column', padding: '24px 16px', gap: '24px', position: 'relative', zIndex: 1 }}>
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '80px', padding: '0 20px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '24px', backgroundColor: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '1.2rem', opacity: 0.5 }}>✨</span>
            </div>
            <p style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '8px', fontSize: '1.05rem', letterSpacing: '-0.01em' }}>Welcome to Connect</p>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)', lineHeight: '1.5' }}>Be the first to share something with people around you.</p>
          </div>
        ) : (
          posts.map((post, i) => (
            <div key={post.id} id={`post-${post.id}`} style={{ borderRadius: '16px' }}>
              <PostItem post={post} index={i} />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;
