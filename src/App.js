import React, { useState, useEffect } from 'react';
import ThreadView from './components/ThreadView';
import SearchBar from './components/SearchBar';
import ThemeMenu from './components/ThemeMenu';
import BottomNav from './components/BottomNav';
import StatusPage from './components/StatusPage';
import ChatsPage from './components/ChatsPage';
import SettingsModal from './components/SettingsModal';
import LinkDevicesModal from './components/LinkDevicesModal';
import BackupModal from './components/BackupModal';
import LoginPage from './components/LoginPage';
import socketService from './services/socket';
import securitySystem from './utils/security';
import secureStorage from './utils/secureStorage';
import authService from './services/auth'; // Added missing import
import './App.css';

function App() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // State management
  const [activeTab, setActiveTab] = useState('chats');
  const [activeThread, setActiveThread] = useState(null);
  const [threads, setThreads] = useState([]);
  const [filteredThreads, setFilteredThreads] = useState([]);
  const [lifelineMode, setLifelineMode] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });
  const [onlineUsers, setOnlineUsers] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [showSettings, setShowSettings] = useState(false);
  const [showLinkDevices, setShowLinkDevices] = useState(false);
  const [showBackup, setShowBackup] = useState(false);
  
  // User data
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : {
      id: 'user1',
      name: 'Alex',
      avatar: 'A',
      premium: false,
      lifelineContacts: [],
      status: '🌙 Thinking about Italy trip',
      statusTime: '5m ago',
      statusViewed: false,
      avatarColor: '#FF6B6B',
      online: true,
      phone: '+1 234 567 8900',
      email: 'alex@thread.app'
    };
  });

  // Mock status data
  const [statuses, setStatuses] = useState(() => {
    const savedStatuses = localStorage.getItem('statuses');
    return savedStatuses ? JSON.parse(savedStatuses) : [
      { id: 1, user: 'Sam', avatar: 'S', color: '#4ECDC4', status: '🍕 Just got pizza', time: new Date(Date.now() - 2 * 60000), viewed: false, online: true },
      { id: 2, user: 'Jordan', avatar: 'J', color: '#FFE66D', status: '📚 Reading a great book', time: new Date(Date.now() - 15 * 60000), viewed: false, online: true },
      { id: 3, user: 'Sarah', avatar: 'S', color: '#FF6B6B', status: '✈️ Packing for Italy', time: new Date(Date.now() - 60 * 60000), viewed: true, online: false },
      { id: 4, user: 'Mike', avatar: 'M', color: '#9B59B6', status: '🎸 Learning guitar', time: new Date(Date.now() - 3 * 3600000), viewed: true, online: true },
      { id: 5, user: 'Priya', avatar: 'P', color: '#F1C40F', status: '📖 Reading "The Prophet"', time: new Date(Date.now() - 4 * 3600000), viewed: true, online: false },
      { id: 6, user: 'David', avatar: 'D', color: '#1ABC9C', status: '🎮 Gaming night', time: new Date(Date.now() - 5 * 3600000), viewed: false, online: true }
    ];
  });

  // Handle responsive layout
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  
  const handleResize = () => {
    setIsMobile(window.innerWidth <= 768);
  };

  // ========== INITIALIZATION EFFECTS ==========

  // Initialize security
  useEffect(() => {
    const initSecurity = async () => {
      try {
        await securitySystem.initialize();
        secureStorage.setItem('app_secured', true);
        const status = securitySystem.getStatus();
        console.log('🔒 Security Status:', status);
      } catch (error) {
        console.error('Security init failed:', error);
      }
    };
    
    initSecurity();
  }, []);

  // Load threads from localStorage
  useEffect(() => {
    const savedThreads = localStorage.getItem('threads');
    if (savedThreads) {
      setThreads(JSON.parse(savedThreads));
      setFilteredThreads(JSON.parse(savedThreads));
    } else {
      loadMockThreads();
    }
    
    checkNetworkStatus();
    simulateOnlineUsers();
    
    window.addEventListener('online', checkNetworkStatus);
    window.addEventListener('offline', checkNetworkStatus);
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('online', checkNetworkStatus);
      window.removeEventListener('offline', checkNetworkStatus);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Connect to socket when authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      socketService.connect(currentUser.id);
      
      socketService.onNewMessage((message) => {
        setThreads(prevThreads => 
          prevThreads.map(thread => {
            if (thread.id === message.threadId) {
              return {
                ...thread,
                messages: [...thread.messages, message],
                lastMessage: message.text,
                lastMessageTime: message.time
              };
            }
            return thread;
          })
        );
      });

      return () => {
        socketService.disconnect();
      };
    }
  }, [isAuthenticated, currentUser]);

  // Save threads to localStorage
  useEffect(() => {
    if (threads.length > 0) {
      localStorage.setItem('threads', JSON.stringify(threads));
    }
  }, [threads]);

  // Save theme to localStorage
  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.body.className = `theme-${theme}`;
  }, [theme]);

  // Save user to localStorage
  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(user));
  }, [user]);

  // Save statuses to localStorage
  useEffect(() => {
    localStorage.setItem('statuses', JSON.stringify(statuses));
  }, [statuses]);

  // Event listener for modals
  useEffect(() => {
    const handleOpenModal = (event) => {
      switch(event.detail) {
        case 'settings':
          setShowSettings(true);
          break;
        case 'linkDevices':
          setShowLinkDevices(true);
          break;
        case 'backup':
          setShowBackup(true);
          break;
        case 'privacy':
          setShowSettings(true);
          break;
        default:
          break;
      }
    };

    document.addEventListener('openModal', handleOpenModal);
    return () => document.removeEventListener('openModal', handleOpenModal);
  }, []);

  // ========== HANDLER FUNCTIONS ==========

  // Handle login - SINGLE VERSION
  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    secureStorage.setItem('current_user', userData);
  };

  // Handle logout - SINGLE VERSION
  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsAuthenticated(false);
      setCurrentUser(null);
    }
  };

  // Simulate online users
  const simulateOnlineUsers = () => {
    setOnlineUsers({
      'Sam': true,
      'Jordan': true,
      'Sarah': false,
      'Mike': true,
      'Tom': false,
      'Priya': true,
      'David': false
    });
  };

  // Check network status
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
    const now = new Date();
    const fiveMinsAgo = new Date(now.getTime() - 5 * 60000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 3600000);
    const yesterday = new Date(now.getTime() - 24 * 3600000);
    
    const mockThreads = [
      {
        id: 1,
        name: 'Household',
        participants: ['Alex', 'Sam', 'Jordan'],
        lastMessage: 'Who\'s picking up dinner?',
        lastMessageTime: fiveMinsAgo,
        unread: 3,
        color: '#FF6B6B',
        messages: [
          { id: 1, sender: 'Sam', text: 'I\'m leaving work now', time: new Date(now.getTime() - 35 * 60000), status: 'read' },
          { id: 2, sender: 'Jordan', text: 'We need milk and bread', time: new Date(now.getTime() - 33 * 60000), status: 'read' },
          { id: 3, sender: 'Alex', text: 'Who\'s picking up dinner?', time: new Date(now.getTime() - 30 * 60000), status: 'read' },
          { id: 4, sender: 'Sam', text: 'I can grab pizza', time: new Date(now.getTime() - 25 * 60000), status: 'delivered' },
          { id: 5, sender: 'Jordan', text: 'Perfect, get extra cheese', time: new Date(now.getTime() - 20 * 60000), status: 'sent' }
        ]
      },
      {
        id: 2,
        name: 'Italy2024',
        participants: ['Alex', 'Mike', 'Sarah', 'Tom'],
        lastMessage: 'Flight booked! 🎉',
        lastMessageTime: twoHoursAgo,
        unread: 0,
        color: '#4ECDC4',
        messages: [
          { id: 1, sender: 'Sarah', text: 'Found cheap flights to Rome', time: new Date(now.getTime() - 3 * 3600000), status: 'read' },
          { id: 2, sender: 'Mike', text: 'What dates?', time: new Date(now.getTime() - 2.9 * 3600000), status: 'read' },
          { id: 3, sender: 'Sarah', text: 'June 15-22, $550 round trip', time: new Date(now.getTime() - 2.8 * 3600000), status: 'read' },
          { id: 4, sender: 'Tom', text: 'I\'m in!', time: new Date(now.getTime() - 2.5 * 3600000), status: 'read' },
          { id: 5, sender: 'Alex', text: 'Flight booked! 🎉', time: twoHoursAgo, status: 'read' }
        ]
      },
      {
        id: 3,
        name: 'BookClub',
        participants: ['Alex', 'Priya', 'David'],
        lastMessage: 'Loved the ending!',
        lastMessageTime: yesterday,
        unread: 1,
        color: '#FFE66D',
        messages: [
          { id: 1, sender: 'Priya', text: 'Finished the book last night', time: new Date(yesterday.getTime() - 2 * 3600000), status: 'read' },
          { id: 2, sender: 'David', text: 'What did you think?', time: new Date(yesterday.getTime() - 1.5 * 3600000), status: 'read' },
          { id: 3, sender: 'Priya', text: 'Loved the ending!', time: yesterday, status: 'read' }
        ]
      }
    ];
    setThreads(mockThreads);
    setFilteredThreads(mockThreads);
    localStorage.setItem('threads', JSON.stringify(mockThreads));
  };

  // Format time function
  const formatMessageTime = (timestamp) => {
    if (typeof timestamp === 'string') return timestamp;
    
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

  // Handle sending new message
  const handleSendMessage = (threadId, messageText, file = null) => {
    if (!messageText?.trim() && !file) return;

    const newMessage = {
      id: Date.now(),
      sender: user.name,
      senderId: user.id,
      text: messageText || '',
      file: file,
      time: new Date(),
      status: 'sent',
      threadId: threadId
    };

    if (socketService.socket?.connected) {
      socketService.sendMessage({
        to: null,
        from: user.id,
        message: newMessage,
        threadId
      });
    }

    const updatedThreads = threads.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          messages: [...thread.messages, newMessage],
          lastMessage: messageText || 'Sent a file',
          lastMessageTime: new Date()
        };
      }
      return thread;
    });
    
    setThreads(updatedThreads);
    setFilteredThreads(updatedThreads);
  };

  // Handle search
  const handleSearch = (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setFilteredThreads(threads);
      return;
    }
    
    const filtered = threads.filter(thread => 
      thread.name.toLowerCase().includes(term.toLowerCase()) ||
      thread.participants.some(p => p.toLowerCase().includes(term.toLowerCase()))
    );
    setFilteredThreads(filtered);
  };

  // Handle add new thread
  const handleAddThread = () => {
    const newThread = {
      id: threads.length + 1,
      name: 'New Chat',
      participants: ['Alex', 'New Friend'],
      lastMessage: 'Say hello!',
      lastMessageTime: new Date(),
      unread: 0,
      color: '#E67E22',
      messages: [
        { id: 1, sender: 'Alex', text: 'Hello!', time: new Date(), status: 'sent' }
      ]
    };
    
    const updatedThreads = [...threads, newThread];
    setThreads(updatedThreads);
    setFilteredThreads(updatedThreads);
  };

  // Handle theme change
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
  };

  // Handle status click
  const handleStatusClick = (status) => {
    console.log('Status clicked:', status);
  };

  // Handle thread select
  const handleThreadSelect = (id) => {
    setActiveThread(id);
  };

  // Handle back to chats
  const handleBackToChats = () => {
    setActiveThread(null);
  };

  // If not authenticated, show login page
  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className={`app theme-${theme}`}>
      <div className={`sidebar ${isMobile && activeThread ? 'hidden' : ''}`}>
        <div className="sidebar-header">
          <h1>Thread</h1>
          <div className="header-actions">
            <button className="logout-button" onClick={handleLogout} title="Logout">
              🚪
            </button>
            <ThemeMenu onThemeChange={handleThemeChange} currentTheme={theme} />
          </div>
        </div>
        
        <SearchBar onSearch={handleSearch} />
        
        <div className="page-container">
          {activeTab === 'status' ? (
            <StatusPage 
              statuses={statuses}
              setStatuses={setStatuses}
              user={user}
              onlineUsers={onlineUsers}
              onStatusClick={handleStatusClick}
            />
          ) : (
            <ChatsPage 
              threads={filteredThreads}
              activeThread={activeThread}
              onSelectThread={handleThreadSelect}
              onlineUsers={onlineUsers}
              formatTime={formatMessageTime}
              lifelineMode={lifelineMode}
            />
          )}
        </div>
        
        <BottomNav 
          onAddThread={handleAddThread}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
      
      <div className={`main-content ${isMobile && !activeThread ? 'hidden' : ''}`}>
        {activeThread ? (
          <>
            {isMobile && (
              <button className="back-button" onClick={handleBackToChats}>
                ← Back to Chats
              </button>
            )}
            <ThreadView 
              thread={threads.find(t => t.id === activeThread)}
              onSendMessage={handleSendMessage}
              lifelineMode={lifelineMode}
              formatTime={formatMessageTime}
              currentUser={user.name}
            />
          </>
        ) : (
          <div className="empty-state">
            <h2>Select a thread to start</h2>
            <p>Your conversations organized by context</p>
          </div>
        )}
      </div>

      {/* Modals */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        currentTheme={theme}
        onThemeChange={handleThemeChange}
        user={user}
        setUser={setUser}
      />

      <LinkDevicesModal 
        isOpen={showLinkDevices}
        onClose={() => setShowLinkDevices(false)}
      />

      <BackupModal 
        isOpen={showBackup}
        onClose={() => setShowBackup(false)}
        threads={threads}
        user={user}
      />
    </div>
  );
}

export default App;