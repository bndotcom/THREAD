import React, { useState, useEffect, useRef } from 'react';
import './StatusView.css';

function StatusView({ status, onClose, formatTime, onReplySend }) {
  const [replyText, setReplyText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef(null);

  // Auto focus input when opened
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Auto close after 10 seconds only if not typing
  useEffect(() => {
    if (isTyping) return; // Don't auto close while typing
    
    const timer = setTimeout(() => {
      onClose();
    }, 10000); // 10 seconds

    return () => clearTimeout(timer);
  }, [isTyping, onClose]);

  if (!status) return null;

  // Ensure status has all required properties
  const safeStatus = {
    id: status.id || 'unknown',
    user: status.user || 'Unknown',
    avatar: status.avatar || '?',
    color: status.color || '#e67e22',
    status: status.status || 'No status',
    time: status.time || 'Recently',
    viewed: status.viewed || false,
    online: status.online || false
  };

  const handleSendReply = () => {
    if (replyText.trim()) {
      onReplySend(replyText);
      setReplyText('');
      // Don't close immediately - let user see message sent
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendReply();
    }
  };

  return (
    <div className="status-view-overlay" onClick={onClose}>
      <div className="status-view-container" onClick={(e) => e.stopPropagation()}>
        <div className="status-view-header">
          <div className="status-view-user">
            <div className="status-avatar-large" style={{ backgroundColor: safeStatus.color }}>
              {safeStatus.avatar}
            </div>
            <div>
              <h3>{safeStatus.user}</h3>
              <span className="status-view-time">
                {formatTime ? formatTime(safeStatus.time) : safeStatus.time}
              </span>
            </div>
          </div>
          <button className="status-view-close" onClick={onClose}>✕</button>
        </div>
        
        <div className="status-view-content">
          <p className="status-text">{safeStatus.status}</p>
        </div>
        
        <div className="status-view-footer">
          <div className="status-reply">
            <input 
              ref={inputRef}
              type="text" 
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                setIsTyping(true);
              }}
              onBlur={() => setIsTyping(false)}
              onKeyPress={handleKeyPress}
              placeholder={`Reply to ${safeStatus.user}...`} 
              className="status-reply-input"
            />
            <button 
              className={`status-reply-send ${!replyText.trim() ? 'disabled' : ''}`}
              onClick={handleSendReply}
              disabled={!replyText.trim()}
            >
              Send
            </button>
          </div>
          <div className="status-reply-hint">
            Press Enter to send • Auto-closes when not typing
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatusView;