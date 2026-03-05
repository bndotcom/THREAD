import React, { useState, useRef } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import './LinkDevicesModal.css';

function LinkDevicesModal({ isOpen, onClose }) {
  const [scanning, setScanning] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [scannedCode, setScannedCode] = useState(null);
  const [linking, setLinking] = useState(false);
  const [linkedSuccess, setLinkedSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const videoRef = useRef(null);
  const codeReader = useRef(new BrowserMultiFormatReader());

  if (!isOpen) return null;

  const startCamera = async () => {
    setScanning(true);
    setPermissionDenied(false);
    setError('');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        scanQRCode();
      }
    } catch (err) {
      console.error('Camera error:', err);
      setPermissionDenied(true);
      setScanning(false);
    }
  };

  const scanQRCode = () => {
    if (!videoRef.current) return;

    codeReader.current.decodeFromVideoElement(videoRef.current, (result, error) => {
      if (result) {
        // Found a QR code
        setScannedCode(result.getText());
        stopCamera();
        setLinking(true);
        
        // Simulate linking process
        setTimeout(() => {
          setLinking(false);
          setLinkedSuccess(true);
          
          // Auto close after success
          setTimeout(() => {
            setLinkedSuccess(false);
            setScannedCode(null);
            onClose();
          }, 2000);
        }, 1500);
      }
      
      if (error) {
        // No QR code found yet - keep scanning
        console.log('Scanning...');
      }
    });
  };

  const stopCamera = () => {
    if (codeReader.current) {
      codeReader.current.reset();
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  };

  const handleClose = () => {
    stopCamera();
    setScanning(false);
    setScannedCode(null);
    setLinking(false);
    setLinkedSuccess(false);
    setError('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="link-devices-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Link New Device</h2>
          <button className="modal-close" onClick={handleClose}>✕</button>
        </div>

        <div className="modal-content">
          {!scanning && !scannedCode && !linking && !linkedSuccess && (
            <div className="link-start-screen">
              <div className="camera-icon-large">📷</div>
              <h3>Scan QR Code</h3>
              <p>Open Thread on your other device and scan the QR code shown there</p>
              
              <button className="start-camera-button" onClick={startCamera}>
                Open Camera
              </button>
              
              <div className="link-instructions">
                <h4>How to link a device:</h4>
                <ol>
                  <li>On your other device, open Thread</li>
                  <li>Go to Settings → Link New Device</li>
                  <li>A QR code will appear on that device</li>
                  <li>Scan it with this camera</li>
                </ol>
              </div>
            </div>
          )}

          {permissionDenied && (
            <div className="permission-denied">
              <div className="error-icon">⚠️</div>
              <h3>Camera Access Denied</h3>
              <p>Please allow camera access to scan QR codes</p>
              <button className="try-again-button" onClick={startCamera}>
                Try Again
              </button>
            </div>
          )}

          {error && (
            <div className="error-message">
              <p>{error}</p>
              <button className="try-again-button" onClick={startCamera}>
                Try Again
              </button>
            </div>
          )}

          {scanning && (
            <div className="camera-container">
              <div className="camera-view">
                <video 
                  ref={videoRef} 
                  className="camera-feed"
                  playsInline
                />
                <div className="scan-overlay">
                  <div className="scan-frame"></div>
                  <div className="scan-line"></div>
                </div>
                <div className="scan-instructions">
                  Position the QR code within the frame
                </div>
              </div>
              <button className="cancel-scan-button" onClick={stopCamera}>
                Cancel
              </button>
            </div>
          )}

          {linking && (
            <div className="linking-status">
              <div className="spinner-large"></div>
              <h3>Linking Device...</h3>
              <p>Please wait while we establish secure connection</p>
            </div>
          )}

          {linkedSuccess && (
            <div className="success-status">
              <div className="success-icon">✓</div>
              <h3>Device Linked Successfully!</h3>
              <p>Your new device is now connected</p>
            </div>
          )}

          {/* Show linked devices summary at bottom */}
          <div className="linked-devices-summary">
            <h4>Your Linked Devices</h4>
            <div className="device-item">
              <div className="device-icon">📱</div>
              <div className="device-info">
                <div className="device-name">iPhone 14 Pro</div>
                <div className="device-last-active">Current device</div>
              </div>
              <span className="device-check">✓</span>
            </div>
            <div className="device-item">
              <div className="device-icon">💻</div>
              <div className="device-info">
                <div className="device-name">MacBook Pro</div>
                <div className="device-last-active">Last active: 2h ago</div>
              </div>
            </div>
            <div className="device-item">
              <div className="device-icon">📲</div>
              <div className="device-info">
                <div className="device-name">iPad Air</div>
                <div className="device-last-active">Last active: Yesterday</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LinkDevicesModal;