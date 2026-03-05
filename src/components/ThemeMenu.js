import React, { useState, useRef, useEffect } from 'react';
import './ThemeMenu.css';

function ThemeMenu({ onThemeChange, currentTheme }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  const themes = [
    { id: 'light', name: 'Light', icon: '☀️', color: '#f5f0e8', bgColor: '#f5f0e8' },
    { id: 'dark', name: 'Dark', icon: '🌙', color: '#1a1a1a', bgColor: '#1a1a1a' },
    { id: 'warm', name: 'Warm', icon: '🟠', color: '#fef7e9', bgColor: '#fef7e9' },
    { id: 'cool', name: 'Cool', icon: '💙', color: '#e8f0fe', bgColor: '#e8f0fe' }
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleThemeSelect = (themeId) => {
    onThemeChange(themeId);
    setIsOpen(false);
  };

  return (
    <div className="theme-menu-container" ref={menuRef}>
      <button 
        className="theme-menu-trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="theme-dots">
          <span className="dot dot-1"></span>
          <span className="dot dot-2"></span>
          <span className="dot dot-3"></span>
        </span>
      </button>

      {isOpen && (
        <div className="theme-menu-dropdown">
          <div className="theme-menu-header">
            <h4>Theme</h4>
            <button className="theme-menu-close" onClick={() => setIsOpen(false)}>✕</button>
          </div>
          
          <div className="theme-options">
            {themes.map(theme => (
              <button
                key={theme.id}
                className={`theme-option ${currentTheme === theme.id ? 'active' : ''}`}
                onClick={() => handleThemeSelect(theme.id)}
                style={{ '--theme-color': theme.color }}
              >
                <span className="theme-icon">{theme.icon}</span>
                <span className="theme-name">{theme.name}</span>
                {currentTheme === theme.id && <span className="theme-check">✓</span>}
              </button>
            ))}
          </div>

          <div className="theme-menu-divider"></div>
            <div className="theme-menu-items">
  <button 
    className="theme-menu-item"
    onClick={() => {
      // This will be connected to Link Devices modal
      document.dispatchEvent(new CustomEvent('openModal', { detail: 'linkDevices' }));
      setIsOpen(false);
    }}
  >
    <span className="item-icon">📱</span>
    <span className="item-text">Link Devices</span>
  </button>
  
  <button 
    className="theme-menu-item"
    onClick={() => {
      document.dispatchEvent(new CustomEvent('openModal', { detail: 'settings' }));
      setIsOpen(false);
    }}
  >
    <span className="item-icon">⚙️</span>
    <span className="item-text">Settings</span>
  </button>
  
  <button 
    className="theme-menu-item"
    onClick={() => {
      document.dispatchEvent(new CustomEvent('openModal', { detail: 'privacy' }));
      setIsOpen(false);
    }}
  >
    <span className="item-icon">🔒</span>
    <span className="item-text">Privacy</span>
  </button>
  
  <button 
    className="theme-menu-item"
    onClick={() => {
      document.dispatchEvent(new CustomEvent('openModal', { detail: 'backup' }));
      setIsOpen(false);
    }}
  >
    <span className="item-icon">💾</span>
    <span className="item-text">Backup</span>
  </button>
  
  <div className="theme-menu-divider"></div>
  
  <div className="theme-menu-item toggle-item">
    <span className="item-icon">🌙</span>
    <span className="item-text">Dark Mode</span>
    <label className="toggle-switch">
      <input 
        type="checkbox" 
        checked={currentTheme === 'dark'}
        onChange={() => onThemeChange(currentTheme === 'dark' ? 'light' : 'dark')}
      />
      <span className="toggle-slider"></span>
    </label>
  </div>
</div>
     
        </div>
      )}
    </div>
  );
}

export default ThemeMenu;