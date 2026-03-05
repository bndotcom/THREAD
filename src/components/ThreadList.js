import React from 'react';
import './ThreadList.css';

function ThreadList({ threads, activeThread, onSelectThread, onlineUsers, formatTime }) {
  return (
    <div className="thread-list">
      <div className="thread-list-header">
        <h3>Your Threads</h3>
        <button className="new-thread-btn" title="Create new thread">+</button>
      </div>
      
      <div className="thread-items">
        {threads.length > 0 ? (
          threads.map(thread => (
            <div
              key={thread.id}
              className={`thread-item ${activeThread === thread.id ? 'active' : ''}`}
              onClick={() => onSelectThread(thread.id)}
            >
              <div className="thread-avatar-container">
                <div className="thread-avatar" style={{ backgroundColor: thread.color }}>
                  {thread.name[0]}
                </div>
                {thread.participants.some(p => onlineUsers[p]) && (
                  <div className="online-indicator online"></div>
                )}
              </div>
              
              <div className="thread-info">
                <div className="thread-top">
                  <span className="thread-name">{thread.name}</span>
                  <span className="thread-time">{formatTime(thread.lastMessageTime)}</span>
                </div>
                
                <div className="thread-bottom">
                  <span className="thread-preview">{thread.lastMessage}</span>
                  {thread.unread > 0 && (
                    <span className="thread-unread">{thread.unread}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-threads">
            <p>No threads found</p>
            <button className="create-first-thread" onClick={() => onSelectThread('new')}>
              Create your first thread
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ThreadList;