import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [username, setUsername] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (username.trim().length > 2) {
      try {
        await login(username.trim());
        navigate('/feed');
      } catch (error) {
        console.error("Login navigation failed:", error);
      }
    }
  };

  return (
    <div style={{ height: '100vh', padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        style={{ width: '100%', maxWidth: '320px', textAlign: 'center' }}
      >
        <h1 style={{ fontSize: '3rem', fontWeight: '700', marginBottom: '8px', background: 'linear-gradient(135deg, #FFFFFF, rgba(255,255,255,0.6))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.02em' }}>
          Connect
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '40px', fontSize: '1.05rem', letterSpacing: '0.01em' }}>
          The invisible social layer around you.
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <input
              type="text"
              placeholder="Enter a username..."
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                width: '100%',
                padding: '18px 24px',
                borderRadius: '16px',
                backgroundColor: 'rgba(0,0,0,0.25)',
                color: 'var(--text-primary)',
                fontSize: '1.05rem',
                border: '1px solid rgba(255,255,255,0.08)',
                transition: 'border-color 0.2s, box-shadow 0.2s',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.2)',
                outline: 'none'
              }}
              onFocus={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.3)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }}
              required
            />
          </div>
          
          <button 
            type="submit"
            style={{
              width: '100%',
              padding: '18px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-purple))',
              color: 'white',
              fontSize: '1.05rem',
              fontWeight: '600',
              cursor: 'pointer',
              border: 'none',
              boxShadow: '0 8px 24px rgba(59, 130, 246, 0.25)',
              transition: 'transform 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            onPointerDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
            onPointerUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            onPointerLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            Enter Connect
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
