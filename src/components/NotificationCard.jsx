import React from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes';
import PostPreview from './PostPreview';
import MessagePreview from './MessagePreview';
import WavePreview from './WavePreview';
import { formatRelativeTime } from '../utils/timeFormatter';

const getTypeEmoji = (type) => {
  switch (type) {
    case 'LIKE_GROUP':
    case NOTIFICATION_TYPES.LIKE: return '❤️';
    case NOTIFICATION_TYPES.COMMENT: return '💬';
    case NOTIFICATION_TYPES.MESSAGE: return '✉️';
    case NOTIFICATION_TYPES.WAVE: return '👋';
    default: return '🔔';
  }
};

const getPreviewText = (notification) => {
  if (notification.type === NOTIFICATION_TYPES.COMMENT && notification.commentText) {
    const text = notification.commentText;
    return `commented: "${text.length > 60 ? text.substring(0, 60) + '...' : text}"`;
  }
  if (notification.type === NOTIFICATION_TYPES.MESSAGE && notification.messageText) {
    // Some implementations might have stored the message text in 'message' or 'messageText'
    // The prompt says: "If notification type is MESSAGE Show Message: "Hey, can we talk..."
    // Let's assume the notification.messageText or notification.text contains it. 
    // Wait, the original code doesn't explicitly show messageText, it just shows notification.message.
    // I'll format it based on the notification type if it's a message preview.
  }
  return null;
};

const generateGroupName = (senders) => {
  if (!senders || senders.length === 0) return 'Someone';
  if (senders.length === 1) return senders[0].name;
  if (senders.length === 2) return `${senders[0].name} and ${senders[1].name}`;
  return `${senders[0].name}, ${senders[1].name} and ${senders.length - 2} ${senders.length - 2 === 1 ? 'other' : 'others'}`;
};

const AvatarStack = ({ senders }) => {
  const displaySenders = senders.slice(0, 3);
  const remaining = senders.length - 3;
  const overlap = 24;
  const lastAvatarRightEdge = (displaySenders.length - 1) * overlap + 48;
  const stackWidth = remaining > 0 ? lastAvatarRightEdge + 36 : lastAvatarRightEdge;
  
  return (
    <div style={{ display: 'flex', alignItems: 'center', position: 'relative', width: `${stackWidth}px`, height: '48px', flexShrink: 0 }}>
      {displaySenders.map((sender, i) => (
        <img 
          key={sender.id || i}
          src={sender.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${sender.id}`}
          alt="avatar"
          style={{
             width: '48px',
             height: '48px',
             borderRadius: '50%',
             border: '2px solid #1a1a1a',
             backgroundColor: 'rgba(255,255,255,0.05)',
             objectFit: 'cover',
             position: i === 0 ? 'relative' : 'absolute',
             left: i > 0 ? `${i * overlap}px` : '0',
             zIndex: 3 - i
          }}
        />
      ))}
      {remaining > 0 && (
        <span style={{
           position: 'absolute',
           left: `${lastAvatarRightEdge + 8}px`,
           color: 'rgba(255,255,255,0.7)',
           fontSize: '0.85rem',
           fontWeight: '600',
           zIndex: 0,
           whiteSpace: 'nowrap'
        }}>
           +{remaining}
        </span>
      )}
    </div>
  );
};

const NotificationCard = ({ notification, index, onClick, onDelete }) => {
  const isRead = notification.isRead;
  const isGroup = notification.type === 'LIKE_GROUP';
  const senderName = isGroup ? generateGroupName(notification.uniqueSenders) : notification.senderName;
  const messageText = isGroup ? 'liked your post.' : notification.message;

  const isMessage = notification.type === NOTIFICATION_TYPES.MESSAGE;
  const isComment = notification.type === NOTIFICATION_TYPES.COMMENT;
  const isWave = notification.type === NOTIFICATION_TYPES.WAVE;

  const timestamp = notification.createdAt?.toDate ? notification.createdAt.toDate().getTime() : new Date(notification.createdAt).getTime();
  const isRecent = !isNaN(timestamp) && (Date.now() - timestamp < 300000);

  const getBackgroundColor = () => {
    if (!isRead) {
      if (isMessage) return 'rgba(59, 130, 246, 0.08)';
      return 'rgba(59, 130, 246, 0.05)';
    }
    if (isMessage) return 'rgba(255,255,255,0.03)';
    if (isWave) return 'rgba(255,255,255,0.005)';
    return 'rgba(255,255,255,0.015)';
  };

  const getBorderColor = () => {
    if (!isRead) {
      if (isMessage) return 'rgba(59, 130, 246, 0.25)';
      return 'rgba(59, 130, 246, 0.15)';
    }
    if (isMessage) return 'rgba(255,255,255,0.1)';
    if (isWave) return 'transparent';
    return 'rgba(255,255,255,0.05)';
  };

  const getBoxShadow = () => {
    if (isMessage) return '0 6px 16px rgba(0,0,0,0.1)';
    if (isWave) return 'none';
    return '0 4px 12px rgba(0,0,0,0.05)';
  };

  return (
    <motion.div 
      role="button"
      tabIndex={0}
      aria-label="Notification"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(notification);
        }
      }}
      initial={{ opacity: 0, y: -10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, height: 0, padding: 0, margin: 0, overflow: 'hidden' }}
      transition={{ delay: index * 0.03, duration: 0.25, ease: 'easeOut' }}
      whileHover={{ translateY: -2, backgroundColor: isRead ? 'rgba(255,255,255,0.04)' : 'rgba(59, 130, 246, 0.1)', boxShadow: '0 8px 16px rgba(0,0,0,0.15)' }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(notification)}
      style={{ 
        display: 'flex', 
        alignItems: 'flex-start', 
        padding: '16px 20px', 
        gap: '16px', 
        marginBottom: '10px',
        borderRadius: '16px',
        backgroundColor: getBackgroundColor(),
        border: '1px solid',
        borderColor: getBorderColor(),
        cursor: 'pointer',
        position: 'relative',
        boxShadow: getBoxShadow(),
        overflow: 'hidden',
        animation: isRecent ? 'pulseGlow 2s ease-out 1' : 'none'
      }}
    >
      {!isRead && (
        <div style={{ 
          position: 'absolute', 
          left: '0', 
          top: '0', 
          bottom: '0',
          width: '4px', 
          backgroundColor: 'var(--accent-blue)',
          boxShadow: '0 0 10px rgba(59, 130, 246, 0.5)'
        }} />
      )}
      
      <div style={{ position: 'relative' }}>
        {isGroup ? (
          <AvatarStack senders={notification.uniqueSenders} />
        ) : (
          <img 
            src={notification.senderAvatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${notification.senderId}`} 
            alt="avatar" 
            style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '50%', 
              backgroundColor: 'rgba(255,255,255,0.05)', 
              objectFit: 'cover',
              border: '2px solid rgba(255,255,255,0.1)'
            }} 
          />
        )}
        <div style={{
          position: 'absolute',
          bottom: '-4px',
          right: isGroup ? 'auto' : '-4px',
          left: isGroup ? '32px' : 'auto',
          backgroundColor: '#1a1a1a',
          borderRadius: '50%',
          width: '24px',
          height: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '12px',
          border: '2px solid #121212',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          zIndex: 4
        }}>
          {getTypeEmoji(notification.type)}
        </div>
      </div>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
          {!isRead && (
            <span style={{ 
              display: 'inline-block', 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: 'var(--accent-blue)', 
              marginRight: '8px',
              verticalAlign: 'middle',
              marginBottom: '2px'
            }} />
          )}
          <span style={{ fontWeight: '600' }}>{senderName}</span> {messageText}
        </p>
        
        {notification.type === NOTIFICATION_TYPES.COMMENT && (
          <MessagePreview text={notification.commentText} />
        )}

        {(notification.type === NOTIFICATION_TYPES.LIKE || notification.type === NOTIFICATION_TYPES.COMMENT || isGroup) && (
          <PostPreview postId={notification.postId} />
        )}
        
        {notification.type === NOTIFICATION_TYPES.MESSAGE && (
          <MessagePreview text={notification.text || notification.messageText} />
        )}

        {notification.type === NOTIFICATION_TYPES.WAVE && (
          <WavePreview />
        )}
        
        <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: '4px', fontWeight: '500' }}>
          {formatRelativeTime(notification.createdAt)}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete && onDelete(notification);
          }}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'rgba(255,255,255,0.3)',
            cursor: 'pointer',
            padding: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            transition: 'all 0.2s',
            marginTop: isRead ? '4px' : '0'
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.backgroundColor = 'transparent'; }}
          aria-label="Delete notification"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </motion.div>
  );
};

export default React.memo(NotificationCard);
