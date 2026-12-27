import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (serverUrl: string = '') => {
  if (socket) {
    return socket;
  }

  const url = serverUrl || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

  socket = io(url, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Socket.IO connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket.IO disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket.IO connection error:', error);
  });

  socket.on('new-order', (order) => {
    console.log('New order received via Socket.IO:', order);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('newOrderPlaced', { detail: order }));
    }
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
