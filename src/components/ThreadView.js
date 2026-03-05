import React, { useState, useRef, useEffect } from 'react';
import './ThreadView.css';
import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

function ThreadView({ thread, onSendMessage, lifelineMode, formatTime, currentUser }) {
  const [message, setMessage] = useState('');
  const [showMediaWarning, setShowMediaWarning] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  
  // New state for message interactions
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showMessageActions, setShowMessageActions] = useState(false);
  const [slideOffset, setSlideOffset] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [messageReactions, setMessageReactions] = useState({});
  const [replyToMessage, setReplyToMessage] = useState(null);
  const [touchStartX, setTouchStartX] = useState(0);
  const [activeMessageId, setActiveMessageId] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showCallMenu, setShowCallMenu] = useState(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [thread?.messages]);

  // Recording timer
  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);


  const handleSend = () => {
    if (message.trim()) {
      let finalMessage = message;
      if (replyToMessage) {
        finalMessage = `↩️ Replying to ${replyToMessage.sender}: "${replyToMessage.text.substring(0, 30)}..."\n\n${message}`;
      }
      
      onSendMessage(thread.id, finalMessage);
      setMessage('');
      setReplyToMessage(null);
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
    } else {
      fileInputRef.current.click();
    }
  };

  const handleFileSelect = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (lifelineMode) {
    setShowMediaWarning(true);
    setTimeout(() => setShowMediaWarning(false), 3000);
    return;
  }

  try {
    // Show uploading indicator
    setShowMediaWarning(true);
    setShowMediaWarning(`📤 Uploading ${file.name}...`);

    // Create a unique filename
    const timestamp = Date.now();
    const filename = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `chat-media/${thread.id}/${filename}`);

    // Upload file
    const snapshot = await uploadBytes(storageRef, file);
    
    // Get download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    // Create message with file
    const newMessage = {
      id: thread.messages.length + 1,
      sender: currentUser,
      text: `📎 Sent a file: ${file.name}`,
      file: {
        name: file.name,
        type: file.type,
        size: file.size,
        url: downloadURL
      },
      time: new Date(),
      status: 'sent'
    };

    // Add message to thread
    const updatedMessages = [...thread.messages, newMessage];
    const updatedThread = { ...thread, messages: updatedMessages };
    
    // Call parent to update
    onSendMessage(thread.id, newMessage);

    // Clear warning
    setShowMediaWarning(false);

  } catch (error) {
    console.error('Upload error:', error);
    setShowMediaWarning('❌ Upload failed. Please try again.');
    setTimeout(() => setShowMediaWarning(false), 3000);
  }

  // Clear input
  e.target.value = null;
};
  // ========== MESSAGE INTERACTION HANDLERS ==========

  // Touch handlers for slide to reply
  const handleTouchStart = (e, messageId) => {
    setTouchStartX(e.touches[0].clientX);
    setActiveMessageId(messageId);
    setIsSliding(true);
  };

  const handleTouchMove = (e, messageId) => {
    if (!isSliding || activeMessageId !== messageId) return;
    
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartX;
    
    // Only allow sliding right (positive diff)
    if (diff > 0 && diff < 100) {
      setSlideOffset(diff);
      e.preventDefault();
    }
  };

  const handleTouchEnd = (e, message) => {
    if (!isSliding) return;
    
    if (slideOffset > 50) {
      // Trigger reply action
      setReplyToMessage(message);
      setSelectedMessage(message);
      setShowMessageActions(true);
      
      // Auto-hide actions after 3 seconds
      setTimeout(() => {
        setShowMessageActions(false);
      }, 3000);
    }
    
    setSlideOffset(0);
    setIsSliding(false);
    setActiveMessageId(null);
  };

  // Handle message click for actions
  const handleMessageClick = (message) => {
    setSelectedMessage(message);
    setShowMessageActions(!showMessageActions);
  };

  // Handle reactions
  const handleReaction = (messageId, emoji) => {
    setMessageReactions(prev => {
      const messageReactions = prev[messageId] || [];
      const userReactionIndex = messageReactions.findIndex(r => r.user === currentUser);
      
      if (userReactionIndex >= 0) {
        // Update existing reaction
        const updated = [...messageReactions];
        updated[userReactionIndex] = { user: currentUser, emoji };
        return { ...prev, [messageId]: updated };
      } else {
        // Add new reaction
        return { 
          ...prev, 
          [messageId]: [...messageReactions, { user: currentUser, emoji }] 
        };
      }
    });
    setShowReactions(false);
    setShowMessageActions(false);
    
    // Show toast
    showToast(`Reacted with ${emoji}`);
  };

  // Handle forward
  const handleForward = (message) => {
    alert(`Forward message: "${message.text.substring(0, 30)}..."\nThis would open contacts to forward`);
    setShowMessageActions(false);
  };

  // Handle call
  const handleCall = (type, user) => {
    alert(`${type} call to ${user} - This would initiate a call`);
    setShowCallMenu(false);
    setShowMessageActions(false);
  };

  // Handle voice message
  const startRecording = () => {
    setIsRecording(true);
    setShowMessageActions(false);
  };

  const stopRecording = () => {
    setIsRecording(false);
    alert(`Voice message recorded: ${recordingTime} seconds`);
  };

  // Show toast
  const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'message-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  };

  // Group messages by date
  const groupMessagesByDate = (messages) => {
    const groups = [];
    let currentDate = null;
    
    messages.forEach(msg => {
      const msgDate = new Date(msg.time).toDateString();
      
      if (msgDate !== currentDate) {
        currentDate = msgDate;
        groups.push({
          date: msgDate,
          messages: []
        });
      }
      
      groups[groups.length - 1].messages.push(msg);
    });
    
    return groups;
  };

  if (!thread) return null;

  const messageGroups = groupMessagesByDate(thread.messages);

  return (
    <div className="thread-view">
      <div className="thread-view-header">
        <div className="thread-view-info">
          <div className="thread-view-avatar-container">
            <div className="thread-view-avatar" style={{ backgroundColor: thread.color }}>
              {thread.name[0]}
            </div>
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
        {messageGroups.map((group, groupIndex) => (
          <div key={groupIndex} className="message-group">
            <div className="date-divider">
              <span className="date-text">
                {group.date === new Date().toDateString() ? 'Today' : 
                 group.date === new Date(Date.now() - 86400000).toDateString() ? 'Yesterday' :
                 new Date(group.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            
            {group.messages.map(msg => (
              <div key={msg.id}>
                {/* Reply indicator if this message is a reply */}
                {msg.text.startsWith('↩️') && (
                  <div className="reply-indicator">
                    <span className="reply-icon">↩️</span>
                    <span className="reply-text">Reply to message</span>
                  </div>
                )}
                
                <div 
                  className={`message-wrapper ${msg.sender === currentUser ? 'own-message-wrapper' : ''}`}
                  style={{
                    transform: activeMessageId === msg.id && slideOffset > 0 ? `translateX(${slideOffset}px)` : 'none',
                    transition: isSliding ? 'none' : 'transform 0.2s'
                  }}
                  onTouchStart={(e) => handleTouchStart(e, msg.id)}
                  onTouchMove={(e) => handleTouchMove(e, msg.id)}
                  onTouchEnd={(e) => handleTouchEnd(e, msg)}
                  onClick={() => handleMessageClick(msg)}
                >
                  <div 
                    className={`message ${msg.sender === currentUser ? 'own-message' : ''}`}
                  >
                    {msg.sender !== currentUser && (
                      <span className="message-sender">{msg.sender}</span>
                    )}
                    <div className="message-bubble">
                      {msg.text}
                      <span className="message-time-tooltip">
                        {formatTime ? formatTime(msg.time) : new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • 
                        {msg.status === 'sent' ? ' ✓' : 
                         msg.status === 'delivered' ? ' ✓✓' : 
                         msg.status === 'read' ? ' ✓✓' : ''}
                      </span>
                    </div>
                    
                    {/* Reactions on message */}
                    {messageReactions[msg.id] && messageReactions[msg.id].length > 0 && (
                      <div className="message-reactions">
                        {messageReactions[msg.id].map((reaction, idx) => (
                          <span key={idx} className="reaction-badge" title={reaction.user}>
                            {reaction.emoji}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Slide hint (visible on hover/touch) */}
                  {activeMessageId === msg.id && slideOffset > 20 && (
                    <div className="slide-hint">
                      <span>↩️ Reply</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply indicator */}
      {replyToMessage && (
        <div className="reply-preview">
          <div className="reply-preview-content">
            <span className="reply-preview-label">Replying to {replyToMessage.sender}</span>
            <span className="reply-preview-text">"{replyToMessage.text.substring(0, 40)}..."</span>
          </div>
          <button className="reply-preview-close" onClick={() => setReplyToMessage(null)}>✕</button>
        </div>
      )}
      
      {/* Message Actions Popup */}
      {showMessageActions && selectedMessage && (
        <div 
          className="message-actions-popup"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="message-actions-header">
            <span className="message-actions-sender">{selectedMessage.sender}</span>
            <button className="message-actions-close" onClick={() => setShowMessageActions(false)}>✕</button>
          </div>
          
          <div className="message-actions-content">
            <button 
              className="message-action-btn react-btn"
              onClick={() => setShowReactions(!showReactions)}
            >
              <span className="action-icon">😊</span>
              <span>React</span>
            </button>
            
            <button 
              className="message-action-btn reply-btn"
              onClick={() => {
                setReplyToMessage(selectedMessage);
                setShowMessageActions(false);
              }}
            >
              <span className="action-icon">↩️</span>
              <span>Reply</span>
            </button>
            
            <button 
              className="message-action-btn forward-btn"
              onClick={() => handleForward(selectedMessage)}
            >
              <span className="action-icon">↗️</span>
              <span>Forward</span>
            </button>
            
            <button 
              className="message-action-btn call-btn"
              onClick={() => setShowCallMenu(!showCallMenu)}
            >
              <span className="action-icon">📞</span>
              <span>Call</span>
            </button>
            
            <button 
              className="message-action-btn voice-btn"
              onClick={startRecording}
            >
              <span className="action-icon">🎤</span>
              <span>Voice</span>
            </button>
          </div>

          {/* Reactions submenu */}
          {showReactions && (
            <div className="reactions-menu">
              <button className="reaction-option" onClick={() => handleReaction(selectedMessage.id, '👍')}>👍</button>
              <button className="reaction-option" onClick={() => handleReaction(selectedMessage.id, '❤️')}>❤️</button>
              <button className="reaction-option" onClick={() => handleReaction(selectedMessage.id, '😂')}>😂</button>
              <button className="reaction-option" onClick={() => handleReaction(selectedMessage.id, '😮')}>😮</button>
              <button className="reaction-option" onClick={() => handleReaction(selectedMessage.id, '😢')}>😢</button>
              <button className="reaction-option" onClick={() => handleReaction(selectedMessage.id, '🙏')}>🙏</button>
            </div>
          )}

          {/* Call submenu */}
          {showCallMenu && (
            <div className="call-menu">
              <button className="call-option" onClick={() => handleCall('Voice', selectedMessage.sender)}>
                <span className="call-icon">📞</span>
                <span>Voice Call</span>
              </button>
              <button className="call-option" onClick={() => handleCall('Video', selectedMessage.sender)}>
                <span className="call-icon">📹</span>
                <span>Video Call</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Voice recording indicator */}
      {isRecording && (
        <div className="voice-recording-indicator">
          <div className="recording-animation"></div>
          <span className="recording-time">{recordingTime}s</span>
          <button className="stop-recording" onClick={stopRecording}>⏹️</button>
        </div>
      )}
      
      <div className="message-input-container">
        {showMediaWarning && (
          <div className="media-warning">
            ⚠️ Media disabled in Lifeline Mode (30 min remaining)
          </div>
        )}
        
        <div className="message-input-wrapper">
          <button 
            className={`attach-btn ${lifelineMode ? 'disabled' : ''}`}
            onClick={handleMediaAttempt}
            title={lifelineMode ? 'Disabled in Lifeline Mode' : 'Attach file'}
          >
            📎
          </button>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          
          <textarea
            className="message-input"
            placeholder={lifelineMode ? "Type a message (text only)..." : "Type a message..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            rows="1"
          />
          
          {/* Voice and Video Call Icons Beside Send Button */}
          <div className="call-icons-container">
            <button 
              className="call-icon-btn voice-call-btn" 
              title="Voice Call"
              onClick={() => handleCall('Voice', thread.name)}
            >
              📞
            </button>
            <button 
              className="call-icon-btn video-call-btn" 
              title="Video Call"
              onClick={() => handleCall('Video', thread.name)}
            >
              📹
            </button>
          </div>
          
          <button 
            className={`send-btn ${!message.trim() ? 'disabled' : ''}`}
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