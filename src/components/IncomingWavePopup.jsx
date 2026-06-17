import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Loader2 } from 'lucide-react';
import { useChats } from '../context/ChatContext';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

const IncomingWavePopup = () => {
  const { incomingWaves, respondToWave } = useChats();
  const [processingId, setProcessingId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [errorWaveId, setErrorWaveId] = useState(null);
  const [validWaves, setValidWaves] = useState([]);

  useEffect(() => {
    if (actionError) {
       const t = setTimeout(() => setActionError(null), 3500);
       return () => clearTimeout(t);
    }
  }, [actionError]);

  useEffect(() => {
    const checkWaves = async () => {
      const valid = [];
      for (const wave of incomingWaves) {
        const senderId = wave.fromUserId;
        const receiverId = wave.toUserId;
        console.log("WAVE_POPUP_CANDIDATE_FROM:", senderId);
        console.log("WAVE_POPUP_CANDIDATE_TO:", receiverId);
        
        try {
          const [senderSnap, receiverSnap] = await Promise.all([
            getDoc(doc(db, 'users', senderId)),
            getDoc(doc(db, 'users', receiverId))
          ]);
          
          const senderBlocked = senderSnap.exists() ? (senderSnap.data().blockedUsers || []) : [];
          const receiverBlocked = receiverSnap.exists() ? (receiverSnap.data().blockedUsers || []) : [];
          
          console.log("SENDER_BLOCKED_USERS:", senderBlocked);
          console.log("RECEIVER_BLOCKED_USERS:", receiverBlocked);
          
          const senderBlockedReceiver = senderBlocked.includes(receiverId);
          const receiverBlockedSender = receiverBlocked.includes(senderId);
          
          console.log("BLOCK_CHECK_SENDER_BLOCKED_RECEIVER:", senderBlockedReceiver);
          console.log("BLOCK_CHECK_RECEIVER_BLOCKED_SENDER:", receiverBlockedSender);
          
          if (senderBlockedReceiver || receiverBlockedSender) {
            console.log("WAVE_POPUP_HIDDEN_DUE_TO_BLOCK");
          } else {
            valid.push(wave);
          }
        } catch (err) {
          console.error("Error validating wave block status:", err);
          // Default to safe fallback (hide) if network fails
        }
      }
      setValidWaves(valid);
    };
    checkWaves();
  }, [incomingWaves]);

  const handleRespond = async (wave, status) => {
    setProcessingId(wave.id);
    setActionError(null);
    setErrorWaveId(null);
    const result = await respondToWave(wave, status);
    setProcessingId(null);
    
    if (result === "blocked") {
      console.log("BLOCKED_WAVE_LOADING_CLEARED");
      alert("This connection is no longer available");
      setValidWaves(prev => prev.filter(w => w.id !== wave.id));
    } else if (result === false) {
      console.log("WAVE_ACTION_FAILED");
      setErrorWaveId(wave.id);
      setActionError(status === 'accepted' ? 'Unable to open chat. Please try again.' : 'Unable to dismiss request. Please try again.');
    }
  };

  return (
    <div style={{ position: 'fixed', top: '80px', left: 0, width: '100%', pointerEvents: 'none', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
      <AnimatePresence>
        {validWaves.map((wave) => (
          <motion.div
            key={wave.id}
            initial={{ opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              width: '90%',
              maxWidth: '340px',
              backgroundColor: 'rgba(22, 22, 24, 0.98)',
              backdropFilter: 'blur(20px)',
              borderRadius: '24px',
              padding: '24px',
              border: '1px solid rgba(255,255,255,0.06)',
              boxShadow: '0 24px 48px rgba(0,0,0,0.6)',
              pointerEvents: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
          >
            <div style={{
               width: '46px', height: '46px', borderRadius: '50%',
               background: 'linear-gradient(135deg, rgba(90, 120, 255, 0.2), rgba(90, 120, 255, 0.05))',
               display: 'flex', alignItems: 'center', justifyContent: 'center',
               marginBottom: '14px', fontSize: '1.4rem',
               boxShadow: 'inset 0 1px 4px rgba(255,255,255,0.05), 0 4px 12px rgba(90, 120, 255, 0.1)'
            }}>
              👋
            </div>
            
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.2px' }}>
                {wave.fromUserName ? `${wave.fromUserName} wants to connect` : 'Someone wants to connect'}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', lineHeight: '1.4' }}>
                They just sent you a wave.<br/>Open the chat to say hello.
              </div>
              
              {wave.note && (
                <div style={{
                  marginTop: '16px',
                  padding: '12px 16px',
                  backgroundColor: 'rgba(0, 0, 0, 0.25)',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                  textAlign: 'left',
                  display: 'inline-flex',
                  flexDirection: 'column',
                  gap: '4px',
                  maxWidth: '100%'
                }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: '600', color: 'rgba(255, 255, 255, 0.4)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Note
                  </div>
                  <div style={{ fontSize: '0.95rem', lineHeight: '1.45', color: 'rgba(255, 255, 255, 0.95)', fontWeight: '400', wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                    {wave.note}
                  </div>
                  {(() => { console.log("WAVE_NOTE_RENDERED_RECEIVER_POPUP", wave.note); return null; })()}
                </div>
              )}
            </div>
            
            {actionError && errorWaveId === wave.id ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px 12px 12px', gap: '8px' }}>
                 <span style={{ color: '#FF4444', fontWeight: '500', fontSize: '0.9rem', textAlign: 'center' }}>{actionError}</span>
                 <button onClick={() => setActionError(null)} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', padding: '6px 16px', borderRadius: '16px', color: '#EAEAEA', fontSize: '0.85rem' }}>Dismiss</button>
              </motion.div>
            ) : processingId === wave.id ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px', color: 'var(--accent-blue)', gap: '10px' }}>
                 <Loader2 className="animate-spin" size={20} strokeWidth={2.5} />
                 <span style={{ fontWeight: '500', fontSize: '0.95rem' }}>{wave.status === 'accepted' ? 'Opening chat...' : 'Dismissing...'}</span>
              </motion.div>
            ) : (
              <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
                <button 
                  onClick={() => handleRespond(wave, 'rejected')}
                  style={{ flex: 1, padding: '14px', borderRadius: '16px', backgroundColor: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s ease', border: '1px solid transparent' }}
                  onMouseEnter={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = '#EAEAEA'; }}
                  onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; }}
                >
                  Ignore
                </button>
                <button 
                  onClick={() => handleRespond(wave, 'accepted')}
                  style={{ flex: 1, padding: '14px', borderRadius: '16px', backgroundColor: 'var(--accent-blue)', color: 'white', fontSize: '0.95rem', fontWeight: '600', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(90, 120, 255, 0.25)', transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                  onMouseDown={e => e.currentTarget.style.transform = 'scale(0.97)'}
                  onMouseUp={e => e.currentTarget.style.transform = 'scale(1.03)'}
                >
                  Accept
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default IncomingWavePopup;
