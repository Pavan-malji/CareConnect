import { io } from 'socket.io-client';

let socketInstance = null;
let activeToken = null;

const resolveSocketUrl = () => {
  return (
    import.meta.env.VITE_SOCKET_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:5000'
  );
};

export const getSocket = (token) => {
  if (!token) return null;

  if (socketInstance && activeToken === token) {
    return socketInstance;
  }

  if (socketInstance) {
    socketInstance.disconnect();
  }

  activeToken = token;
  socketInstance = io(resolveSocketUrl(), {
    auth: { token },
    transports: ['websocket', 'polling'],
  });

  return socketInstance;
};

export const closeSocket = () => {
  if (!socketInstance) return;

  socketInstance.disconnect();
  socketInstance = null;
  activeToken = null;
};
