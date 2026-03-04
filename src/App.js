import React, { useState, useEffect } from 'react';
import ThreadList from './components/ThreadList';
import ThreadView from './components/ThreadView';
import DigestBanner from './components/DigestBanner';
import LifelineIndicator from './components/LifelineIndicator';
import './App.css';

function App() {
  // State management
  const [activeThread, setActiveThread] = useState(null);
  const [threads, setThreads] = useState([]);
  const [lifelineMode, setLifelineMode] = useState(false);
  const [digestSchedule, setDigestSchedule] = useState({ morning: '08:00', evening: '19:00' });
  const [user, setUser] = useState({
    name: 'Alex',
    avatar: 'A',
    premium: false,
    lifelineContacts: []
  });

  // Load mock data on first render
  useEffect(() => {
    loadMockThreads();
    checkNetworkStatus();
    window.addEventListener('online', checkNetworkStatus);
    window.addEventListener('offline', checkNetworkStatus);
    
    return () => {
      window.removeEventListener('online', checkNetworkStatus);
      window.removeEventListener('offline', checkNetworkStatus);
    };
  }, []);

  // Check if user is offline/low bandwidth
  const checkNetworkStatus = () => {
    const connection = navigator.connection || 
                      navigator.mozConnection || 
                      navigator.webkitConnection;
    
    if (connection) {
      const isSlow = connection.downlink < 0.5 || connection.effectiveType === 'slow-2g';
      if (!navigator.onLine || isSlow) {
        setLifelineMode(true);
      } else {
        setLifelineMode(false);
      }
    } else {
      setLifelineMode(!navigator.onLine);
    }
  };

  // Mock data for demo
  const loadMockThreads = () => {
    const mockThreads = [
      {
        id: 1,
        name: 'Household',
        participants: ['Alex', 'Sam', 'Jordan'],
        lastMessage: 'Who\'s picking up dinner?',
        timestamp: '5m ago',
        unread: 3,
        color: '#FF6B6B',
        messages: [
          { id: 1, sender: 'Sam', text: 'I\'m leaving work now', time: '10:30 AM' },
          { id: 2, sender: 'Jordan', text: 'We need milk and bread', time: '10:32 AM' },
          { id: 3, sender: 'Alex', text: 'Who\'s picking up dinner?', time: '10:35 AM' },
          { id: 4, sender: 'Sam', text: 'I can grab pizza', time: '10:38 AM' },
          { id: 5, sender: 'Jordan', text: 'Perfect, get extra cheese', time: '10:40 AM' }
        ]
      },
      {
        id: 2,
        name: 'Italy2024',
        participants: ['Alex', 'Mike', 'Sarah', 'Tom'],
        lastMessage: 'Flight booked! 🎉',
        timestamp: '2h ago',
        unread: 0,
        color: '#4ECDC4',
        messages: [
          { id: 1, sender: 'Sarah', text: 'Found cheap flights to Rome', time: '9:15 AM' },
          { id: 2, sender: 'Mike', text: 'What dates?', time: '9:20 AM' },
          { id: 3, sender: 'Sarah', text: 'June 15-22, $550 round trip', time: '9:22 AM' },
          { id: 4, sender: 'Tom', text: 'I\'m in!', time: '9:25 AM' },
          { id: 5, sender: 'Alex', text: 'Flight booked! 🎉', time: '10:00 AM' }
        ]
      },
      {
        id: 3,
        name: 'BookClub',
        participants: ['Alex', 'Priya', 'David'],
        lastMessage: 'Loved the ending!',
        timestamp: '1d ago',
        unread: 1,
        color: '#FFE66D',
        messages: [
          { id: 1, sender: 'Priya', text: 'Finished the book last night', time: 'Yesterday' },
          { id: 2, sender: 'David', text: 'What did you think?', time: 'Yesterday' },
          { id: 3, sender: 'Priya', text: 'Loved the ending!', time: 'Yesterday' }
        ]
      }
    ];
    setThreads(mockThreads);
  };

  // Handle sending new message
  const handleSendMessage = (threadId, messageText) => {
    if (!messageText.trim()) return;

    const updatedThreads = threads.map(thread => {
      if (thread.id === threadId) {
        const newMessage = {
          id: thread.messages.length + 1,
          sender: user.name,
          text: messageText,
          time: 'Just now'
        };
        
        // In Lifeline mode, only text messages work
        if (lifelineMode) {
          alert('🔸 Lifeline Mode: Text sent. Media messages disabled.');
        }
        
        return {
          ...thread,
          messages: [...thread.messages, newMessage],
          lastMessage: messageText,
          timestamp: 'Just now'
        };
      }
      return thread;
    });
    
    setThreads(updatedThreads);
  };

  return (
    <div className="app">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>Thread</h1>
          <div className="user-profile">
            <div className="avatar">{user.name[0]}</div>
            <span>{user.name}</span>
          </div>
        </div>
        
        <LifelineIndicator 
          active={lifelineMode} 
          timeRemaining={30}
        />
        
        <DigestBanner 
          threads={threads}
          lifelineMode={lifelineMode}
        />
        
        <ThreadList 
          threads={threads}
          activeThread={activeThread}
          onSelectThread={setActiveThread}
        />
      </div>
      
      <div className="main-content">
        {activeThread ? (
          <ThreadView 
            thread={threads.find(t => t.id === activeThread)}
            onSendMessage={handleSendMessage}
            lifelineMode={lifelineMode}
          />
        ) : (
          <div className="empty-state">
            <h2>Select a thread to start</h2>
            <p>Your conversations organized by context</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;