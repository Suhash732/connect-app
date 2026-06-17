import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Heart, Share2 } from 'lucide-react';
import TopBar from './TopBar';
import { usePosts } from '../context/PostContext';

const Feed = () => {
  const { posts } = usePosts();
  const [toast, setToast] = useState('');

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
            <motion.div 
              key={post.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              className="premium-panel"
              style={{ padding: '24px' }}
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
                <button style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', transition: 'all 0.2s', padding: '4px' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
                  <Heart size={22} strokeWidth={2} /> <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{post.likes}</span>
                </button>
                <button style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', transition: 'all 0.2s', padding: '4px' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
                  <MessageSquare size={22} strokeWidth={2} /> <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{post.comments}</span>
                </button>
                <button style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', marginLeft: 'auto', transition: 'all 0.2s', padding: '4px' }} onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}>
                  <Share2 size={22} strokeWidth={2} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default Feed;
