import { db } from '../firebase';
import { doc, collection, setDoc, addDoc, getDoc, updateDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes';

class NotificationService {
  constructor() {
    this.receiverCache = new Map();
  }

  /**
   * Fetches and caches receiver data (preferences, blocks) for 60 seconds
   * @param {string} receiverId - ID of the receiving user
   * @returns {Promise<Object>} - User data
   */
  async getReceiverData(receiverId) {
    const now = Date.now();
    const cached = this.receiverCache.get(receiverId);

    if (cached && now - cached.timestamp < 60000) {
      return cached.data;
    }

    try {
      const snap = await getDoc(doc(db, 'users', receiverId));
      if (!snap.exists()) {
        const defaultData = { blockedUsers: [], notificationPreferences: {} };
        this.receiverCache.set(receiverId, { data: defaultData, timestamp: now });
        return defaultData;
      }
      
      const data = snap.data();
      this.receiverCache.set(receiverId, { data, timestamp: now });
      return data;
    } catch (error) {
      console.error("Error fetching receiver data:", error);
      // Offline/Error behavior: Fail safely, allow notifications
      return { blockedUsers: [], notificationPreferences: {} };
    }
  }

  /**
   * Evaluates all conditions (self-notification, blocks, preferences) in one check
   */
  async canSendNotification(senderId, receiverId, type) {
    if (senderId === receiverId) return false; // Prevent self-notification
    
    const data = await this.getReceiverData(receiverId);
    
    // Check blocks
    const blockedUsers = data.blockedUsers || [];
    if (blockedUsers.includes(senderId)) return false;

    // Check preferences (Backward compatibility: assume true if undefined)
    const prefs = data.notificationPreferences || {};
    if (type === NOTIFICATION_TYPES.LIKE && prefs.likes === false) return false;
    if (type === NOTIFICATION_TYPES.COMMENT && prefs.comments === false) return false;
    if (type === NOTIFICATION_TYPES.MESSAGE && prefs.messages === false) return false;
    if (type === NOTIFICATION_TYPES.WAVE && prefs.waves === false) return false;

    return true;
  }

  /**
   * Send a LIKE notification
   */
  async sendLikeNotification(sender, receiverId, postId) {
    const canSend = await this.canSendNotification(sender.id, receiverId, NOTIFICATION_TYPES.LIKE);
    if (!canSend) return;

    try {
      const notificationId = `like_${postId}_${sender.id}`;
      const notificationRef = doc(db, 'users', receiverId, 'notifications', notificationId);
      
      await setDoc(notificationRef, {
        notificationId: notificationId,
        type: NOTIFICATION_TYPES.LIKE,
        senderId: sender.id,
        senderName: sender.username || 'Someone',
        senderAvatar: sender.avatar || '',
        message: 'liked your post.',
        postId: postId,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error sending like notification:", error);
    }
  }

  /**
   * Send a COMMENT notification
   */
  async sendCommentNotification(sender, receiverId, postId, commentText) {
    const canSend = await this.canSendNotification(sender.id, receiverId, NOTIFICATION_TYPES.COMMENT);
    if (!canSend) return;

    try {
      const notificationsRef = collection(db, 'users', receiverId, 'notifications');
      
      await addDoc(notificationsRef, {
        type: NOTIFICATION_TYPES.COMMENT,
        senderId: sender.id,
        senderName: sender.username || 'Someone',
        senderAvatar: sender.avatar || '',
        message: 'commented on your post.',
        postId: postId,
        commentText: commentText,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error sending comment notification:", error);
    }
  }

  /**
   * Send a MESSAGE notification
   */
  async sendMessageNotification(sender, receiverId, chatId, messageText) {
    const canSend = await this.canSendNotification(sender.id, receiverId, NOTIFICATION_TYPES.MESSAGE);
    if (!canSend) return;

    try {
      const notificationsRef = collection(db, 'users', receiverId, 'notifications');
      
      await addDoc(notificationsRef, {
        type: NOTIFICATION_TYPES.MESSAGE,
        senderId: sender.id,
        senderName: sender.username || 'Someone',
        senderAvatar: sender.avatar || '',
        message: 'sent you a message.',
        chatId: chatId,
        messageText: messageText,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error sending message notification:", error);
    }
  }

  /**
   * Send a WAVE notification
   */
  async sendWaveNotification(sender, receiverId, waveId) {
    const canSend = await this.canSendNotification(sender.id, receiverId, NOTIFICATION_TYPES.WAVE);
    if (!canSend) return;

    try {
      const notificationsRef = collection(db, 'users', receiverId, 'notifications');
      
      await addDoc(notificationsRef, {
        type: NOTIFICATION_TYPES.WAVE,
        senderId: sender.id,
        senderName: sender.username || 'Someone',
        senderAvatar: sender.avatar || '',
        message: 'sent you a wave.',
        waveId: waveId,
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error sending wave notification:", error);
    }
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(userId, notificationId) {
    try {
      const notificationRef = doc(db, 'users', userId, 'notifications', notificationId);
      await updateDoc(notificationRef, {
        isRead: true
      });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  }

  /**
   * Mark all unread notifications as read for a user
   */
  async markAllAsRead(userId, unreadNotifications) {
    if (!unreadNotifications || unreadNotifications.length === 0) return;

    try {
      const batch = writeBatch(db);
      
      unreadNotifications.forEach(notification => {
        const ref = doc(db, 'users', userId, 'notifications', notification.id);
        batch.update(ref, { isRead: true });
      });

      await batch.commit();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  }
}

export default new NotificationService();
