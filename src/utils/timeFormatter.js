export const formatRelativeTime = (timestamp) => {
  if (!timestamp) return 'Just now';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  
  if (isNaN(date.getTime())) return 'Just now';
  
  const diffMinutes = Math.floor((Date.now() - date.getTime()) / 60000);
  
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes} min ago`;
  
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 4) return `${diffWeeks} week${diffWeeks > 1 ? 's' : ''} ago`;
  
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths === 0) return '4 weeks ago';
  return `${diffMonths} month${diffMonths > 1 ? 's' : ''} ago`;
};

export const getNotificationSection = (timestamp) => {
  if (!timestamp) return 'TODAY';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  
  if (isNaN(date.getTime())) return 'TODAY';
  
  const now = new Date();
  
  // Normalize both dates to midnight for strict day comparison
  const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  const diffTime = today.getTime() - targetDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'TODAY';
  if (diffDays === 1) return 'YESTERDAY';
  return 'EARLIER';
};
