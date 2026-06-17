import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera } from 'lucide-react';
import TopBar from './TopBar';
import { useAuth } from '../context/AuthContext';

const avatars = [
  'Felix', 'Aneka', 'Peanut', 'Cuddles', 'Max', 'Molly', 'Simba', 'Loki', 'Garfield', 'Jasper', 'Oliver', 'Cleo'
].map(seed => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`);

const EditProfile = () => {
  const navigate = useNavigate();
  const { currentUser, updateProfile } = useAuth();
  
  const [username, setUsername] = useState(currentUser?.username || '');
  const [selectedAvatar, setSelectedAvatar] = useState(currentUser?.avatar || avatars[0]);
  const [customAvatar, setCustomAvatar] = useState(null);

  const handleSave = () => {
    if (username.trim()) {
      updateProfile({ username, avatar: customAvatar || selectedAvatar });
      sessionStorage.setItem('connect_toast', 'Profile updated successfully');
      navigate('/profile');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomAvatar(reader.result);
        setSelectedAvatar('');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="animate-fade-in screen-wrapper" style={{ backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', padding: 0 }}>
      <TopBar 
        title="Edit Profile"
        leftElement={
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate('/profile')} style={{ color: 'var(--text-primary)', marginRight: '8px' }}>
            <ArrowLeft size={24} />
          </motion.button>
        }
        rightElement={
          <button onClick={handleSave} disabled={!username.trim()} style={{ color: username.trim() ? 'var(--accent-blue)' : 'var(--text-secondary)', fontWeight: '600', fontSize: '1.05rem', transition: 'color 0.2s' }}>
            Save
          </button>
        }
      />

      <div style={{ flex: 1, padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: '32px', overflowY: 'auto' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '16px' }}>
          <div style={{ position: 'relative', marginBottom: '24px' }}>
            <img 
              src={customAvatar || selectedAvatar} 
              alt="Avatar" 
              style={{ width: '132px', height: '132px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.03)', border: '2px solid rgba(255,255,255,0.08)', padding: '4px', objectFit: 'cover' }} 
            />
            <label style={{ position: 'absolute', bottom: 0, right: 0, backgroundColor: 'var(--bg-secondary)', padding: '10px', borderRadius: '50%', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-primary)', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', transition: 'transform 0.2s' }} onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'} onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
              <Camera size={20} />
              <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
            </label>
          </div>
        </div>

        <div>
          <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px', display: 'block', paddingLeft: '12px', fontWeight: '600' }}>Display Name</label>
          <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: '24px', padding: '2px', border: '1px solid rgba(255,255,255,0.04)', transition: 'border 0.2s', display: 'flex', boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)' }}>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%', backgroundColor: 'transparent', color: 'var(--text-primary)', padding: '16px 20px', borderRadius: '22px', fontSize: '1.2rem', outline: 'none', letterSpacing: '-0.01em', fontWeight: '500' }}
              onFocus={e => e.currentTarget.parentElement.style.borderColor = 'rgba(255,255,255,0.1)'}
              onBlur={e => e.currentTarget.parentElement.style.borderColor = 'rgba(255,255,255,0.03)'}
            />
          </div>
        </div>

        <div>
           <label style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px', display: 'block', paddingLeft: '12px', fontWeight: '600', marginTop: '8px' }}>Choose an Avatar</label>
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
             {avatars.map((avatar, idx) => (
               <motion.div 
                 key={idx}
                 whileTap={{ scale: 0.9 }}
                 onClick={() => { setSelectedAvatar(avatar); setCustomAvatar(null); }}
                 style={{ 
                   aspectRatio: '1', 
                   borderRadius: '50%', 
                   backgroundColor: 'var(--bg-tertiary)', 
                   cursor: 'pointer',
                   border: selectedAvatar === avatar && !customAvatar ? '3px solid var(--accent-blue)' : '3px solid transparent',
                   transition: 'border 0.2s',
                   overflow: 'hidden',
                   display: 'flex', alignItems: 'center', justifyContent: 'center',
                   opacity: selectedAvatar === avatar || !customAvatar ? 1 : 0.5
                 }}
               >
                 <img src={avatar} alt={`Avatar ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
               </motion.div>
             ))}
           </div>
        </div>

      </div>
    </div>
  );
};

export default EditProfile;
