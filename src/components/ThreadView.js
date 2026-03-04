import React, { useState, useRef, useEffect } from 'react';
import './ThreadView.css';

function ThreadView({ thread, onSendMessage, lifelineMode }) {
  const [message, setMessage] = useState('');
  const [showMediaWarning, setShowMediaWarning] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [thread?.messages]);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(thread.id, message);
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMediaAttempt = () => {
    if (lifelineMode) {
      setShowMediaWarning(true);
      setTimeout(() => setShowMediaWarning(false), 3000);
    }
  };

  if (!thread) return null;

  return (
    <div className="thread-view">
      <div className="thread-view-header">
        <div className="thread-view-info">
          <div className="thread-view-avatar" style={{ backgroundColor: thread.color }}>
            {thread.name[0]}
          </div>
          <div>
            <h2>{thread.name}</h2>
            <span className="thread-participants">
              {thread.participants.join(' • ')}
            </span>
          </div>
        </div>
        
        {lifelineMode && (
          <div className="thread-lifeline-badge">
            🔸 Text Only
          </div>
        )}
      </div>
      
      <div className="messages-container">
        {thread.messages.map(msg => (
          <div 
            key={msg.id} 
            className={`message ${msg.sender === 'Alex' ? 'own-message' : ''}`}
          >
            {msg.sender !== 'Alex' && (
              <span className="message-sender">{msg.sender}</span>
            )}
            <div className="message-bubble">
              {msg.text}
            </div>
            <span className="message-time">{msg.time}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="message-input-container">
        {showMediaWarning && (
          <div className="media-warning">
            ⚠️ Media disabled in Lifeline Mode (30 min remaining)
          </div>
        )}
        
        <div className="message-input-wrapper">
          <button 
            className="attach-btn"
            onClick={handleMediaAttempt}
            title={lifelineMode ? 'Disabled in Lifeline Mode' : 'Attach file'}
          >
            📎
          </button>
          
          <textarea
            className="message-input"
            placeholder={lifelineMode ? "Type a message (text only)..." : "Type a message..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            rows="1"
          />
          
          <button 
            className="send-btn"
            onClick={handleSend}
            disabled={!message.trim()}
          >
            Send
          </button>
        </div>
        
        {lifelineMode && (
          <div className="lifeline-note">
            🔸 You have 30 minutes of text-only messaging
          </div>
        )}
      </div>
    </div>
  );
}

export default ThreadView;