import React, { useState } from 'react';
import './BottomNav.css';

function BottomNav({ onAddThread, activeTab, onTabChange }) {
  const [showAddMenu, setShowAddMenu] = useState(false);

  const handleAddClick = () => {
    setShowAddMenu(!showAddMenu);
  };

  const handleSelectContact = () => {
    alert('Select contact feature - opens contacts list');
    setShowAddMenu(false);
  };

  const handleNewContact = () => {
    alert('New contact feature - opens form to add new contact');
    setShowAddMenu(false);
  };

  const handleNewThread = () => {
    onAddThread();
    setShowAddMenu(false);
  };

  return (
    <div className="bottom-nav">
      <button 
        className={`nav-item status-button ${activeTab === 'status' ? 'active' : ''}`}
        onClick={() => onTabChange('status')}
      >
        <span className="nav-icon">📊</span>
        <span className="nav-label">Status</span>
      </button>
      
      <button 
        className={`nav-item chats-button ${activeTab === 'chats' ? 'active' : ''}`}
        onClick={() => onTabChange('chats')}
      >
        <span className="nav-icon">💬</span>
        <span className="nav-label">Chats</span>
      </button>
      
      <div className="nav-item add-container">
        <button className="add-button" onClick={handleAddClick}>
          +
        </button>
        
        {showAddMenu && (
          <div className="add-menu">
            <button className="add-menu-item" onClick={handleSelectContact}>
              <span className="add-icon">👤</span>
              <span>Select Contact</span>
            </button>
            <button className="add-menu-item" onClick={handleNewContact}>
              <span className="add-icon">➕</span>
              <span>New Contact</span>
            </button>
            <button className="add-menu-item" onClick={handleNewThread}>
              <span className="add-icon">📝</span>
              <span>New Thread</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default BottomNav;