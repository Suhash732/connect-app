import React from 'react';

const WavePreview = () => {
  return (
    <div style={{
      marginTop: '12px',
      padding: '12px 16px',
      borderRadius: '8px',
      backgroundColor: 'rgba(59, 130, 246, 0.08)',
      border: '1px solid rgba(59, 130, 246, 0.2)',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      color: 'var(--accent-blue)',
      fontSize: '0.9rem',
      fontWeight: '500'
    }}>
      <span style={{ fontSize: '1.2rem' }}>👋</span>
      Wave received
    </div>
  );
};

export default React.memo(WavePreview);
