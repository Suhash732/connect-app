import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CheckCheck, Bell, BellRing, Trash2 } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { NOTIFICATION_TYPES } from '../constants/notificationTypes';
import { navigateFromNotification } from '../utils/navigationHelpers';
import NotificationCard from './NotificationCard';
import { groupNotifications } from '../utils/groupNotifications';
import ConfirmDialog from './common/ConfirmDialog';
import { getNotificationSection } from '../utils/timeFormatter';
import NotificationSummary from './NotificationSummary';
import NotificationFilterBar from './NotificationFilterBar';

const shimmerAnimation = {
  initial: { backgroundPosition: '-200% 0' },
  animate: { backgroundPosition: '200% 0' },
  transition: { repeat: Infinity, duration: 1.5, ease: 'linear' }
};

const shimmerStyle = {
  background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)',
  backgroundSize: '200% 100%'
};

const NotificationSkeleton = () => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'flex-start', 
    padding: '16px 20px', 
    gap: '16px', 
    marginBottom: '10px',
    borderRadius: '16px',
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    border: '1px solid rgba(255,255,255,0.02)'
  }}>
    <motion.div {...shimmerAnimation} style={{ ...shimmerStyle, width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0 }} />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
      <motion.div {...shimmerAnimation} style={{ ...shimmerStyle, height: '14px', width: '70%', borderRadius: '4px' }} />
      <motion.div {...shimmerAnimation} style={{ ...shimmerStyle, height: '12px', width: '40%', borderRadius: '4px' }} />
      <motion.div {...shimmerAnimation} style={{ ...shimmerStyle, height: '60px', width: '100%', borderRadius: '8px', marginTop: '4px' }} />
    </div>
  </div>
);

const Notifications = () => {
  const { 
    notifications, loading, markAsRead, markAllAsRead, unreadCount, 
    deleteNotification, deleteNotificationGroup, clearAllNotifications,
    hasMore, isLoadingMore, paginationError, loadMoreNotifications
  } = useNotifications();
  const navigate = useNavigate();
  const markedOnEntry = React.useRef(false);
  const [dialogConfig, setDialogConfig] = React.useState({ isOpen: false, type: null, target: null, isProcessing: false });
  const observerTarget = React.useRef(null);
  const [filter, setFilter] = React.useState('ALL');

  const groupedNotifications = React.useMemo(() => {
    return groupNotifications(notifications);
  }, [notifications]);

  const filteredNotifications = React.useMemo(() => {
    if (filter === 'ALL') return groupedNotifications;
    return groupedNotifications.filter(n => {
      if (filter === 'LIKES') return n.type === NOTIFICATION_TYPES.LIKE || n.type === 'LIKE_GROUP';
      if (filter === 'COMMENTS') return n.type === NOTIFICATION_TYPES.COMMENT;
      if (filter === 'MESSAGES') return n.type === NOTIFICATION_TYPES.MESSAGE;
      if (filter === 'WAVES') return n.type === NOTIFICATION_TYPES.WAVE;
      return true;
    });
  }, [groupedNotifications, filter]);

  React.useEffect(() => {
    const savedPosition = sessionStorage.getItem('notifications-scroll-position');
    if (savedPosition) {
      window.scrollTo(0, parseInt(savedPosition, 10));
    }

    let timeoutId = null;
    const handleScroll = () => {
      if (timeoutId) return;
      timeoutId = setTimeout(() => {
        sessionStorage.setItem('notifications-scroll-position', window.scrollY.toString());
        timeoutId = null;
      }, 150);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMoreNotifications();
        }
      },
      { threshold: 0.1, rootMargin: '400px' }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadMoreNotifications]);

  React.useEffect(() => {
    if (!loading && unreadCount > 0 && !markedOnEntry.current) {
      markAllAsRead();
      markedOnEntry.current = true;
    }
  }, [loading, unreadCount, markAllAsRead]);

  const handleNotificationClick = React.useCallback((notification) => {
    if (!notification.isRead) {
      if (notification.type === 'LIKE_GROUP') {
        notification.notifications.forEach(n => {
          if (!n.isRead) markAsRead(n.id);
        });
      } else {
        markAsRead(notification.id);
      }
    }

    navigateFromNotification(notification, navigate);
  }, [markAsRead, navigate]);

  const handleDeleteClick = React.useCallback((notification) => {
    if (notification.type === 'LIKE_GROUP') {
      setDialogConfig({ isOpen: true, type: 'GROUP', target: notification, isProcessing: false });
    } else {
      setDialogConfig({ isOpen: true, type: 'SINGLE', target: notification, isProcessing: false });
    }
  }, []);

  const handleClearAllClick = React.useCallback(() => {
    setDialogConfig({ isOpen: true, type: 'ALL', target: null, isProcessing: false });
  }, []);

  const handleConfirmDialog = async () => {
    setDialogConfig(prev => ({ ...prev, isProcessing: true }));
    try {
      if (dialogConfig.type === 'SINGLE') {
        await deleteNotification(dialogConfig.target.id);
      } else if (dialogConfig.type === 'GROUP') {
        await deleteNotificationGroup(dialogConfig.target.notifications.map(n => n.id));
      } else if (dialogConfig.type === 'ALL') {
        await clearAllNotifications();
      }
      setDialogConfig({ isOpen: false, type: null, target: null, isProcessing: false });
    } catch (error) {
      alert('Unable to delete notification. Please try again.');
      setDialogConfig(prev => ({ ...prev, isProcessing: false }));
    }
  };

  return (
    <div className="premium-panel" style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ 
        padding: '20px 24px', 
        borderBottom: '1px solid rgba(255,255,255,0.05)', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        backgroundColor: 'rgba(10, 10, 10, 0.8)',
        backdropFilter: 'blur(12px)',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Bell size={24} style={{ color: 'var(--text-primary)' }} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', letterSpacing: '-0.01em', margin: 0 }}>Notifications</h2>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {notifications.length > 0 && (
            <button 
              onClick={handleClearAllClick}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                padding: '6px 12px', 
                backgroundColor: 'rgba(239, 68, 68, 0.05)', 
                borderRadius: '20px',
                color: '#ef4444',
                fontSize: '0.85rem',
                fontWeight: '500',
                transition: 'background-color 0.2s',
                border: '1px solid rgba(239, 68, 68, 0.1)'
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.15)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)'}
            >
              <Trash2 size={16} />
              <span className="hidden sm:inline">Clear All</span>
            </button>
          )}
          {unreadCount > 0 && (
            <button 
              onClick={markAllAsRead}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                padding: '6px 12px', 
                backgroundColor: 'rgba(255,255,255,0.05)', 
                borderRadius: '20px',
                color: 'var(--text-primary)',
                fontSize: '0.85rem',
                fontWeight: '500',
                transition: 'background-color 0.2s',
                border: '1px solid rgba(255,255,255,0.05)'
              }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
            >
              <CheckCheck size={16} />
              <span>Mark all read</span>
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, padding: '16px' }}>
        <style>{`
          @keyframes pulseGlow {
            0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.3); }
            70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
            100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
          }
        `}</style>
        <NotificationFilterBar activeFilter={filter} onFilterChange={setFilter} />
        {filter === 'ALL' && <NotificationSummary notifications={filteredNotifications} />}

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
              <NotificationSkeleton />
            </motion.div>
          ) : filteredNotifications.length === 0 ? (
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                justifyContent: 'center', 
                flex: 1, 
                padding: '60px 20px', 
                color: 'rgba(255,255,255,0.4)',
                textAlign: 'center'
              }}
            >
              <div style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '24px',
                boxShadow: 'inset 0 2px 10px rgba(255,255,255,0.02)'
              }}>
                <BellRing size={40} style={{ color: 'rgba(255,255,255,0.2)' }} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--text-primary)', margin: '0 0 8px 0', letterSpacing: '-0.01em' }}>
                You're all caught up!
              </h3>
              <p style={{ fontSize: '0.95rem', margin: 0, maxWidth: '280px', lineHeight: '1.5' }}>
                {filter === 'ALL' && "New likes, comments, waves and messages will appear here."}
                {filter === 'LIKES' && "No like notifications yet."}
                {filter === 'COMMENTS' && "No comment notifications yet."}
                {filter === 'MESSAGES' && "No message notifications yet."}
                {filter === 'WAVES' && "No wave notifications yet."}
              </p>
            </motion.div>
          ) : (
            <motion.div 
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-live="polite"
            >
              {filteredNotifications.map((notification, index) => {
                const section = getNotificationSection(notification.createdAt);
                const prevSection = index > 0 ? getNotificationSection(filteredNotifications[index - 1].createdAt) : null;
                const showHeader = section !== prevSection;
                
                return (
                  <React.Fragment key={notification.id}>
                    {showHeader && (
                      <h4 style={{ margin: '16px 0 12px 4px', fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        {section === 'TODAY' ? 'Today' : section === 'YESTERDAY' ? 'Yesterday' : 'Earlier'}
                      </h4>
                    )}
                    <NotificationCard 
                      notification={notification} 
                      index={index} 
                      onClick={handleNotificationClick}
                      onDelete={handleDeleteClick}
                    />
                  </React.Fragment>
                );
              })}

              <div ref={observerTarget} style={{ height: '20px', width: '100%' }} />
              
              {isLoadingMore && (
                <div style={{ marginTop: '10px' }}>
                  <NotificationSkeleton />
                  <NotificationSkeleton />
                </div>
              )}
              
              {paginationError && (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', marginBottom: '8px' }}>Failed to load older notifications</p>
                  <button 
                    onClick={loadMoreNotifications}
                    style={{
                      padding: '6px 16px',
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: '20px',
                      color: 'white',
                      cursor: 'pointer'
                    }}
                  >
                    Retry
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ConfirmDialog
        isOpen={dialogConfig.isOpen}
        title={
          dialogConfig.type === 'ALL' ? 'Delete ALL notifications?' :
          dialogConfig.type === 'GROUP' ? 'Delete all grouped notifications?' :
          'Delete notification?'
        }
        message="This action cannot be undone."
        confirmText={
          dialogConfig.type === 'ALL' ? 'Delete All' :
          dialogConfig.type === 'GROUP' ? 'Delete Group' :
          'Delete'
        }
        isProcessing={dialogConfig.isProcessing}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogConfig({ isOpen: false, type: null, target: null, isProcessing: false })}
      />
    </div>
  );
};

export default Notifications;
