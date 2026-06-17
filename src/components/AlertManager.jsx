import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AlertManager = ({ alerts, removeAlert }) => {
  const navigate = useNavigate();

  return (
    <div style={{
       position: 'fixed',
       top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
       left: '0',
       right: '0',
       display: 'flex',
       flexDirection: 'column',
       alignItems: 'center',
       pointerEvents: 'none',
       zIndex: 9999, // Ensure it floats above all app UX
       gap: '8px',
       padding: '0 16px'
    }}>
      <AnimatePresence>
        {alerts.map((alert) => (
           <AlertToast 
             key={alert.id} 
             alert={alert} 
             removeAlert={removeAlert} 
             navigate={navigate} 
           />
        ))}
      </AnimatePresence>
    </div>
  );
};

const AlertToast = ({ alert, removeAlert, navigate }) => {
  useEffect(() => {
    console.log("TOAST_RENDERED");
    const t = setTimeout(() => {
      removeAlert(alert.id);
      console.log("TOAST_DISMISSED");
    }, 4000); // Wait 4s before auto-dismissing
    return () => clearTimeout(t);
  }, [alert.id, removeAlert]);

  const handleTap = () => {
    if (alert.onClickRoute) {
       navigate(alert.onClickRoute);
       removeAlert(alert.id);
       console.log("TOAST_DISMISSED");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={handleTap}
      style={{
        backgroundColor: 'rgba(26, 30, 40, 0.95)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        borderRadius: '20px',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        pointerEvents: 'auto',
        maxWidth: '340px',
        width: '100%',
        cursor: alert.onClickRoute ? 'pointer' : 'default',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Optional leading icon */}
      {alert.icon && (
        <div style={{ 
          fontSize: '1.2rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          width: '36px',
          height: '36px',
          borderRadius: '50%'
        }}>
          {alert.icon}
        </div>
      )}
      
      {/* Title & Subtitle */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
         <span style={{ 
           color: '#FFF', 
           fontWeight: '600', 
           fontSize: '0.95rem',
           whiteSpace: 'nowrap',
           overflow: 'hidden',
           textOverflow: 'ellipsis'
         }}>
           {alert.title}
         </span>
         {alert.subtitle && (
           <span style={{ 
             color: 'rgba(255,255,255,0.6)', 
             fontSize: '0.85rem',
             whiteSpace: 'nowrap',
             overflow: 'hidden',
             textOverflow: 'ellipsis'
           }}>
             {alert.subtitle}
           </span>
         )}
      </div>
    </motion.div>
  );
}

export default AlertManager;
