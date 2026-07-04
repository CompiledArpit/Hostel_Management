import React, { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [emergency, setEmergency] = useState(null);
  const [activeToast, setActiveToast] = useState(null);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Connect to websocket gateway
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Register user details and join role-based alert channels
    newSocket.emit('register', user.id);
    newSocket.emit('join_role', user.role);

    // Event listener: Generic in-app notification
    newSocket.on('notification', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      showToast(notif.title, notif.message, notif.type);
    });

    // Event listener: Critical emergency broadcast
    newSocket.on('emergency_alert', (alert) => {
      setEmergency(alert);
      setNotifications((prev) => [alert, ...prev]);
      showToast(`🔴 EMERGENCY: ${alert.title}`, alert.message, 'Emergency');
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const showToast = (title, message, type = 'Alert') => {
    setActiveToast({ id: Date.now(), title, message, type });
    // Auto dismiss after 6 seconds
    setTimeout(() => {
      setActiveToast(null);
    }, 6000);
  };

  const dismissEmergency = () => {
    setEmergency(null);
  };

  return (
    <SocketContext.Provider value={{
      socket,
      notifications,
      setNotifications,
      emergency,
      dismissEmergency,
      activeToast,
      setActiveToast,
      showToast
    }}>
      {children}
    </SocketContext.Provider>
  );
};
