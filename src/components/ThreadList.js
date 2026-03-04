import React from 'react';
import './ThreadList.css';

function ThreadList({ threads, activeThread, onSelectThread }) {
  return (
    <div className="thread-list">
      <div className="thread-list-header">
        <h3>Your Threads</h3>
        <button className="new-thread-btn">+</button>
      </div>
      
      <div className="thread-items">
        {threads.map(thread => (
          <div
            key={thread.id}
            className={`thread-item ${activeThread === thread.id ? 'active' : ''}`}
            onClick={() => onSelectThread(thread.id)}
          >
            <div className="thread-avatar" style={{ backgroundColor: thread.color }}>
              {thread.name[0]}
            </div>
            
            <div className="thread-info">
              <div className="thread-top">
                <span className="thread-name">{thread.name}</span>
                <span className="thread-time">{thread.timestamp}</span>
              </div>
              
              <div className="thread-bottom">
                <span className="thread-preview">{thread.lastMessage}</span>
                {thread.unread > 0 && (
                  <span className="thread-unread">{thread.unread}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ThreadList;