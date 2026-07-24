import { NOTIFICATION_TYPES } from '../constants/notificationTypes';

export const groupNotifications = (notifications) => {
  if (!notifications || !Array.isArray(notifications)) return [];

  const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
  const groupedResult = [];
  
  // We'll keep track of active groups to easily append to them.
  // Key: `${postId}_${isRead}`
  const activeGroups = new Map();

  notifications.forEach(notification => {
    if (notification.type !== NOTIFICATION_TYPES.LIKE || !notification.postId) {
      groupedResult.push(notification);
      return;
    }

    const timestamp = notification.createdAt?.toDate 
        ? notification.createdAt.toDate().getTime() 
        : new Date(notification.createdAt).getTime();
        
    const key = `${notification.postId}_${notification.isRead}`;

    if (activeGroups.has(key)) {
      const groupData = activeGroups.get(key);
      const groupNewestTimestamp = groupData.newestTimestamp;
      
      // Condition 4: Created within 24 hours of one another (using newest as anchor)
      if (groupNewestTimestamp - timestamp <= TWENTY_FOUR_HOURS) {
        groupData.notifications.push(notification);
        
        if (notification.senderId && !groupData.seenSenders.has(notification.senderId)) {
          groupData.seenSenders.add(notification.senderId);
          groupData.uniqueSenders.push({
            id: notification.senderId,
            name: notification.senderName,
            avatar: notification.senderAvatar
          });
        }
        return;
      }
    }

    // Condition 1, 2, 3: Create a new group for this LIKE
    const newGroupData = {
      isGroupRef: true,
      type: 'LIKE_GROUP',
      id: `group_${notification.id}`,
      postId: notification.postId,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
      newestTimestamp: timestamp,
      notifications: [notification],
      seenSenders: new Set(notification.senderId ? [notification.senderId] : []),
      uniqueSenders: notification.senderId ? [{
        id: notification.senderId,
        name: notification.senderName,
        avatar: notification.senderAvatar
      }] : []
    };
    
    activeGroups.set(key, newGroupData);
    groupedResult.push(newGroupData);
  });

  return groupedResult.map(item => {
    if (!item.isGroupRef) return item;
    
    if (item.notifications.length === 1) {
      return item.notifications[0];
    }
    
    // Cleanup internal properties
    delete item.isGroupRef;
    delete item.seenSenders;
    delete item.newestTimestamp;
    
    return item;
  });
};
