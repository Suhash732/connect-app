import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, MoreVertical, Phone, Video, Clock, Check, CheckCheck } from 'lucide-react';
import { useChats } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

const ChatDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { chats, sendMessage } = useChats();
  const [text, setText] = useState('');
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const { currentUser } = useAuth();
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [toast, setToast] = useState('');
  
  const chat = chats.find(c => c.id === id);

  // Add a temporary loader state for chat initialization
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Keep it loading for at least 1500ms to allow Firestore latency compensation
    const t = setTimeout(() => setIsInitializing(false), 1500);
    if (chat) setIsInitializing(false);
    return () => clearTimeout(t);
  }, [chat]);

  const [otherUserBlockedList, setOtherUserBlockedList] = useState([]);
  const [currentUserBlockedList, setCurrentUserBlockedList] = useState([]);
  
  useEffect(() => {
    if (!chat?.user?.id) return;
    const unsub = onSnapshot(doc(db, 'users', chat.user.id), (docSnap) => {
      if (docSnap.exists()) {
         setOtherUserBlockedList(docSnap.data().blockedUsers || []);
      }
    });
    return () => unsub();
  }, [chat?.user?.id]);

  useEffect(() => {
    if (!currentUser?.id) return;
    const unsub = onSnapshot(doc(db, 'users', currentUser.id), (docSnap) => {
      if (docSnap.exists()) {
         setCurrentUserBlockedList(docSnap.data().blockedUsers || []);
      }
    });
    return () => unsub();
  }, [currentUser?.id]);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  
  const isRemoteTyping = chat?.typingStatus?.[chat?.user?.id] === true;

  // Add a console log when remote typing state changes
  useEffect(() => {
    console.log(`[Typing] Remote user (${chat?.user?.id}) typing status: ${isRemoteTyping}`);
  }, [isRemoteTyping, chat?.user?.id]);

  const [messagesError, setMessagesError] = useState(null);

  useEffect(() => {
    if (!id) return;
    const q = query(collection(db, 'chats', id, 'messages'), orderBy('timestamp', 'asc'));
    const unsubscribe = onSnapshot(q, { includeMetadataChanges: true }, (snapshot) => {
      setMessagesError(null);
      const msgs = snapshot.docs.map(docSnap => ({ 
        id: docSnap.id, 
        ...docSnap.data(),
        isPending: docSnap.metadata.hasPendingWrites
      }));
      
      msgs.forEach(msg => {
        // Receiver logic - transition from delivered to seen
        if (msg.senderId !== currentUser?.id && msg.senderId !== 'me' && msg.status === 'delivered') {
          console.log(`[Status Tracker] Found delivered message for receiver: ${msg.id}`);
          const msgRef = doc(db, 'chats', id, 'messages', msg.id);
          updateDoc(msgRef, { status: 'seen' })
            .then(() => console.log(`[Status Tracker] Successfully updated message ${msg.id} to seen.`))
            .catch(console.error);
        }
        
        // Sender logic - log receipt of seen updates
        if ((msg.senderId === currentUser?.id || msg.senderId === 'me') && msg.status === 'seen') {
          console.log(`[Status Tracker] Sender received 'seen' update for message: ${msg.id}`);
        }
      });

      setMessages(msgs);
    }, (error) => {
      console.error("CHAT_LOADING_ERROR", error);
      setMessagesError("Unable to load conversation");
    });
    return () => unsubscribe();
  }, [id, currentUser?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const executeBlockUser = async () => {
    console.log("BLOCK_CONFIRM_CLICKED");
    const currentUserId = currentUser?.id;
    const otherUserId = chat?.user?.id;
    
    console.log("CURRENT_USER_ID:", currentUserId);
    console.log("OTHER_USER_ID:", otherUserId);
    console.log("USER_DOC_PATH:", `users/${currentUserId}`);
    console.log("BLOCKED_USERS_BEFORE:", currentUser?.blockedUsers || []);

    if (!currentUserId || !otherUserId || currentUserId === otherUserId) {
       console.log("BLOCK_SAVE_ERROR: Invalid or missing IDs");
       setToast("Unable to block user");
       return;
    }

    if (currentUser?.blockedUsers?.includes(otherUserId)) {
       console.log("BLOCK_ACTION_SKIPPED: Already blocked");
       setToast("User already blocked");
       setShowBlockModal(false);
       return;
    }

    try {
      await setDoc(doc(db, 'users', currentUserId), {
        blockedUsers: arrayUnion(otherUserId)
      }, { merge: true });
      console.log("BLOCK_SAVE_SUCCESS");
      setToast("User blocked");
      setShowBlockModal(false);
    } catch (error) {
      console.log("BLOCK_SAVE_ERROR", error);
      setToast("Unable to block user");
    }
  };

  const executeUnblockUser = async () => {
    const currentUserId = currentUser?.id;
    const otherUserId = chat?.user?.id;
    if (!currentUserId || !otherUserId) return;
    try {
      await updateDoc(doc(db, 'users', currentUserId), {
        blockedUsers: arrayRemove(otherUserId)
      });
      setToast("User unblocked");
    } catch (error) {
      console.log("UNBLOCK_SAVE_ERROR", error);
      setToast("Unable to unblock user");
    }
  };

  const updateTypingStatus = async (status) => {
    if (!currentUser || !id) {
       console.log("updateTypingStatus ABORTED: Missing currentUser or id", currentUser, id);
       return;
    }
    const didIBlockLocal = currentUserBlockedList.includes(chat?.user?.id) || false;
    const didTheyBlockLocal = otherUserBlockedList.includes(currentUser?.id) || false;
    if (didIBlockLocal || didTheyBlockLocal) {
       console.log("TYPING_PREVENTED_DUE_TO_BLOCK");
       return;
    }
    console.log("INPUT_TYPING_DETECTED");
    try {
      const chatRef = doc(db, 'chats', id);
      if (status) {
        console.log(`WRITING_TYPING_TRUE`, id, currentUser.id, text);
      } else {
        console.log(`WRITING_TYPING_FALSE`, id, currentUser.id, text);
      }
      await setDoc(chatRef, {
        typingStatus: {
          [currentUser.id]: status
        }
      }, { merge: true });
      console.log(`FIRESTORE_TYPING_WRITE_SUCCESS: ${status}`);
    } catch (e) {
      console.error("[Typing] Error updating typing status", e);
    }
  };

  const handleTextChange = (e) => {
    const newVal = e.target.value;
    console.log(`[Typing] Input value changed: "${newVal}"`);
    setText(newVal);
    
    if (!newVal.trim()) {
       if (isTyping) {
         console.log("[Typing] Input empty! Setting typing false.");
         setIsTyping(false);
         // Clear typing state immediately if empty
         updateTypingStatus(false);
         if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
       }
       return;
    }

    if (!isTyping) {
      console.log("[Typing] Fresh typing start! Setting typing true.");
      setIsTyping(true);
      updateTypingStatus(true);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      console.log("[Typing] Inactivity timeout! Setting typing false.");
      setIsTyping(false);
      updateTypingStatus(false);
    }, 1500);
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (isTyping) {
        updateTypingStatus(false);
      }
    };
  }, [isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    const didIBlockLocal = currentUserBlockedList.includes(chat?.user?.id) || false;
    const didTheyBlockLocal = otherUserBlockedList.includes(currentUser?.id) || false;
    if (didIBlockLocal || didTheyBlockLocal) {
       console.log("MESSAGE_SEND_PREVENTED_DUE_TO_BLOCK");
       return;
    }
    if (text.trim()) {
      const currentText = text.trim();
      setText('');
      
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (isTyping) {
        setIsTyping(false);
        updateTypingStatus(false);
      }
      
      const success = await sendMessage(id, currentText);
      if (!success) {
         setToast("Message failed to send. Please try again.");
         setText(currentText); // strictly preserving UX flow by reversing failed optimisms
      }
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isDifferentDay = (ts1, ts2) => {
    if (!ts1 || !ts2) return true;
    const d1 = ts1.toDate ? ts1.toDate() : new Date(ts1);
    const d2 = ts2.toDate ? ts2.toDate() : new Date(ts2);
    return d1.toDateString() !== d2.toDateString();
  };

  const formatDateSep = (ts) => {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined });
  };

  // Safe derived values using real-time Firestore snapshots
  const didIBlock = currentUserBlockedList.includes(chat?.user?.id) || false;
  const didTheyBlock = otherUserBlockedList.includes(currentUser?.id) || false;
  const isChatBlocked = didIBlock || didTheyBlock;

  // Conditional Rendering AFTER all hooks and derived values
  useEffect(() => {
    if (chat && currentUser) {
       console.log("CHAT_CURRENT_USER_ID:", currentUser.id);
       console.log("CHAT_OTHER_USER_ID:", chat.user.id);
       console.log("CHAT_CURRENT_USER_BLOCKED_USERS:", currentUserBlockedList);
       console.log("CHAT_OTHER_USER_BLOCKED_USERS:", otherUserBlockedList);
       console.log("CHAT_IS_BLOCKED:", isChatBlocked);
    }
  }, [didIBlock, didTheyBlock, chat, currentUser, currentUserBlockedList, otherUserBlockedList]);
  if (isInitializing || !currentUser) {
    return (
      <div className="animate-fade-in screen-wrapper" style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#0B0B0B', zIndex: 1000, padding: 0, height: '100vh', width: '100vw' }}>
        {/* Fake Header skeleton */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.03)', backgroundColor: 'rgba(11,11,11,0.85)', backdropFilter: 'blur(20px)', height: '60px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={() => navigate('/chats')} style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center' }}><ArrowLeft size={24} /></button>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ width: '100px', height: '14px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
              <div style={{ width: '60px', height: '10px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }} />
            </div>
          </div>
        </div>
        {/* Fake Messages skeleton */}
        <div style={{ flex: 1, padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '16px', backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(30, 36, 45, 0.4) 0%, rgba(11, 11, 11, 1) 100%)' }}>
           <div style={{ alignSelf: 'flex-start', width: '60%', height: '40px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '18px 18px 18px 4px', animation: 'pulse 1.5s infinite' }} />
           <div style={{ alignSelf: 'flex-end', width: '50%', height: '40px', backgroundColor: 'rgba(90, 120, 255, 0.1)', borderRadius: '18px 18px 4px 18px', animation: 'pulse 1.5s infinite' }} />
           <div style={{ alignSelf: 'flex-start', width: '70%', height: '60px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '18px 18px 18px 4px', animation: 'pulse 1.5s infinite' }} />
        </div>
        {/* Fake Input skeleton */}
        <div style={{ padding: '12px 16px', backgroundColor: 'rgba(11, 11, 11, 0.85)', borderTop: '1px solid rgba(255,255,255,0.03)', paddingBottom: 'calc(env(safe-area-inset-bottom, 16px) + 12px)', display: 'flex', gap: '12px' }}>
           <div style={{ flex: 1, height: '48px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '24px', animation: 'pulse 1.5s infinite' }} />
           <div style={{ width: '48px', height: '48px', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: '50%', animation: 'pulse 1.5s infinite' }} />
        </div>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="animate-fade-in screen-wrapper" style={{ padding: '20px', height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '8px' }}>Chat not found or still loading.</p>
        <button onClick={() => navigate('/chats')} style={{ marginTop: '12px', color: 'var(--text-primary)', padding: '8px 20px', borderRadius: '24px', backgroundColor: 'rgba(255,255,255,0.08)', fontWeight: '500', border: '1px solid rgba(255,255,255,0.1)' }}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in screen-wrapper" style={{ display: 'flex', flexDirection: 'column', backgroundColor: '#0B0B0B', zIndex: 1000, padding: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.02)', backgroundColor: 'rgba(11,11,11,0.85)', backdropFilter: 'blur(24px)', position: 'sticky', top: 0, zIndex: 50, height: 'auto', minHeight: '64px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => navigate('/chats')} style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', padding: '4px', marginLeft: '-4px' }}>
            <ArrowLeft size={24} />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: '600', fontSize: '1.1rem', color: '#FFFFFF', letterSpacing: '-0.01em' }}>
              @{(typeof chat?.user?.name === 'string' ? chat.user.name : (typeof chat?.user?.username === 'string' ? chat.user.username : 'User')).toLowerCase().replace(/\s+/g, '')}
            </span>
            <span style={{ fontSize: '0.8rem', color: isRemoteTyping ? 'var(--accent-blue)' : 'rgba(255,255,255,0.4)', marginTop: '2px', fontWeight: isRemoteTyping ? '600' : '500' }}>
              {isRemoteTyping ? 'typing...' : 'Active now'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '20px', color: 'var(--text-secondary)', alignItems: 'center' }}>
          <Phone size={20} style={{ cursor: 'pointer' }} />
          <Video size={20} style={{ cursor: 'pointer' }} />
          <div style={{ position: 'relative' }}>
            <MoreVertical 
              size={20} 
              onClick={() => setShowMenu(!showMenu)} 
              style={{ cursor: 'pointer' }} 
            />
            {showMenu && (
              <div style={{
                position: 'absolute',
                top: '30px',
                right: '0',
                backgroundColor: '#1E1E1E',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '4px',
                width: '120px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                zIndex: 100
              }}>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    if (didIBlock) {
                      executeUnblockUser();
                    } else {
                      setShowBlockModal(true);
                    }
                  }}
                  style={{
                    width: '100%',
                    padding: '10px',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    color: didIBlock ? '#4ADE80' : '#FF4444',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    borderRadius: '4px'
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                  onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
                >
                  {didIBlock ? '🔓 Unblock User' : '🚫 Block User'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ 
        flex: 1, 
        padding: '20px 16px', 
        overflowY: 'auto', 
        display: 'flex', 
        flexDirection: 'column', 
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(ellipse at 50% 30%, rgba(59, 130, 246, 0.03) 0%, transparent 80%)', pointerEvents: 'none', zIndex: -1 }} />
        {messagesError ? (
           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
             <p style={{ color: '#FF4444', marginBottom: '8px', fontWeight: '500' }}>Unable to load conversation</p>
             <p style={{ fontSize: '0.9rem' }}>Please try again</p>
           </div>
        ) : messages.length === 0 ? (
           <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
             <div style={{ width: '64px', height: '64px', borderRadius: '32px', backgroundColor: 'rgba(90, 120, 255, 0.08)', border: '1px solid rgba(90,120,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px', fontSize: '1.5rem', boxShadow: '0 8px 32px rgba(90,120,255,0.1)' }}>👋</div>
             <p style={{ color: 'var(--text-primary)', fontWeight: '500', marginBottom: '6px', fontSize: '1.05rem', letterSpacing: '-0.01em' }}>Start the conversation</p>
             <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)' }}>Say hello to begin chatting</p>
           </div>
        ) : (
          messages.map((msg, i) => {
            if (!msg || !msg.id) return null; // Safe guard
          
          const isMe = msg.senderId === currentUser?.id || msg.senderId === 'me';
          const prevMsg = messages[i - 1] || null;
          const nextMsg = messages[i + 1] || null;
          
          let diffDay = false;
          let isLastDayDiff = false;
          try { 
            diffDay = isDifferentDay(prevMsg?.timestamp, msg.timestamp); 
            isLastDayDiff = nextMsg ? isDifferentDay(msg.timestamp, nextMsg.timestamp) : false;
          } catch(e) { console.error("Date eval error", e); }
          
          const isFirstInGroup = !prevMsg || prevMsg.senderId !== msg.senderId || diffDay;
          const isLastInGroup = !nextMsg || nextMsg.senderId !== msg.senderId || isLastDayDiff;
          
          const marginTop = isFirstInGroup ? '16px' : '4px';
          
          let borderRadius = '24px';
          if (!isMe) {
            borderRadius = `${isFirstInGroup ? '24px' : '6px'} 24px 24px ${isLastInGroup ? '24px' : '6px'}`;
          } else {
            borderRadius = `24px ${isFirstInGroup ? '24px' : '6px'} ${isLastInGroup ? '24px' : '6px'} 24px`;
          }

          return (
            <React.Fragment key={msg.id}>
              {diffDay && (
                <div style={{ display: 'flex', justifyContent: 'center', margin: '24px 0 16px 0' }}>
                  <div style={{ 
                    backgroundColor: 'rgba(255,255,255,0.04)', 
                    padding: '6px 14px', 
                    borderRadius: '14px', 
                    fontSize: '0.75rem', 
                    color: 'rgba(255, 255, 255, 0.45)',
                    fontWeight: '500'
                  }}>
                    {formatDateSep(msg.timestamp)}
                  </div>
                </div>
              )}
            <motion.div
              layout
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '78%',
                backgroundColor: isMe ? 'var(--accent-blue)' : 'rgba(255,255,255,0.04)',
                color: isMe ? '#FFFFFF' : 'var(--text-primary)',
                padding: '14px 18px',
                borderRadius,
                position: 'relative',
                marginTop,
                border: '1px solid transparent',
                boxShadow: isMe ? '0 8px 24px rgba(59, 130, 246, 0.15), inset 0 1px 1px rgba(255,255,255,0.1)' : '0 4px 12px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.03)'
              }}
            >
              <div style={{ 
                wordBreak: 'break-word', 
                whiteSpace: 'pre-wrap', 
                fontSize: '0.95rem', 
                lineHeight: '1.4',
              }}>
                <span dir="ltr">{msg.text}</span>
                <span style={{ 
                  display: 'inline-flex',
                  alignItems: 'center',
                  float: 'right',
                  marginTop: '4px',
                  marginBottom: '-4px', // Tucks gently into the bottom padding
                  marginLeft: '14px',   // Strict text separation
                  height: '15px'
                }}>
                  <span style={{ 
                    fontSize: '10px', 
                    fontWeight: 400, 
                    lineHeight: 1, 
                    letterSpacing: '0', 
                    color: isMe ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.45)',
                  }}>
                    {formatTime(msg.timestamp)}
                  </span>
                  {isMe && (
                    <div style={{ display: 'flex', alignItems: 'center', marginLeft: '4px' }}>
                      {msg.isPending ? (
                        <Clock size={11} color="rgba(255, 255, 255, 0.65)" strokeWidth={1.5} />
                      ) : msg.status === 'seen' ? (
                        <svg viewBox="0 0 16 15" width="16" height="15" fill="#7CC7FF">
                          <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033L5.228 7.026a.365.365 0 0 0-.51.063l-.478.372a.365.365 0 0 0 .063.51l3.35 3.35a.365.365 0 0 0 .51-.063l6.787-8.432a.365.365 0 0 0-.063-.51z"/>
                          <path d="M10.153 3.316l-.478-.372a.365.365 0 0 0-.51.063L3.808 9.879a.32.32 0 0 1-.484.033L.37 7.026a.365.365 0 0 0-.51.063l-.478.372a.365.365 0 0 0 .063.51l3.35 3.35a.365.365 0 0 0 .51-.063l6.787-8.432a.365.365 0 0 0-.063-.51z"/>
                        </svg>
                      ) : msg.status === 'delivered' ? (
                        <svg viewBox="0 0 16 15" width="16" height="15" fill="rgba(255, 255, 255, 0.65)">
                          <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033L5.228 7.026a.365.365 0 0 0-.51.063l-.478.372a.365.365 0 0 0 .063.51l3.35 3.35a.365.365 0 0 0 .51-.063l6.787-8.432a.365.365 0 0 0-.063-.51z"/>
                          <path d="M10.153 3.316l-.478-.372a.365.365 0 0 0-.51.063L3.808 9.879a.32.32 0 0 1-.484.033L.37 7.026a.365.365 0 0 0-.51.063l-.478.372a.365.365 0 0 0 .063.51l3.35 3.35a.365.365 0 0 0 .51-.063l6.787-8.432a.365.365 0 0 0-.063-.51z"/>
                        </svg>
                      ) : (
                        <svg viewBox="0 0 11 15" width="11" height="15" fill="rgba(255, 255, 255, 0.65)">
                          <path d="M10.153 3.316l-.478-.372a.365.365 0 0 0-.51.063L3.808 9.879a.32.32 0 0 1-.484.033L.37 7.026a.365.365 0 0 0-.51.063l-.478.372a.365.365 0 0 0 .063.51l3.35 3.35a.365.365 0 0 0 .51-.063l6.787-8.432a.365.365 0 0 0-.063-.51z"/>
                        </svg>
                      )}
                    </div>
                  )}
                </span>
                <div style={{ clear: 'both' }} />
              </div>
            </motion.div>
            </React.Fragment>
          );
        }))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{ 
        padding: '12px 16px', 
        backgroundColor: 'rgba(11, 11, 11, 0.9)', 
        backdropFilter: 'blur(24px)',
        borderTop: '1px solid rgba(255,255,255,0.02)', 
        paddingBottom: 'calc(env(safe-area-inset-bottom, 16px) + 12px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        zIndex: 50
      }}>
        {isChatBlocked && (
          <div style={{ 
            textAlign: 'center', 
            color: 'var(--text-secondary)', 
            fontSize: '0.85rem',
            padding: '4px 0'
          }}>
            This conversation is unavailable
          </div>
        )}
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{
            flex: 1,
            backgroundColor: 'rgba(255,255,255,0.03)',
            borderRadius: '28px',
            display: 'flex',
            alignItems: 'center',
            padding: '2px', // Inner padding
          }}>
            <input
              type="text"
              placeholder={isChatBlocked ? "Messaging unavailable" : "Message..."}
              value={text}
              onChange={handleTextChange}
              disabled={isChatBlocked}
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                padding: '12px 16px',
                fontSize: '1rem',
                outline: 'none',
                opacity: isChatBlocked ? 0.6 : 1,
                cursor: isChatBlocked ? 'not-allowed' : 'text',
              }}
            />
          </div>
          <button 
            type="submit"
            disabled={isChatBlocked || !text.trim()}
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '23px',
              backgroundColor: (!isChatBlocked && text.trim()) ? 'var(--accent-blue)' : 'rgba(255,255,255,0.04)',
              color: '#FFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
              flexShrink: 0,
              cursor: (isChatBlocked || !text.trim()) ? 'not-allowed' : 'pointer',
              border: 'none',
              boxShadow: (!isChatBlocked && text.trim()) ? '0 4px 16px rgba(59, 130, 246, 0.3)' : 'none',
              marginBottom: '2px' // Align visually with input
            }}
          >
            <Send size={18} style={{ marginLeft: '2px', opacity: (!isChatBlocked && text.trim()) ? 1 : 0.5 }} />
          </button>
        </form>
      </div>

      {/* Block Modal */}
      {showBlockModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000
        }}>
          <div style={{
            backgroundColor: '#1A1A1A',
            borderRadius: '16px',
            padding: '24px',
            width: '80%',
            maxWidth: '320px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#FFF', fontSize: '1.2rem', fontWeight: '600' }}>Block user?</h3>
            <p style={{ margin: '0 0 24px 0', color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem', lineHeight: '1.4' }}>
              They will be added to your blocked list.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setShowBlockModal(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  background: 'transparent',
                  color: '#FFF',
                  border: 'none',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                onClick={executeBlockUser}
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  background: '#FF4444',
                  color: '#FFF',
                  border: 'none',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}
              >
                Block
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '100px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(255,255,255,0.9)',
          color: '#000',
          padding: '10px 20px',
          borderRadius: '24px',
          fontSize: '0.9rem',
          fontWeight: '500',
          zIndex: 3000,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
        }}>
          {toast}
        </div>
      )}
    </div>
  );
};

export default ChatDetail;
