import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useChats } from '../context/ChatContext';
import TopBar from './TopBar';

const Chats = () => {
  const { chats, chatsLoading, chatsError } = useChats();
  const navigate = useNavigate();

  return (
    <div className="animate-fade-in pb-4" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <TopBar title="Messages" />
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
        {chatsLoading ? (
           <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
             {[1, 2, 3, 4].map(i => (
               <div key={`skel-${i}`} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)', opacity: 0.6 }}>
                 <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', animation: 'pulse 1.5s infinite' }} />
                 <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                   <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                     <div style={{ width: '100px', height: '14px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.05)', animation: 'pulse 1.5s infinite' }} />
                     <div style={{ width: '30px', height: '10px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.03)', animation: 'pulse 1.5s infinite' }} />
                   </div>
                   <div style={{ width: '180px', height: '12px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.03)', animation: 'pulse 1.5s infinite' }} />
                 </div>
               </div>
             ))}
           </div>
        ) : chatsError ? (
           <div style={{ textAlign: 'center', backgroundColor: 'var(--bg-secondary)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255, 68, 68, 0.2)' }}>
             <p style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '4px' }}>Unable to load messages</p>
             <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>{chatsError}</p>
             <button onClick={() => window.location.reload()} style={{ padding: '8px 24px', backgroundColor: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-primary)', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '500', border: '1px solid rgba(255,255,255,0.1)' }}>
               Refresh page
             </button>
           </div>
        ) : chats.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '100px', padding: '0 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '32px', backgroundColor: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid rgba(255,255,255,0.04)', boxShadow: '0 12px 40px rgba(0,0,0,0.15)' }}>
              <span style={{ fontSize: '1.5rem', opacity: 0.8 }}>💬</span>
            </div>
            <p style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '8px', fontSize: '1.1rem', letterSpacing: '-0.01em' }}>No active conversations</p>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>Send a wave to someone nearby to start chatting.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {chats.map((chat, i) => {
              if (!chat || !chat.user) return null;
              
              const safeUserName = typeof chat.user.name === 'string' ? chat.user.name : (typeof chat.user.username === 'string' ? chat.user.username : 'User');
              const safeAvatar = typeof chat.user.avatar === 'string' ? chat.user.avatar : '';
              
              console.log(`MESSAGES_ROW_TYPING_STATE, ${chat.id}, ${chat.user.id}, ${chat.typingStatus?.[chat.user.id]}`);
              return (
              <motion.div
                key={chat.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/chat/${chat.id}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                  backgroundColor: 'rgba(255, 255, 255, 0.015)',
                  border: '1px solid rgba(255, 255, 255, 0.03)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  borderRadius: '20px'
                }}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.03)', translateY: '-2px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}
                whileTap={{ scale: 0.98 }}
              >
                <div style={{ position: 'relative' }}>
                  <img src={safeAvatar} alt="Avatar" style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', objectFit: 'cover' }} />
                  {chat.unread > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      width: '14px',
                      height: '14px',
                      backgroundColor: 'var(--accent-blue)',
                      borderRadius: '50%',
                      border: '2px solid #0B0B0B',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.3)'
                    }} />
                  )}
                </div>
                
                <div style={{ flex: 1, overflow: 'hidden', paddingRight: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <span style={{ fontWeight: '600', fontSize: '1.05rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{safeUserName}</span>
                    <span style={{ fontSize: '0.8rem', color: chat.unread > 0 ? 'var(--accent-blue)' : 'rgba(255,255,255,0.3)', fontWeight: chat.unread > 0 ? '600' : '400' }}>
                      {Math.round((Date.now() - chat.timestamp) / 60000)}m
                    </span>
                  </div>
                  <p style={{ 
                    color: chat.typingStatus?.[chat.user.id] ? 'var(--accent-blue)' : (chat.unread > 0 ? '#FFFFFF' : 'var(--text-secondary)'), 
                    fontSize: '0.95rem',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    fontWeight: chat.typingStatus?.[chat.user.id] ? '500' : (chat.unread > 0 ? '500' : '400'),
                    paddingRight: '20px'
                  }}>
                    {chat.typingStatus?.[chat.user.id] ? 'typing...' : chat.lastMessage}
                  </p>
                </div>
              </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Chats;
