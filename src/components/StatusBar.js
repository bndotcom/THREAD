import React from 'react';
import './StatusBar.css';

function StatusBar({ statuses, user, onStatusClick, onlineUsers }) {
  return (
    <div className="status-bar">
      {/* My Status - Click to open your own status */}
      <div 
        className="my-status"
        onClick={() => onStatusClick({
          id: 'my-status',
          user: user.name,
          avatar: user.avatar,
          color: user.avatarColor,
          status: user.status,
          time: user.statusTime,
          viewed: user.statusViewed,
          online: user.online
        })}
      >
        <div className="status-avatar-container">
          <div className="avatar" style={{ backgroundColor: user.avatarColor }}>
            {user.avatar}
          </div>
          <div className="online-indicator online"></div>
          <div className="status-indicator">+</div>
        </div>
        <span className="status-label">My status</span>
      </div>
      
      <div className="status-list">
        {statuses.map(status => (
          <div 
            key={status.id} 
            className={`status-item ${!status.viewed ? 'unviewed' : ''}`}
            onClick={() => onStatusClick(status)}
          >
            <div className="status-avatar-container">
              <div className={`status-avatar-ring ${!status.viewed ? 'unviewed' : ''}`}>
                <div className="avatar" style={{ backgroundColor: status.color }}>
                  {status.avatar}
                </div>
              </div>
              {onlineUsers[status.user] && <div className="online-indicator online"></div>}
            </div>
            <span className="status-name">{status.user}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StatusBar;