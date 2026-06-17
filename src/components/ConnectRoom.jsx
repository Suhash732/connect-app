import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChats } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import TopBar from './TopBar';

const ConnectRoom = () => {
  const { nearbyUsers, nearbyLoading, nearbyError, sendWave, chats } = useChats();
  const { currentUser } = useAuth();
  const [wavedIds, setWavedIds] = useState(new Set());
  const [sendingIds, setSendingIds] = useState(new Set());
  const [toast, setToast] = useState('');
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [isBlockedLoaded, setIsBlockedLoaded] = useState(false);

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [waveNote, setWaveNote] = useState('');

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  useEffect(() => {
    if (!currentUser?.id) {
       setIsBlockedLoaded(true);
       return;
    }
    const unsub = onSnapshot(doc(db, 'users', currentUser.id), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setBlockedUsers(data.blockedUsers || []);
      } else {
        setBlockedUsers([]);
      }
      setIsBlockedLoaded(true);
    });
    return () => unsub();
  }, [currentUser?.id]);

  // Debug logs
  console.log("CONNECT_CURRENT_USER_ID:", currentUser?.id);
  console.log("CONNECT_BLOCKED_USERS_CURRENT:", blockedUsers);
  console.log("CONNECT_PAGE_NEARBY_USERS_RAW:", (nearbyUsers || []).map(u => u?.id));

  const connectedUserIds = new Set();
  if (chats) {
    chats.forEach(chat => {
      if (chat.user?.id) {
        connectedUserIds.add(chat.user.id);
        console.log("CONNECT_EXISTING_CHAT_DOC_ID:", chat.id);
      }
    });
  }
  console.log("CONNECT_CONNECTED_USER_IDS_SET:", Array.from(connectedUserIds));

  // Safe filter
  const filteredNearbyUsers = (nearbyUsers || []).filter(user => {
    if (!user) return false;
    if (!isBlockedLoaded) return false; // Strict requirement: do not show users until blocked list is fully loaded over network/refresh
    
    const realUserIdOfCandidate = user.id;
    console.log("CONNECT_CANDIDATE_USER_ID:", realUserIdOfCandidate);
    
    if (!realUserIdOfCandidate) return true; // Keep malformed users to prevent crash safely per requirements
    
    const safeBlockedUsers = Array.isArray(blockedUsers) ? blockedUsers : [];
    const candidateBlockedUsers = Array.isArray(user.blockedUsers) ? user.blockedUsers : [];
    
    const iBlockedThem = safeBlockedUsers.includes(realUserIdOfCandidate);
    const theyBlockedMe = candidateBlockedUsers.includes(currentUser?.id);
    
    const isBlocked = iBlockedThem || theyBlockedMe;
    console.log("CONNECT_FILTER_BLOCKED_TRUE_FALSE:", isBlocked);
    
    if (isBlocked) {
        console.log("CONNECT_PAIR_HIDDEN_DUE_TO_BLOCK");
        console.log("STALE_WAVE_SENT_IGNORED");
        return false;
    }
    
    const isAlreadyConnected = connectedUserIds.has(realUserIdOfCandidate);
    console.log("CONNECT_FILTER_ALREADY_CONNECTED_TRUE_FALSE:", isAlreadyConnected);
    
    if (isAlreadyConnected) {
        console.log("CONNECT_CANDIDATE_REMOVED_ALREADY_CONNECTED", realUserIdOfCandidate);
        return false;
    }
    
    return true;
  });

  console.log("FINAL_CONNECT_RENDER_LIST:", filteredNearbyUsers.map(u => u?.id));
  if (isBlockedLoaded) {
    console.log("CONNECT_PAGE_REFRESH_FILTER_APPLIED:", true);
  }

  const openNoteModal = (id) => {
    const realUserIdOfCandidate = id;
    if ((blockedUsers || []).includes(realUserIdOfCandidate)) {
      alert("Cannot wave this user");
      return;
    }
    console.log("WAVE_BUTTON_OPENED_NOTE_MODAL");
    setSelectedUserId(id);
    setWaveNote('');
    setNoteModalOpen(true);
  };

  const cancelWave = () => {
    console.log("WAVE_NOTE_CANCELLED");
    setNoteModalOpen(false);
    setSelectedUserId(null);
    setWaveNote('');
  };

  const confirmWave = () => {
    const id = selectedUserId;
    const note = waveNote;
    console.log("WAVE_NOTE_SEND_CONFIRMED");
    setNoteModalOpen(false);
    setSelectedUserId(null);
    setWaveNote('');

    setSendingIds(prev => new Set([...prev, id]));
    setTimeout(async () => {
      const result = await sendWave(id, note);
      setSendingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      if (result === false) {
        console.log("STALE_WAVE_SENT_REMOVED");
      } else {
        setWavedIds(prev => new Set([...prev, id]));
        setToast('Wave sent 👋');
      }
    }, 400);
  };

  return (
    <div className="animate-fade-in pb-4" style={{ position: 'relative' }}>
      <div className="ambient-glow-subtle" />
      <TopBar title="Nearby" subtitle="See who's around you" />
      <div style={{ padding: '24px 20px 16px', position: 'relative', zIndex: 1 }}>
        <div style={{ marginBottom: '32px' }}>
          <p style={{ color: 'var(--text-primary)', fontSize: '1.2rem', fontWeight: '600', marginBottom: '2px', letterSpacing: '-0.01em' }}>
            Discover people nearby.
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Wave to connect.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <AnimatePresence>
            {filteredNearbyUsers.map((user) => (
              <motion.div 
                key={user.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, height: 0, marginBottom: 0, overflow: 'hidden' }}
                transition={{ duration: 0.3 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '20px',
                }}
                className="premium-panel"
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <img src={user.avatar} alt="Avatar" style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '1.05rem', color: 'var(--text-primary)' }}>{user.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                      <span>{user.distance}</span>
                      <span style={{ width: '4px', height: '4px', backgroundColor: 'var(--text-secondary)', borderRadius: '50%' }} />
                      <span style={{ color: 'var(--accent-blue)' }}>{user.status}</span>
                    </div>
                  </div>
                </div>

                <motion.button 
                  onClick={() => openNoteModal(user.id)}
                  disabled={wavedIds.has(user.id) || sendingIds.has(user.id)}
                  whileHover={!wavedIds.has(user.id) && !sendingIds.has(user.id) ? { scale: 1.04 } : {}}
                  whileTap={!wavedIds.has(user.id) && !sendingIds.has(user.id) ? { scale: 0.94 } : {}}
                  style={{
                    backgroundColor: wavedIds.has(user.id) ? 'rgba(255, 255, 255, 0.02)' : (sendingIds.has(user.id) ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.12)'),
                    border: wavedIds.has(user.id) ? '1px solid rgba(255, 255, 255, 0.04)' : '1px solid rgba(255, 255, 255, 0.15)',
                    color: wavedIds.has(user.id) ? 'var(--text-secondary)' : '#FFFFFF',
                    padding: '10px 20px',
                    borderRadius: '24px',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    minWidth: '100px',
                    transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
                    outline: 'none',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: (!wavedIds.has(user.id) && !sendingIds.has(user.id)) ? '0 4px 12px rgba(255, 255, 255, 0.05)' : 'none',
                    cursor: (wavedIds.has(user.id) || sendingIds.has(user.id)) ? 'default' : 'pointer'
                  }}
                >
                  {sendingIds.has(user.id) ? (
                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <svg className="animate-spin" viewBox="0 0 24 24" fill="none" width="16" height="16" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLightcap="round" strokeDasharray="31.4 31.4" opacity="0.3"></circle>
                        <path d="M12 2A10 10 0 0 1 22 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
                      </svg>
                      Sending...
                    </motion.div>
                  ) : wavedIds.has(user.id) ? (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.9rem' }}>✓</span>
                      Pending
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      Wave
                    </motion.div>
                  )}
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Toast Notification for Wave Sent */}
          <AnimatePresence>
            {toast && (
              <motion.div 
                initial={{ opacity: 0, y: 20, scale: 0.95, x: '-50%' }}
                animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
                exit={{ opacity: 0, y: 15, scale: 0.95, x: '-50%' }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                style={{
                  position: 'fixed',
                  bottom: '90px',
                  left: '50%',
                  backgroundColor: 'rgba(26, 32, 44, 0.95)',
                  border: '1px solid rgba(90, 120, 255, 0.2)',
                  color: '#EAEAEA',
                  padding: '12px 24px',
                  borderRadius: '30px',
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  zIndex: 3000,
                  boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* 1. Loading State */}
          {nearbyLoading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[1, 2, 3].map(i => (
                <div key={`skeleton-${i}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', backgroundColor: 'var(--bg-secondary)', borderRadius: '16px', border: '1px solid var(--border-color)', opacity: 0.6 }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                     <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', animation: 'pulse 1.5s infinite' }} />
                     <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                       <div style={{ width: '120px', height: '14px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.05)', animation: 'pulse 1.5s infinite' }} />
                       <div style={{ width: '80px', height: '12px', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.03)', animation: 'pulse 1.5s infinite' }} />
                     </div>
                   </div>
                   <div style={{ width: '90px', height: '36px', borderRadius: '24px', backgroundColor: 'rgba(255,255,255,0.05)', animation: 'pulse 1.5s infinite' }} />
                </div>
              ))}
            </div>
          )}
          
          {/* 2. Error State */}
          {!nearbyLoading && nearbyError && (
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               style={{ textAlign: 'center', backgroundColor: 'var(--bg-secondary)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255, 68, 68, 0.2)' }}
            >
               <p style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '4px' }}>Unable to load nearby users</p>
               <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>{nearbyError}</p>
               <button onClick={() => window.location.reload()} style={{ padding: '8px 24px', backgroundColor: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-primary)', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '500', border: '1px solid rgba(255,255,255,0.1)' }}>
                 Refresh page
               </button>
            </motion.div>
          )}

          {/* 3. Empty State */}
          {!nearbyLoading && !nearbyError && filteredNearbyUsers.length === 0 && (
            <motion.div 
              style={{ textAlign: 'center', marginTop: '100px', padding: '0 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div style={{ width: '64px', height: '64px', borderRadius: '32px', backgroundColor: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid rgba(255,255,255,0.04)', boxShadow: '0 12px 40px rgba(0,0,0,0.15)' }}>
                <span style={{ fontSize: '1.5rem', opacity: 0.8 }}>📡</span>
              </div>
              <p style={{ fontWeight: '500', color: 'var(--text-primary)', marginBottom: '8px', fontSize: '1.1rem', letterSpacing: '-0.01em' }}>It's quiet here</p>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>We'll notify you when someone arrives.</p>
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {noteModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{ backgroundColor: 'rgba(22, 22, 24, 0.98)', width: '100%', maxWidth: '340px', borderRadius: '24px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 24px 48px rgba(0,0,0,0.6)' }}
            >
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px', textAlign: 'center' }}>Send a wave</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '20px' }}>Help them recognize you</p>
              
              <div style={{ position: 'relative', marginBottom: '24px' }}>
                <input 
                  type="text" 
                  value={waveNote}
                  onChange={(e) => {
                    const text = e.target.value;
                    if (text.length <= 100) setWaveNote(text);
                    console.log("WAVE_NOTE_TEXT_CHANGED", text.length);
                  }}
                  placeholder="If you'd like to say something..."
                  style={{ width: '100%', backgroundColor: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '16px 20px', color: '#FFFFFF', fontSize: '1.05rem', outline: 'none', transition: 'border-color 0.2s', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.2)' }}
                  onFocus={(e) => e.target.style.borderColor = 'rgba(90, 120, 255, 0.5)'}
                  onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
                <div style={{ position: 'absolute', right: '12px', bottom: '-20px', fontSize: '0.75rem', color: waveNote.length > 90 ? 'var(--accent-purple)' : 'var(--text-secondary)' }}>
                  {waveNote.length}/100
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={cancelWave}
                  style={{ flex: 1, padding: '12px', borderRadius: '16px', backgroundColor: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-secondary)', fontWeight: '500', fontSize: '0.95rem' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmWave}
                  style={{ flex: 1, padding: '14px', borderRadius: '16px', backgroundColor: 'var(--accent-blue)', color: 'white', fontWeight: '600', fontSize: '1rem', border: 'none', boxShadow: '0 8px 24px rgba(90, 120, 255, 0.25)', transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)' }}
                >
                  Send Wave
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ConnectRoom;
