import React, { useState } from 'react';
import './BackupModal.css';

function BackupModal({ isOpen, onClose, threads, user }) {
  const [activeTab, setActiveTab] = useState('backup');
  const [backupEnabled, setBackupEnabled] = useState(true);
  const [lastBackup, setLastBackup] = useState('Today at 2:30 AM');
  const [backupSize, setBackupSize] = useState('245 MB');
  const [backupFrequency, setBackupFrequency] = useState('daily');
  const [includeMedia, setIncludeMedia] = useState(true);
  const [backupProgress, setBackupProgress] = useState(0);
  const [isBackingUp, setIsBackingUp] = useState(false);
  
  // Local notifications state
  const [notifications] = useState({
    messages: true,
    digests: true,
    status: false,
    sounds: true,
    vibration: true
  });

  if (!isOpen) return null;

  const handleBackupNow = () => {
    setIsBackingUp(true);
    setBackupProgress(0);
    
    // Simulate backup progress
    const interval = setInterval(() => {
      setBackupProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsBackingUp(false);
          setLastBackup('Just now');
          
          // Show success toast
          const toast = document.createElement('div');
          toast.className = 'backup-toast';
          toast.textContent = '✅ Backup completed successfully';
          document.body.appendChild(toast);
          setTimeout(() => toast.remove(), 3000);
          
          return 0;
        }
        return prev + 10;
      });
    }, 300);
  };

  const handleRestore = () => {
    alert('Restore process would start. This would download your last backup to this device.');
  };

  const performBackup = () => {
    if (!threads || !user) {
      alert('No data to backup');
      return;
    }
    
    // Prepare backup data
    const backupData = {
      threads: threads,
      user: user,
      settings: {
        theme: localStorage.getItem('theme'),
        notifications: notifications
      },
      timestamp: new Date().toISOString()
    };

    console.log('Backup data ready:', backupData);
    alert('Backup data prepared. In production, this would upload to cloud.');
    handleBackupNow();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="backup-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Backup & Restore</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-tabs">
          <button 
            className={`modal-tab ${activeTab === 'backup' ? 'active' : ''}`}
            onClick={() => setActiveTab('backup')}
          >
            Backup
          </button>
          <button 
            className={`modal-tab ${activeTab === 'restore' ? 'active' : ''}`}
            onClick={() => setActiveTab('restore')}
          >
            Restore
          </button>
          <button 
            className={`modal-tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>

        <div className="modal-content">
          {activeTab === 'backup' && (
            <div className="backup-section">
              <div className="backup-status-card">
                <div className="status-icon">💾</div>
                <div className="status-info">
                  <h3>Auto Backup {backupEnabled ? 'Enabled' : 'Disabled'}</h3>
                  <p>Last backup: {lastBackup}</p>
                  <p>Backup size: {backupSize}</p>
                </div>
              </div>

              {isBackingUp ? (
                <div className="backup-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${backupProgress}%` }}></div>
                  </div>
                  <p>Backing up... {backupProgress}%</p>
                </div>
              ) : (
                <button className="backup-now-button" onClick={performBackup}>
                  Backup Now
                </button>
              )}

              <div className="backup-info">
                <h4>What's included in backup:</h4>
                <ul>
                  <li>✓ All messages and threads</li>
                  <li>✓ Photos and videos (if selected)</li>
                  <li>✓ Voice messages</li>
                  <li>✓ Account settings and preferences</li>
                  <li>✓ Contact list</li>
                </ul>
                <p className="backup-note">
                  Backups are end-to-end encrypted. Your passphrase is required to restore.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'restore' && (
            <div className="restore-section">
              <div className="backup-list">
                <h3>Available Backups</h3>
                
                <div className="backup-item">
                  <div className="backup-item-info">
                    <div className="backup-date">Today, 2:30 AM</div>
                    <div className="backup-details">245 MB • Includes media</div>
                  </div>
                  <button className="restore-button" onClick={handleRestore}>Restore</button>
                </div>

                <div className="backup-item">
                  <div className="backup-item-info">
                    <div className="backup-date">Yesterday, 2:30 AM</div>
                    <div className="backup-details">238 MB • Includes media</div>
                  </div>
                  <button className="restore-button" onClick={handleRestore}>Restore</button>
                </div>

                <div className="backup-item">
                  <div className="backup-item-info">
                    <div className="backup-date">Dec 15, 2024</div>
                    <div className="backup-details">210 MB • Includes media</div>
                  </div>
                  <button className="restore-button" onClick={handleRestore}>Restore</button>
                </div>
              </div>

              <div className="restore-warning">
                <p>⚠️ Restoring will replace all current data on this device with the selected backup.</p>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="backup-settings">
              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Auto Backup</span>
                  <span className="toggle-description">Automatically backup your data</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={backupEnabled}
                    onChange={() => setBackupEnabled(!backupEnabled)}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-select-item">
                <span className="settings-label">Backup Frequency</span>
                <select 
                  className="settings-select"
                  value={backupFrequency}
                  onChange={(e) => setBackupFrequency(e.target.value)}
                  disabled={!backupEnabled}
                >
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>

              <div className="settings-toggle-item">
                <div className="toggle-info">
                  <span className="toggle-label">Include Media</span>
                  <span className="toggle-description">Back up photos and videos</span>
                </div>
                <label className="toggle-switch">
                  <input 
                    type="checkbox" 
                    checked={includeMedia}
                    onChange={() => setIncludeMedia(!includeMedia)}
                    disabled={!backupEnabled}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>

              <div className="settings-divider"></div>

              <h3>Backup Location</h3>
              
              <div className="backup-location">
                <div className="location-option selected">
                  <span className="location-icon">☁️</span>
                  <div className="location-info">
                    <span className="location-name">Thread Cloud</span>
                    <span className="location-details">Encrypted, 5 GB free</span>
                  </div>
                  <span className="location-check">✓</span>
                </div>

                <div className="location-option">
                  <span className="location-icon">📱</span>
                  <div className="location-info">
                    <span className="location-name">Local Storage</span>
                    <span className="location-details">Save to device</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BackupModal;