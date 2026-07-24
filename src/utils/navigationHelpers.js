import { NOTIFICATION_TYPES } from '../constants/notificationTypes';

export const navigateFromNotification = (notification, navigate) => {
  if (!notification) return;

  const targetType = notification.type === 'LIKE_GROUP' ? NOTIFICATION_TYPES.LIKE : notification.type;

  switch (targetType) {
    case NOTIFICATION_TYPES.LIKE:
    case NOTIFICATION_TYPES.COMMENT:
      if (notification.postId) {
        navigate(`/feed?post=${notification.postId}`);
      } else {
        navigate('/feed');
      }
      break;
    case NOTIFICATION_TYPES.MESSAGE:
      if (notification.chatId) {
        navigate(`/chat/${notification.chatId}`);
      } else {
        navigate('/chats');
      }
      break;
    case NOTIFICATION_TYPES.WAVE:
      navigate('/connect');
      break;
    default:
      navigate('/notifications');
      break;
  }
};
