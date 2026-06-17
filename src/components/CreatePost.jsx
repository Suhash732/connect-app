import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Image as ImageIcon, MapPin, EyeOff, Eye } from 'lucide-react';
import { usePosts } from '../context/PostContext';

const CreatePost = () => {
  const [content, setContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const { addPost } = usePosts();
  const navigate = useNavigate();
  const textareaRef = useRef(null);

  const handleSubmit = () => {
    if (content.trim()) {
      addPost(content, isAnonymous);
      // Simulate toast
      sessionStorage.setItem('connect_toast', 'Posted to people around you');
      navigate('/feed', { replace: true });
    }
  };

  const handleInput = (e) => {
    setContent(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 300)}px`;
    }
  };

  return (
    <div className="screen-wrapper" style={{ backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', zIndex: 1000, padding: 0, height: '100dvh', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, maxWidth: '480px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', backgroundColor: 'var(--bg-primary)' }}>
        <button onClick={() => navigate(-1)} style={{ color: 'var(--text-primary)', opacity: 0.8, cursor: 'pointer', outline: 'none', background: 'transparent', border: 'none' }}>
          <X size={26} strokeWidth={2} />
        </button>
        <span style={{ fontWeight: '600', fontSize: '1.15rem', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>Create</span>
        <button 
          onClick={handleSubmit}
          disabled={!content.trim()}
          style={{ 
            color: content.trim() ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
            fontWeight: '600',
            fontSize: '0.95rem',
            transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
            padding: '8px 20px',
            borderRadius: '24px',
            backgroundColor: content.trim() ? 'var(--accent-blue)' : 'rgba(255,255,255,0.04)',
            border: 'none',
            cursor: content.trim() ? 'pointer' : 'default',
            boxShadow: content.trim() ? '0 4px 16px rgba(59, 130, 246, 0.25)' : 'none'
          }}
        >
          Post
        </button>
      </div>

      {/* Text Area */}
      <div style={{ flex: 1, padding: '16px 24px 24px', display: 'flex', flexDirection: 'column' }}>
        <textarea
          ref={textareaRef}
          autoFocus
          placeholder="What's happening around you?"
          value={content}
          onChange={handleInput}
          rows={1}
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            color: 'var(--text-primary)',
            fontSize: '1.4rem',
            fontWeight: '400',
            resize: 'none',
            border: 'none',
            outline: 'none',
            fontFamily: 'inherit',
            lineHeight: '1.4',
            minHeight: '120px',
            letterSpacing: '-0.01em'
          }}
        />
        
        {/* Bottom Attachment Area */}
        <div style={{ 
          marginTop: 'auto', 
          backgroundColor: 'rgba(255,255,255,0.015)', 
          borderRadius: '24px', 
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          border: '1px solid rgba(255,255,255,0.03)',
          boxShadow: '0 -20px 40px rgba(0,0,0,0.1), inset 0 1px 1px rgba(255,255,255,0.02)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
            <MapPin size={16} color="var(--accent-blue)" />
            <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>Location attached • Expires in 1h</span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '20px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', backgroundColor: 'rgba(255,255,255,0.04)', padding: '10px 16px', borderRadius: '20px', transition: 'background 0.2s', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer' }}>
              <ImageIcon size={18} />
              <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Media</span>
              <input type="file" accept="image/*" multiple hidden />
            </label>
            
            <button 
              onClick={() => setIsAnonymous(!isAnonymous)}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                color: isAnonymous ? '#FFFFFF' : 'var(--text-primary)',
                backgroundColor: isAnonymous ? 'rgba(124, 58, 237, 0.15)' : 'rgba(255,255,255,0.04)',
                padding: '10px 16px', 
                borderRadius: '20px',
                transition: 'all 0.2s',
                border: isAnonymous ? '1px solid rgba(124, 58, 237, 0.4)' : '1px solid rgba(255,255,255,0.05)',
                cursor: 'pointer'
              }}
            >
              {isAnonymous ? <EyeOff size={18} color="#A78BFA" /> : <Eye size={18} />}
              <span style={{ fontSize: '0.9rem', fontWeight: isAnonymous ? '600' : '500', color: isAnonymous ? '#A78BFA' : 'inherit' }}>
                {isAnonymous ? 'Anonymous' : 'Public'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
