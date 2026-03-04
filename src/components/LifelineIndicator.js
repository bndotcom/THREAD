import React, { useState, useEffect } from 'react';
import './LifelineIndicator.css';

function LifelineIndicator({ active, timeRemaining = 30 }) {
  const [timeLeft, setTimeLeft] = useState(timeRemaining);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    let timer;
    if (active && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => Math.max(0, prev - 1));
      }, 60000); // Update every minute
    }
    return () => clearInterval(timer);
  }, [active, timeLeft]);

  if (!active) return null;

  const minutesLeft = Math.floor(timeLeft);
  const isCritical = minutesLeft < 10;

  return (
    <div className="lifeline-container">
      <div 
        className={`lifeline-indicator ${isCritical ? 'critical' : ''}`}
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="lifeline-dot"></div>
        <span className="lifeline-text">
          🔸 Lifeline Mode • {minutesLeft} min left
        </span>
      </div>
      
      {showDetails && (
        <div className="lifeline-details">
          <p><strong>You're on Lifeline Mode</strong></p>
          <p className="detail-item">✓ Text messages only</p>
          <p className="detail-item">✗ No photos or videos</p>
          <p className="detail-item">✓ Thread updates visible</p>
          <p className="detail-item">✗ Ambient Voice disabled</p>
          <p className="detail-note">
            Your contacts can see you're in Lifeline Mode
          </p>
        </div>
      )}
    </div>
  );
}

export default LifelineIndicator;