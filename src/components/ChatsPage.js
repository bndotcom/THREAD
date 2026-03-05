import React from 'react';
import DigestBanner from './DigestBanner';
import ThreadList from './ThreadList';
import './ChatsPage.css';

function ChatsPage({ 
  threads, 
  activeThread, 
  onSelectThread, 
  onlineUsers, 
  formatTime,
  lifelineMode 
}) {
  return (
    <div className="chats-page">
      <div className="chats-page-header">
        <h2>Chats</h2>
      </div>
      
      {/* Digest Banner inside Chats */}
      <DigestBanner 
        threads={threads}
        lifelineMode={lifelineMode}
        formatTime={formatTime}
      />
      
      <ThreadList 
        threads={threads}
        activeThread={activeThread}
        onSelectThread={onSelectThread}
        onlineUsers={onlineUsers}
        formatTime={formatTime}
      />
    </div>
  );
}

export default ChatsPage;