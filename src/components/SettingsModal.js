import React, { useState } from 'react';
import './SettingsModal.css';

function SettingsModal({ isOpen, onClose, currentTheme, onThemeChange, user: initialUser }) {
  const [activeTab, setActiveTab] = useState('account');
  const [editingField, setEditingField] = useState(null);
  const [tempValue, setTempValue] = useState('');
  
  // User state
  const [user, setUser] = useState(initialUser || {
    name: 'Alex',
    phone: '+1 234 567 8900',
    email: 'alex@thread.app',
    avatar: 'A',
    avatarColor: '#FF6B6B',
    status: '🌙 Thinking about Italy trip'
  });

  // Notifications state
  const [notifications, setNotifications] = useState({
    messages: true,
    digests: true,
    status: false,
    sounds: true,
    vibration: true
  });

  // Privacy state
  const [privacy, setPrivacy] = useState({
    lastSeen: 'everyone',
    profilePhoto: 'everyone',
    status: 'contacts',
    readReceipts: true,
    onlineStatus: 'everyone'
  });

  // Appearance state
  const [appearance, setAppearance] = useState({
    fontSize: 14,
    boldThreadNames: true,
    showPreview: true
  });

  // Storage state
  const [storage, setStorage] = useState({
    used: 2.3,
    total: 5,
    messages: 150,
    photos: 1.2,
    videos: 800,
    voice: 150,
    cache: 120
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  if (!isOpen) return null;

  // Handle notification change
  const handleNotificationChange = (key) => {
    setNotifications({ ...notifications, [key]: !notifications[key] });
    // Show feedback
    showTemporaryMessage(`${key} ${!notifications[key] ? 'enabled' : 'disabled'}`);
  };

  // Handle privacy change
  const handlePrivacyChange = (key, value) => {
    setPrivacy({ ...privacy, [key]: value });
    showTemporaryMessage('Privacy setting updated');
  };

  // Handle appearance change
  const handleAppearanceChange = (key, value) => {
    setAppearance({ ...appearance, [key]: value });
    if (key === 'fontSize') {
      document.documentElement.style.fontSize = `${value}px`;
    }
  };

  // Handle edit field
  const startEditing = (field, currentValue) => {
    setEditingField(field);
    setTempValue(currentValue);
  };

  const saveEdit = () => {
    if (tempValue.trim()) {
      setUser({ ...user, [editingField]: tempValue });
      setEditingField(null);
      showTemporaryMessage(`${editingField} updated successfully`);
    }
  };

  const cancelEdit = () => {
    setEditingField(null);
    setTempValue('');
  };

  // Handle password change
  const handlePasswordChange = () => {
    setPasswordError('');
    setPasswordSuccess('');

    if (passwordData.new.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    if (passwordData.new !== passwordData.confirm) {
      setPasswordError('Passwords do not match');
      return;
    }

    // Simulate password change
    setTimeout(() => {
      setPasswordSuccess('Password changed successfully');
      setPasswordData({ current: '', new: '', confirm: '' });
      
      setTimeout(() => {
        setPasswordSuccess('');
        setShowPasswordModal(false);
      }, 2000);
    }, 1000);
  };

  // Handle delete account
  const handleDeleteAccount = () => {
    // In real app, this would call an API
    alert('Account deletion would happen here. This is irreversible.');
    setShowDeleteConfirm(false);
    onClose();
  };

  // Handle clear cache
  const handleClearCache = () => {
    setStorage({ ...storage, cache: 0 });
    showTemporaryMessage('Cache cleared successfully');
  };

  // Show temporary message
  const showTemporaryMessage = (message) => {
    const toast = document.createElement('div');
    toast.className = 'settings-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);
    
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, 2000);
  };

  // Format storage
  const formatStorage = (mb) => {
    if (mb >= 1024) {
      return `${(mb / 1024).toFixed(1)} GB`;
    }
    return `${mb} MB`;
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close" onClick={onClose}>✕</button>
        </div>

        <div className="settings-tabs">
          <button 
            className={`settings-tab ${activeTab === 'account' ? 'active' : ''}`}
            onClick={() => setActiveTab('account')}
          >
            Account
          </button>
          <button 
            className={`settings-tab ${activeTab === 'notifications' ? 'active' : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            Notifications
          </button>
          <button 
            className={`settings-tab ${activeTab === 'privacy' ? 'active' : ''}`}
            onClick={() => setActiveTab('privacy')}
          >
            Privacy
          </button>
          <button 
            className={`settings-tab ${activeTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveTab('appearance')}
          >
            Appearance
          </button>
          <button 
            className={`settings-tab ${activeTab === 'storage' ? 'active' : ''}`}
            onClick={() => setActiveTab('storage')}
          >
            Storage
          </button>
        </div>

        <div className="settings-content">
          {/* ==================== ACCOUNT TAB ==================== */}
          {activeTab === 'account' && (
            <div className="settings-section">
              {/* Profile Header */}
              <div className="profile-header">
                <div className="profile-avatar-large" style={{ backgroundColor: user.avatarColor }}>
                  {user.avatar}
                  <button className="change-avatar-button" title="Change avatar">
                    <span>✎</span>
                  </button>
                </div>
                <div className="profile-status">
                  <p>{user.status}</p>
                  <button className="change-status-button">Update status</button>
                </div>
              </div>

              <h3>Account Information</h3>
              
              {/* Name Field */}
              <div className="settings-item">
                <span className="settings-label">Name</span>
                {editingField === 'name' ? (
                  <div className="edit-field">
                    <input 
                      type="text" 
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      autoFocus
                      className="edit-input"
                    />
                    <button className="edit-save" onClick={saveEdit}>✓</button>
                    <button className="edit-cancel" onClick={cancelEdit}>✕</button>
                  </div>
                ) : (
                  <div className="settings-value">
                    <span>{user.name}</span>
                    <button className="settings-edit" onClick={() => startEditing('name', user.name)}>Edit</button>
                  </div>
                )}
              </div>

              {/* Phone Field */}
              <div className="settings-item">
                <span className="settings-label">Phone Number</span>
                {editingField === 'phone' ? (
                  <div className="edit-field">
                    <input 
                      type="tel" 
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      autoFocus
                      className="edit-input"
                    />
                    <button className="edit-save" onClick={saveEdit}>✓</button>
                    <button className="edit-cancel" onClick={cancelEdit}>✕</button>
                  </div>
                ) : (
                  <div className="settings-value">
                    <span>{user.phone}</span>
                    <button className="settings-edit" onClick={() => startEditing('phone', user.phone)}>Edit</button>
                  </div>
                )}
              </div>

              {/* Email Field */}
              <div className="settings-item">
                <span className="settings-label">Email</span>
                {editingField === 'email' ? (
                  <div className="edit-field">
                    <input 
                      type="email" 
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      autoFocus
                      className="edit-input"
                    />
                    <button className="edit-save" onClick={saveEdit}>✓</button>
                    <button className="edit-cancel" onClick={cancelEdit}>✕</button>
                  </div>
                ) : (
                  <div className="settings-value">
                    <span>{user.email}</span>
                    <button className="settings-edit" onClick={() => startEditing('email', user.email)}>Edit</button>
                  </div>
                )}
              </div>

              <div className="settings-divider"></div>

              <h3>Account Actions</h3>
              
              {/* Change Password */}
              <button 
                className="settings-action-button"
                onClick={() => setShowPasswordModal(true)}
              >
                <span>Change Password</span>
                <span>→</span>
              </button>
              
              {/* Two-Factor Authentication */}
              <button className="settings-action-button">
                <span>Two-Factor Authentication</span>
                <span className="badge">Off</span>
              </button>

              {/* Export Data */}
              <button className="settings-action-button">
                <span>Export My Data</span>
                <span>→</span>
              </button>
              
              {/* Delete Account */}
              <button 
                className="settings-action-button danger"
                onClick={() => setShowDeleteConfirm(true)}
              >
                <span>Delete Account</span>
                <span>→</span>
              </button>

              {/* Delete Account Confirmation */}
              {showDeleteConfirm && (
                <div className="confirm-delete">
                  <p>Are you sure? This action cannot be undone.</p>
                  <div className="confirm-buttons">
                    <button className="confirm-yes" onClick={handleDeleteAccount}>Yes, Delete</button>
                    <button className="confirm-no" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                  </div>
                </div>
              )}

              {/* Account Info Note */}
              <div className="account-note">
                <p>🔒 Your account is protected by end-to-end encryption</p>
                <p>📱 Last login: Today at 10:30 AM from iPhone 14 Pro</p>
              </div>
            </div>
          )}

          {/* ==================== NOTIFICATIONS TAB ==================== */}
          {activeTab === 'notifications' && (
            <div className="settings-section">
              <h3>Notification Settings</h3>
              
              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Message Notifications</span>
                  <span className="toggle-description">Get notified for new messages</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.messages}
                    onChange={() => handleNotificationChange('messages')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Daily Digests</span>
                  <span className="toggle-description">Receive daily conversation summaries</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.digests}
                    onChange={() => handleNotificationChange('digests')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Status Updates</span>
                  <span className="toggle-description">Notify when friends post status</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.status}
                    onChange={() => handleNotificationChange('status')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-divider"></div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Notification Sounds</span>
                  <span className="toggle-description">Play sound for notifications</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.sounds}
                    onChange={() => handleNotificationChange('sounds')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Vibration</span>
                  <span className="toggle-description">Vibrate on new messages</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.vibration}
                    onChange={() => handleNotificationChange('vibration')}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-divider"></div>

              <h3>Quiet Hours</h3>
              
              <div className="quiet-hours">
                <div className="quiet-hours-toggle">
                  <span>Do Not Disturb</span>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="quiet-hours-time">
                  <select className="time-select">
                    <option>10:00 PM</option>
                    <option>11:00 PM</option>
                    <option>12:00 AM</option>
                  </select>
                  <span>to</span>
                  <select className="time-select">
                    <option>7:00 AM</option>
                    <option>8:00 AM</option>
                    <option>9:00 AM</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ==================== PRIVACY TAB ==================== */}
          {activeTab === 'privacy' && (
            <div className="settings-section">
              <h3>Privacy Settings</h3>
              
              <div className="settings-select-item">
                <span className="settings-label">Last Seen</span>
                <select 
                  className="settings-select"
                  value={privacy.lastSeen}
                  onChange={(e) => handlePrivacyChange('lastSeen', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="contacts">My Contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>

              <div className="settings-select-item">
                <span className="settings-label">Online Status</span>
                <select 
                  className="settings-select"
                  value={privacy.onlineStatus}
                  onChange={(e) => handlePrivacyChange('onlineStatus', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="contacts">My Contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>

              <div className="settings-select-item">
                <span className="settings-label">Profile Photo</span>
                <select 
                  className="settings-select"
                  value={privacy.profilePhoto}
                  onChange={(e) => handlePrivacyChange('profilePhoto', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="contacts">My Contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>

              <div className="settings-select-item">
                <span className="settings-label">Status</span>
                <select 
                  className="settings-select"
                  value={privacy.status}
                  onChange={(e) => handlePrivacyChange('status', e.target.value)}
                >
                  <option value="everyone">Everyone</option>
                  <option value="contacts">My Contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Read Receipts</span>
                  <span className="toggle-description">Let others know when you've read their messages</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={privacy.readReceipts}
                    onChange={() => handlePrivacyChange('readReceipts', !privacy.readReceipts)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-divider"></div>

              <h3>Blocked Contacts</h3>
              <div className="blocked-contacts">
                <p className="settings-empty-state">No blocked contacts</p>
                <button className="block-contact-button">Block New Contact</button>
              </div>

              <div className="settings-divider"></div>

              <h3>Advanced Privacy</h3>
              
              <button className="settings-action-button">
                <span>Fingerprint Lock</span>
                <span className="badge">Off</span>
              </button>
              
              <button className="settings-action-button">
                <span>Hide Sensitive Content</span>
                <span className="badge">On</span>
              </button>
              
              <button className="settings-action-button">
                <span>Disappearing Messages</span>
                <span>24 hours</span>
              </button>
            </div>
          )}

          {/* ==================== APPEARANCE TAB ==================== */}
          {activeTab === 'appearance' && (
            <div className="settings-section">
              <h3>Theme</h3>
              
              <div className="theme-grid">
                {['light', 'dark', 'warm', 'cool'].map(theme => (
                  <button
                    key={theme}
                    className={`theme-option-card ${currentTheme === theme ? 'active' : ''}`}
                    onClick={() => onThemeChange(theme)}
                  >
                    <div className={`theme-preview theme-preview-${theme}`}></div>
                    <span className="theme-name">{theme.charAt(0).toUpperCase() + theme.slice(1)}</span>
                    {currentTheme === theme && <span className="theme-check">✓</span>}
                  </button>
                ))}
              </div>

              <div className="settings-divider"></div>

              <h3>Font Size</h3>
              <div className="font-size-slider">
                <span style={{ fontSize: '12px' }}>A</span>
                <input 
                  type="range" 
                  min="12" 
                  max="20" 
                  value={appearance.fontSize}
                  onChange={(e) => handleAppearanceChange('fontSize', parseInt(e.target.value))}
                />
                <span style={{ fontSize: '18px' }}>A</span>
              </div>
              <div className="font-preview">
                Preview: This is how your messages will look
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Bold Thread Names</span>
                  <span className="toggle-description">Make thread names bold in list</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={appearance.boldThreadNames}
                    onChange={() => handleAppearanceChange('boldThreadNames', !appearance.boldThreadNames)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Message Previews</span>
                  <span className="toggle-description">Show message preview in thread list</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={appearance.showPreview}
                    onChange={() => handleAppearanceChange('showPreview', !appearance.showPreview)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          )}

          {/* ==================== STORAGE TAB ==================== */}
          {activeTab === 'storage' && (
            <div className="settings-section">
              <h3>Storage Usage</h3>
              
              <div className="storage-stats">
                <div className="storage-progress">
                  <div className="storage-progress-bar" style={{ width: `${(storage.used / storage.total) * 100}%` }}></div>
                </div>
                <div className="storage-details">
                  <span>Used: {storage.used} GB of {storage.total} GB</span>
                  <span>{Math.round((storage.used / storage.total) * 100)}%</span>
                </div>
              </div>

              <div className="storage-breakdown">
                <div className="storage-item">
                  <span>Messages</span>
                  <span>{storage.messages} MB</span>
                </div>
                <div className="storage-item">
                  <span>Photos</span>
                  <span>{storage.photos} GB</span>
                </div>
                <div className="storage-item">
                  <span>Videos</span>
                  <span>{storage.videos} MB</span>
                </div>
                <div className="storage-item">
                  <span>Voice Messages</span>
                  <span>{storage.voice} MB</span>
                </div>
                <div className="storage-item">
                  <span>Cache</span>
                  <span>{storage.cache} MB</span>
                </div>
              </div>

              <div className="settings-divider"></div>

              <h3>Storage Actions</h3>
              
              <button className="settings-action-button" onClick={handleClearCache}>
                <span>Clear Cache</span>
                <span>{storage.cache} MB</span>
              </button>
              
              <button className="settings-action-button">
                <span>Manage Downloads</span>
                <span>→</span>
              </button>
              
              <button className="settings-action-button">
                <span>Auto-Download Media</span>
                <span>Wi-Fi Only</span>
              </button>

              <div className="settings-divider"></div>

              <h3>Data Saver</h3>
              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Low Data Mode</span>
                  <span className="toggle-description">Reduce data usage for media</span>
                </div>
                <label className="toggle-switch">
                  <input type="checkbox" />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="password-modal" onClick={(e) => e.stopPropagation()}>
            <div className="password-modal-header">
              <h3>Change Password</h3>
              <button className="modal-close" onClick={() => setShowPasswordModal(false)}>✕</button>
            </div>
            
            <div className="password-modal-content">
              <div className="password-field">
                <label>Current Password</label>
                <input 
                  type="password" 
                  value={passwordData.current}
                  onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                  placeholder="Enter current password"
                />
              </div>

              <div className="password-field">
                <label>New Password</label>
                <input 
                  type="password" 
                  value={passwordData.new}
                  onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                  placeholder="Enter new password"
                />
              </div>

              <div className="password-field">
                <label>Confirm New Password</label>
                <input 
                  type="password" 
                  value={passwordData.confirm}
                  onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                  placeholder="Confirm new password"
                />
              </div>

              {passwordError && <div className="password-error">{passwordError}</div>}
              {passwordSuccess && <div className="password-success">{passwordSuccess}</div>}

              <div className="password-actions">
                <button className="password-cancel" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                <button className="password-save" onClick={handlePasswordChange}>Change Password</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SettingsModal;