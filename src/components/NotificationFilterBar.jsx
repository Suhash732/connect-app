import React from 'react';
import { motion } from 'framer-motion';

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'LIKES', label: 'Likes' },
  { id: 'COMMENTS', label: 'Comments' },
  { id: 'MESSAGES', label: 'Messages' },
  { id: 'WAVES', label: 'Waves' }
];

const NotificationFilterBar = ({ activeFilter, onFilterChange }) => {
  return (
    <div 
      style={{ 
        display: 'flex', 
        gap: '8px', 
        padding: '0 16px 12px', 
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none'
      }}
    >
      <style>
        {`
          div::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>
      {FILTERS.map(filter => {
        const isActive = activeFilter === filter.id;
        return (
          <button
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            aria-selected={isActive}
            style={{
              position: 'relative',
              padding: '6px 16px',
              borderRadius: '20px',
              border: 'none',
              backgroundColor: 'transparent',
              color: isActive ? '#fff' : 'rgba(255,255,255,0.6)',
              fontSize: '0.9rem',
              fontWeight: '500',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              outline: 'none',
              transition: 'color 0.2s ease'
            }}
          >
            {isActive && (
              <motion.div
                layoutId="filter-pill"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '20px',
                  zIndex: -1
                }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              />
            )}
            {filter.label}
          </button>
        );
      })}
    </div>
  );
};

export default React.memo(NotificationFilterBar);
