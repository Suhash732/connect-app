import React from 'react';
import { motion } from 'framer-motion';

const TopBar = ({ title, subtitle, leftElement, rightElement, brand }) => {
  return (
    <div className="topbar-container" style={{ paddingTop: '12px', paddingBottom: '12px', height: 'auto', borderBottom: '1px solid rgba(255, 255, 255, 0.02)', position: 'relative', zIndex: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, height: '48px' }}>
        {leftElement}
        
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {brand ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <motion.span 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ 
                  fontWeight: '700', 
                  fontSize: '1.35rem', 
                  letterSpacing: '-0.03em',
                  color: '#FFFFFF'
                }}
              >
                Connect
              </motion.span>
              <span style={{ 
                width: '6px', 
                height: '6px', 
                backgroundColor: '#EAEAEA', 
                borderRadius: '50%',
                boxShadow: '0 0 12px rgba(255,255,255,0.5)',
                marginTop: '4px'
              }} />
            </div>
          ) : (
            <>
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ 
                  fontWeight: '600', 
                  fontSize: '1.15rem', 
                  letterSpacing: '-0.01em',
                  color: '#FFFFFF'
                }}
              >
                {title}
              </motion.span>
              {subtitle && (
                <motion.span 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ 
                    fontSize: '0.8rem', 
                    color: 'rgba(255,255,255,0.35)',
                    marginTop: '2px',
                    fontWeight: '400'
                  }}
                >
                  {subtitle}
                </motion.span>
              )}
            </>
          )}
        </div>
      </div>
      
      <div>
        {rightElement}
      </div>
    </div>
  );
};

export default TopBar;
