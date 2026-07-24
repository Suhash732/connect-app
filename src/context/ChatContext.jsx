import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../firebase';
import { collection, addDoc, getDoc, getDocs, query, where, serverTimestamp, onSnapshot, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import AlertManager from '../components/AlertManager';
import NotificationService from '../services/notificationService';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [nearbyLoading, setNearbyLoading] = useState(true);
  const [nearbyError, setNearbyError] = useState(null);
  
  const [chats, setChats] = useState([]);
  const [chatsLoading, setChatsLoading] = useState(true);
  const [chatsError, setChatsError] = useState(null);
  
  const { currentUser } = useAuth();
  const [incomingWaves, setIncomingWaves] = useState([]);
  const navigate = useNavigate();
  
  const [alerts, setAlerts] = useState([]);
  
  const notificationPrefs = useRef({ waveAlerts: true, waveAcceptedAlerts: true, messageAlerts: true });

  const addAlert = useCallback((alert) => {
    // PRE-CHECK PREFERENCES BEFORE ADDING ALERT
    if (alert.type === 'wave_received') {
      if (!notificationPrefs.current.waveAlerts) {
        console.log("WAVE_ALERT_PREF_ALLOWED_TRUE_FALSE", false);
        return;
      }
      console.log("WAVE_ALERT_PREF_ALLOWED_TRUE_FALSE", true);
    }
    else if (alert.type === 'wave_accepted') {
      if (!notificationPrefs.current.waveAcceptedAlerts) {
        console.log("WAVE_ACCEPTED_ALERT_PREF_ALLOWED_TRUE_FALSE", false);
        return;
      }
      console.log("WAVE_ACCEPTED_ALERT_PREF_ALLOWED_TRUE_FALSE", true);
    }
    else if (alert.type === 'new_message') {
      if (!notificationPrefs.current.messageAlerts) {
        console.log("MESSAGE_ALERT_PREF_ALLOWED_TRUE_FALSE", false);
        return;
      }
      console.log("MESSAGE_ALERT_PREF_ALLOWED_TRUE_FALSE", true);
    }

    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    setAlerts(prev => [...prev, { id, ...alert }]);
  }, []);

  const removeAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    // Load Notification Preferences securely as required
    const userRef = doc(db, 'users', currentUser.id);
    const unsubscribePrefs = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().notificationPreferences) {
        notificationPrefs.current = {
          waveAlerts: true, waveAcceptedAlerts: true, messageAlerts: true,
          ...docSnap.data().notificationPreferences
        };
      }
    });

    const usersRef = collection(db, 'users');
    const qUsers = query(usersRef, where('isOnline', '==', true));
    console.log("CONNECT_LOADING_START");
    const unsubscribeUsers = onSnapshot(qUsers, (snapshot) => {
      console.log("CONNECT_LOADING_SUCCESS");
      setNearbyLoading(false);
      setNearbyError(null);
      const activeUsers = snapshot.docs
        .map(docSnap => ({ id: docSnap.id, ...docSnap.data() }))
        .filter(user => user.userId && user.userId !== currentUser.id)
        .filter(user => {
          // Client-side stale user cleanup (2 minute threshold)
          if (!user.lastActive) return false;
          // Support both Firestore Timestamp objects and raw milliseconds
          const lastActiveMs = user.lastActive.toMillis ? user.lastActive.toMillis() : user.lastActive;
          return Date.now() - lastActiveMs < 120000;
        });
        
      console.log("Fetched active nearby users:", activeUsers);
      
      setNearbyUsers(activeUsers.map(u => ({
        id: u.userId,
        name: u.username,
        avatar: u.avatar,
        distance: 'Nearby',
        status: 'Online',
        blockedUsers: u.blockedUsers || []
      })));
    }, (error) => {
      console.error("CONNECT_LOADING_ERROR", error);
      setNearbyError("Unable to load nearby users");
      setNearbyLoading(false);
    });

    const wavesRef = collection(db, 'waves');
    const qWaves = query(wavesRef, where('toUserId', '==', currentUser.id), where('status', '==', 'pending'));
    let isInitialWavesLoad = true;
    
    const unsubscribeWaves = onSnapshot(qWaves, (snapshot) => {
      const waves = snapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() }));
      setIncomingWaves(waves);

      if (!isInitialWavesLoad) {
        snapshot.docChanges().forEach(change => {
           if (change.type === 'added') {
              const data = change.doc.data();
              console.log("TOAST_WAVE_RECEIVED_TRIGGERED");
              addAlert({ 
                title: `${data.fromUserName || 'Someone'} sent you a wave`, 
                subtitle: 'Open the profile to respond',
                icon: '👋',
                type: 'wave_received'
              });
           }
        });
      }
      isInitialWavesLoad = false;
    });

    const chatsRef = collection(db, 'chats');
    const qChats = query(chatsRef, where('participants', 'array-contains', currentUser.id));
    console.log("CHAT_LOADING_START");
    const unsubscribeChats = onSnapshot(qChats, (snapshot) => {
      console.log("CHAT_LOADING_SUCCESS");
      setChatsLoading(false);
      setChatsError(null);
      const activeChats = snapshot.docs.map(docSnapshot => {
        const data = docSnapshot.data();
        const otherUserId = data.participants.find(id => id !== currentUser.id) || data.participants[0];
        const otherUser = data.users?.[otherUserId] || { name: 'User', avatar: '' };
        return {
          id: docSnapshot.id,
          user: { id: otherUserId, name: otherUser.name, avatar: otherUser.avatar },
          lastMessage: data.lastMessage,
          timestamp: data.timestamp?.toMillis ? data.timestamp.toMillis() : Date.now(),
          unread: 0,
          typingStatus: data.typingStatus || {}
        };
      });
      activeChats.sort((a,b) => b.timestamp - a.timestamp);
      setChats(activeChats);
    }, (error) => {
      console.error("CHAT_LOADING_ERROR", error);
      setChatsError("Unable to load messages");
      setChatsLoading(false);
    });

    return () => {
      unsubscribePrefs();
      unsubscribeUsers();
      unsubscribeWaves();
      unsubscribeChats();
    };
  }, [currentUser]);

  const chatIds = chats.map(c => c.id).sort().join(',');

  const isInitialMessagesLoad = useRef({});

  useEffect(() => {
    if (!currentUser || !chatIds) return;
    
    const unsubscribes = chatIds.split(',').map(chatId => {
      const q = query(
        collection(db, 'chats', chatId, 'messages'),
        where('status', '==', 'sent')
      );
      
      // Initialize isolation flag per chat
      if (typeof isInitialMessagesLoad.current[chatId] === 'undefined') {
         isInitialMessagesLoad.current[chatId] = true;
      }

      return onSnapshot(q, (snapshot) => {
        const changes = snapshot.docChanges();

        if (!isInitialMessagesLoad.current[chatId]) {
           changes.forEach(change => {
             if (change.type === 'added') {
                const msg = change.doc.data();
                if (msg.senderId !== currentUser.id) {
                   if (!window.location.pathname.includes(`/chat/${chatId}`)) {
                      const chatObj = chats.find(c => c.id === chatId);
                      const senderName = chatObj?.user?.name || 'Someone';
                      console.log("TOAST_NEW_MESSAGE_TRIGGERED");
                      addAlert({
                         title: `New message from ${senderName}`,
                         subtitle: msg.text.substring(0, 30) + (msg.text.length > 30 ? '...' : ''),
                         icon: '💬',
                         type: 'new_message',
                         onClickRoute: `/chat/${chatId}`
                      });
                   }
                }
             }
           });
        }
        isInitialMessagesLoad.current[chatId] = false;

        snapshot.docs.forEach(docSnap => {
          const msg = docSnap.data();
          if (msg.senderId !== currentUser.id) {
            updateDoc(docSnap.ref, { status: 'delivered' }).catch(console.error);
          }
        });
      });
    });
    
    return () => unsubscribes.forEach(u => u());
  }, [chatIds, currentUser?.id, chats, addAlert]);

  const respondToWave = async (wave, responseStatus) => {
    try {
      console.log("WAVE_ACCEPT_START");
      console.log(`WAVE_DOC_ID: ${wave.id}`);
      
      const waveRef = doc(db, 'waves', wave.id);
      
      if (responseStatus === 'accepted') {
        // Stage 3 Strict acceptance guard
        const senderId = wave.fromUserId;
        const receiverId = wave.toUserId;
        
        try {
          const [senderSnap, receiverSnap] = await Promise.all([
            getDoc(doc(db, 'users', senderId)),
            getDoc(doc(db, 'users', receiverId))
          ]);
          
          const senderBlocked = senderSnap.exists() ? (senderSnap.data().blockedUsers || []) : [];
          const receiverBlocked = receiverSnap.exists() ? (receiverSnap.data().blockedUsers || []) : [];
          
          if (senderBlocked.includes(receiverId) || receiverBlocked.includes(senderId)) {
            console.log("WAVE_ACCEPT_PREVENTED_DUE_TO_BLOCK");
            return "blocked"; // Abort accept flow safely
          }
        } catch (err) {
          console.error("Error during wave acceptance block validation:", err);
        }

        const chatsRef = collection(db, 'chats');
        // Step 1: Check existing chat or create new
        let finalChatId = wave.chatId;
        if (!finalChatId) {
          console.log("FIND_EXISTING_CHAT_START");
          const chatQuery = query(chatsRef, where('participants', 'array-contains', currentUser.id));
          const chatDocs = await getDocs(chatQuery);
          
          for (const docSnap of chatDocs.docs) {
             const parts = docSnap.data().participants || [];
             if (parts.includes(wave.fromUserId) && parts.includes(wave.toUserId) && parts.length === 2) {
                finalChatId = docSnap.id;
                console.log(`EXISTING_CHAT_FOUND: ${finalChatId}`);
                break;
             }
          }
          
          if (!finalChatId) {
            console.log("CREATE_CHAT_START");
            const safeFromUser = typeof wave.fromUserName === 'string' ? wave.fromUserName : 'User';
            const safeToUser = typeof wave.toUserName === 'string' ? wave.toUserName : 'User';
            
            const chatData = {
              participants: [wave.fromUserId, wave.toUserId],
              users: {
                [wave.fromUserId]: { name: safeFromUser, avatar: wave.fromUserAvatar || '' },
                [wave.toUserId]: { name: safeToUser, avatar: wave.toUserAvatar || '' }
              },
              lastMessage: "Connected!",
              timestamp: serverTimestamp(),
              unread: 0,
              typingStatus: {}
            };
            
            const newChatRef = await addDoc(chatsRef, chatData);
            finalChatId = newChatRef.id;
            console.log("CREATE_CHAT_SUCCESS");
          }
        }
        
        // Step 2: Update exact wave status to accepted and link the correct chatId
        await updateDoc(waveRef, { status: responseStatus, chatId: finalChatId });

        // Step 3: Explicitly read the accepted wave document to extract waveData.chatId
        const acceptedWaveDoc = await getDoc(waveRef);
        const waveData = acceptedWaveDoc.data() || {};
        
        console.log("WAVE_ACCEPTED");
        console.log("WAVE_DOC_ID", acceptedWaveDoc.id);
        console.log("WAVE_DATA_CHAT_ID", waveData.chatId);
        
        const extractedChatId = waveData.chatId;
        
        if (!extractedChatId || typeof extractedChatId !== 'string') {
          console.error("Invalid or missing chatId read from waveData. Navigation aborted.");
           return;
        }

        console.log("CHECKING_CHAT_DOC_EXISTS");
        const verifyDoc = await getDoc(doc(db, 'chats', extractedChatId));
        console.log(`CHAT_DOC_EXISTS_${verifyDoc.exists() ? 'TRUE' : 'FALSE'}`);
        
        if (!verifyDoc.exists()) {
           console.error("The chat document extracted from the wave DOES NOT EXIST. Cannot navigate.");
           return;
        }
        
        console.log("FINAL_CHAT_ID_USED_FOR_NAVIGATION", extractedChatId);
        console.log("NAVIGATING_TO_CHAT_ID", extractedChatId);
        console.log("WAVE_ACCEPT_SUCCESS");
        navigate(`/chat/${extractedChatId}`);
        return true;
      } else {
        await updateDoc(waveRef, { status: responseStatus });
        console.log("WAVE_REJECT_SUCCESS");
        return true;
      }
    } catch (error) {
      console.error("WAVE_ACCEPT_ERROR", error);
      return false;
    }
  };

  const sendWave = async (userId, waveNote = '') => {
    const userToWave = nearbyUsers.find(u => u.id === userId);
    
    if (!currentUser) return;

    try {
      console.log("CURRENT_USER_ID:", currentUser.id);
      console.log("WAVE_TARGET_ID:", userId);
      
      // Stage 3 Validation: Fresh block list read (Two-way check)
      const [senderSnap, receiverSnap] = await Promise.all([
        getDoc(doc(db, 'users', currentUser.id)),
        getDoc(doc(db, 'users', userId))
      ]);
      const senderBlocked = senderSnap.exists() ? (senderSnap.data().blockedUsers || []) : [];
      const receiverBlocked = receiverSnap.exists() ? (receiverSnap.data().blockedUsers || []) : [];
      
      console.log("CURRENT_USER_BLOCKED_USERS:", senderBlocked);
      
      const isBlocked = senderBlocked.includes(userId) || receiverBlocked.includes(currentUser.id);
      console.log("WAVE_BLOCK_CHECK_RESULT:", isBlocked);
      
      if (isBlocked) {
        console.log("WAVE_PREVENTED_DUE_TO_BLOCK");
        console.log("BLOCKED_PENDING_WAVE_IGNORED");
        alert("Cannot wave this user");
        return false; // Abort wave creation
      }
      
      const alreadyConnected = chats.some(chat => chat.user && chat.user.id === userId);
      if (alreadyConnected) {
        console.log("WAVE_CREATION_BLOCKED_ALREADY_CONNECTED", userId);
        alert("You are already connected with this user.");
        return false; // Abort duplicate wave creation
      }
      
    } catch (err) {
      console.error("Safeguard error during wave validation:", err);
    }

    try {
      const wavesRef = collection(db, 'waves');
      const q = query(wavesRef, where('fromUserId', '==', currentUser.id), where('toUserId', '==', userId));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        const waveData = {
          fromUserId: currentUser.id,
          fromUserName: currentUser.username || 'User',
          fromUserAvatar: currentUser.avatar || '',
          toUserId: userId,
          toUserName: userToWave?.name || 'User',
          toUserAvatar: userToWave?.avatar || '',
          status: 'pending',
          createdAt: serverTimestamp()
        };
        
        if (waveNote && waveNote.trim().length > 0) {
          waveData.note = waveNote.trim().substring(0, 100);
          console.log("WAVE_NOTE_INCLUDED_IN_DOC", waveData.note);
        }

        const newWaveRef = await addDoc(wavesRef, waveData);
        console.log('Wave documented in Firestore');
        
        if (userId && userId !== currentUser.id) {
          await NotificationService.sendWaveNotification(currentUser, userId, newWaveRef.id);
        }
        
        // Listen to this specific wave to redirect sender when accepted
        const unsub = onSnapshot(newWaveRef, (docSnap) => {
          const data = docSnap.data();
          if (data?.status === 'accepted' && data?.chatId) {
             console.log("TOAST_WAVE_ACCEPTED_TRIGGERED");
             addAlert({
               title: `You’re now connected with ${userToWave?.name || 'User'}`,
               subtitle: 'Start the conversation',
               icon: '✨',
               type: 'wave_accepted',
               onClickRoute: `/chat/${data.chatId}`
             });
             navigate(`/chat/${data.chatId}`);
             unsub();
          } else if (data?.status === 'rejected') {
             unsub();
          }
        });
        return true;
      } else {
        console.log('Wave already sent to this user');
        return true;
      }
    } catch (error) {
      console.error('Wave Firestore error:', error);
      return false;
    }
  };

  const sendMessage = async (chatId, text) => {
    if (!currentUser) return false;
    
    const existingChat = chats.find(c => c.id === chatId);
    const receiverId = existingChat?.user?.id;

    try {
      console.log("MESSAGE_SEND_START");
      const chatRef = doc(db, 'chats', chatId);
      const chatDoc = await getDoc(chatRef);
      if (chatDoc.exists()) {
        const data = chatDoc.data();
        const otherUserId = data.participants.find(id => id !== currentUser.id);
        
        if (otherUserId) {
           const [senderSnap, receiverSnap] = await Promise.all([
             getDoc(doc(db, 'users', currentUser.id)),
             getDoc(doc(db, 'users', otherUserId))
           ]);
           
           const senderBlocked = senderSnap.exists() ? (senderSnap.data().blockedUsers || []) : [];
           const receiverBlocked = receiverSnap.exists() ? (receiverSnap.data().blockedUsers || []) : [];
           
           if (senderBlocked.includes(otherUserId) || receiverBlocked.includes(currentUser.id)) {
              console.log("MESSAGE_SEND_PREVENTED_DUE_TO_BLOCK");
              return false; // Safely abort without writing message
           }
        }
      }

      const messagesRef = collection(db, 'chats', chatId, 'messages');
      const newMessage = { 
        senderId: currentUser.id, 
        text, 
        timestamp: serverTimestamp(),
        status: 'sent'
      };
      
      await addDoc(messagesRef, newMessage);
      await updateDoc(chatRef, {
        lastMessage: text,
        timestamp: serverTimestamp()
      });
      console.log("MESSAGE_SEND_SUCCESS");

      if (receiverId && receiverId !== currentUser.id) {
        const messagePreview = text.length > 50 ? text.substring(0, 50) + '...' : text;
        await NotificationService.sendMessageNotification(currentUser, receiverId, chatId, messagePreview);
      }

      return true;
    } catch (error) {
      console.error("MESSAGE_SEND_ERROR", error);
      return false;
    }
  };

  return (
    <ChatContext.Provider value={{ 
      nearbyUsers, nearbyLoading, nearbyError, 
      chats, chatsLoading, chatsError, 
      sendWave, sendMessage, incomingWaves, respondToWave 
    }}>
      <AlertManager alerts={alerts} removeAlert={removeAlert} />
      {children}
    </ChatContext.Provider>
  );
};

export const useChats = () => useContext(ChatContext);
