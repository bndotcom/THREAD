// src/services/socket.js
import { io } from 'socket.io-client';

// Change URL to your backend server when ready
const SOCKET_URL = 'http://localhost:4000';

class SocketService {
  constructor() {
    this.socket = null;
  }

  connect(userId) {
    this.socket = io(SOCKET_URL, {
      query: { userId },
      transports: ['websocket'],
      autoConnect: false
    });
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  sendMessage(data) {
    if (this.socket) {
      this.socket.emit('send-message', data);
    }
  }

  onNewMessage(callback) {
    if (this.socket) {
      this.socket.on('new-message', callback);
    }
  }

  onUserTyping(callback) {
    if (this.socket) {
      this.socket.on('user-typing', callback);
    }
  }

  emitTyping(data) {
    if (this.socket) {
      this.socket.emit('typing', data);
    }
  }

  markAsRead(messageId, threadId) {
    if (this.socket) {
      this.socket.emit('mark-read', { messageId, threadId });
    }
  }
}

const socketService = new SocketService();
export default socketService;