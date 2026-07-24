import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes';
import { getNotificationSection } from '../utils/timeFormatter';

const NotificationSummary = ({ notifications }) => {
  const summary = useMemo(() => {
    const todayNotifications = notifications.filter(
      (n) => getNotificationSection(n.createdAt) === 'TODAY'
    );

    let likes = 0;
    let comments = 0;
    let messages = 0;
    let waves = 0;

    todayNotifications.forEach((n) => {
      if (n.type === NOTIFICATION_TYPES.LIKE || n.type === 'LIKE_GROUP') likes++;
      else if (n.type === NOTIFICATION_TYPES.COMMENT) comments++;
      else if (n.type === NOTIFICATION_TYPES.MESSAGE) messages++;
      else if (n.type === NOTIFICATION_TYPES.WAVE) waves++;
    });

    return { likes, comments, messages, waves, total: likes + comments + messages + waves };
  }, [notifications]);

  if (summary.total === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      aria-label="Today's Activity Summary"
      style={{
        margin: '16px 16px 24px',
        padding: '16px 20px',
        borderRadius: '16px',
        background: 'linear-gradient(145deg, rgba(59, 130, 246, 0.08) 0%, rgba(147, 51, 234, 0.08) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}
    >
      <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
        Today
      </h3>
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {summary.likes > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
            <span>❤️</span> <span style={{ fontWeight: '500' }}>{summary.likes} Likes</span>
          </div>
        )}
        {summary.comments > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
            <span>💬</span> <span style={{ fontWeight: '500' }}>{summary.comments} Comments</span>
          </div>
        )}
        {summary.messages > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
            <span>✉️</span> <span style={{ fontWeight: '500' }}>{summary.messages} Messages</span>
          </div>
        )}
        {summary.waves > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
            <span>👋</span> <span style={{ fontWeight: '500' }}>{summary.waves} Waves</span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default React.memo(NotificationSummary);
