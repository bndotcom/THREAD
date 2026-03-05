import React, { useState } from 'react';
import StatusView from './StatusView';
import './StatusPage.css';

function StatusPage({ statuses, user, onlineUsers }) {
  const [showStatus, setShowStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [localStatuses, setLocalStatuses] = useState(statuses);

  // Format time helper - FIXED: Handles string times properly
  const formatTimeAgo = (timestamp) => {
    // If timestamp is a string (like "5m ago"), return it as is
    if (typeof timestamp === 'string') {
      return timestamp;
    }
    
    // If it's a Date object
    try {
      const now = new Date();
      const diff = now - timestamp;
      const diffMinutes = Math.floor(diff / 60000);
      const diffHours = Math.floor(diff / 3600000);
      const diffDays = Math.floor(diff / 86400000);
      
      if (diffMinutes < 1) return 'Just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return 'Yesterday';
      return timestamp.toLocaleDateString();
    } catch (error) {
      return 'Recently';
    }
  };

  // Handle status click - marks as viewed
  const handleStatusClick = (status) => {
    // Mark as viewed (except for my own status)
    if (status.id !== 'my-status') {
      setLocalStatuses(prevStatuses => 
        prevStatuses.map(s => 
          s.id === status.id ? { ...s, viewed: true } : s
        )
      );
    }
    setSelectedStatus(status);
    setShowStatus(true);
  };

  // Handle reply send
  const handleReplySend = (replyText) => {
    console.log('Reply sent:', replyText, 'to:', selectedStatus?.user);
    // Here you would send the reply to backend
    alert(`Reply sent to ${selectedStatus?.user}: "${replyText}"`);
  };

  // Filter statuses
  const recentStatuses = localStatuses.filter(s => !s.viewed);
  const viewedStatuses = localStatuses.filter(s => s.viewed);

  return (
    <div className="status-page">
      <div className="status-page-header">
        <h2>Status</h2>
      </div>

      {/* My Status Section */}
      <div className="status-section">
        <h3 className="status-section-title">My Status</h3>
        <div 
          className="my-status-card"
          onClick={() => handleStatusClick({
            id: 'my-status',
            user: user.name,
            avatar: user.avatar,
            color: user.avatarColor,
            status: user.status,
            time: user.statusTime, // This is a string "5m ago"
            viewed: user.statusViewed,
            online: user.online
          })}
        >
          <div className="my-status-avatar-container">
            <div className="status-avatar-large" style={{ backgroundColor: user.avatarColor }}>
              {user.avatar}
            </div>
            <div className="status-add-button">+</div>
          </div>
          <div className="my-status-info">
            <span className="my-status-name">{user.name}</span>
            <span className="my-status-text">{user.status}</span>
            <span className="my-status-time">{user.statusTime}</span>
          </div>
        </div>
      </div>

      {/* Recent Updates Section */}
      {recentStatuses.length > 0 && (
        <div className="status-section">
          <h3 className="status-section-title">Recent Updates</h3>
          <div className="recent-status-list">
            {recentStatuses.map(status => (
              <div 
                key={status.id} 
                className="recent-status-item unviewed"
                onClick={() => handleStatusClick(status)}
              >
                <div className="recent-status-avatar-container">
                  <div className="recent-status-ring unviewed">
                    <div className="status-avatar" style={{ backgroundColor: status.color }}>
                      {status.avatar}
                    </div>
                  </div>
                  {onlineUsers[status.user] && <div className="online-indicator online"></div>}
                </div>
                <div className="recent-status-info">
                  <div className="recent-status-header">
                    <span className="recent-status-name">{status.user}</span>
                    <span className="recent-status-time">{formatTimeAgo(status.time)}</span>
                  </div>
                  <span className="recent-status-text">{status.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Viewed Updates Section */}
      {viewedStatuses.length > 0 && (
        <div className="status-section">
          <h3 className="status-section-title">Viewed Updates</h3>
          <div className="viewed-status-list">
            {viewedStatuses.map(status => (
              <div 
                key={status.id} 
                className="viewed-status-item"
                onClick={() => handleStatusClick(status)}
              >
                <div className="viewed-status-avatar-container">
                  <div className="status-avatar" style={{ backgroundColor: status.color }}>
                    {status.avatar}
                  </div>
                </div>
                <div className="viewed-status-info">
                  <span className="viewed-status-name">{status.user}</span>
                  <span className="viewed-status-time">{formatTimeAgo(status.time)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status View Modal - FIXED: Pass handleReplySend */}
      {showStatus && (
        <StatusView 
          status={selectedStatus}
          onClose={() => setShowStatus(false)}
          formatTime={formatTimeAgo}
          onReplySend={handleReplySend}
        />
      )}
    </div>
  );
}

export default StatusPage;