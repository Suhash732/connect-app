import React from 'react';

const MessagePreview = ({ text }) => {
  if (!text) {
    return (
      <div style={{
        marginTop: '12px',
        padding: '12px 16px',
        borderRadius: '8px',
        backgroundColor: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        fontStyle: 'italic',
        color: 'rgba(255,255,255,0.4)',
        fontSize: '0.85rem'
      }}>
        Message unavailable
      </div>
    );
  }

  const truncated = text.length > 80 ? text.substring(0, 80) + '...' : text;

  return (
    <div style={{
      marginTop: '12px',
      padding: '12px 16px',
      borderRadius: '8px',
      backgroundColor: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.05)',
      fontStyle: 'italic',
      color: 'rgba(255,255,255,0.6)',
      fontSize: '0.9rem',
      lineHeight: '1.4',
      position: 'relative'
    }}>
      "{truncated}"
    </div>
  );
};

export default React.memo(MessagePreview);
