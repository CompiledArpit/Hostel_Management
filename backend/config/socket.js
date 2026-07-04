const socketIO = require('socket.io');

let io;
const activeUsers = new Map(); // Maps userId -> socketId

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: '*', // For development flexibility
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket Connected: ${socket.id}`);

    // Register user details on connection
    socket.on('register', (userId) => {
      activeUsers.set(userId, socket.id);
      console.log(`User ${userId} registered with socket ${socket.id}`);
    });

    // Handle join role room
    socket.on('join_role', (role) => {
      socket.join(role);
      console.log(`Socket ${socket.id} joined role room: ${role}`);
    });

    socket.on('disconnect', () => {
      // Find and remove disconnected socket
      for (const [userId, socketId] of activeUsers.entries()) {
        if (socketId === socket.id) {
          activeUsers.delete(userId);
          console.log(`User ${userId} unregistered`);
          break;
        }
      }
      console.log(`Socket Disconnected: ${socket.id}`);
    });
  });

  return io;
};

// Send real-time notification to a single user
const notifyUser = (userId, notification) => {
  if (io) {
    const socketId = activeUsers.get(userId.toString());
    if (socketId) {
      io.to(socketId).emit('notification', notification);
      console.log(`Notification sent directly to user ${userId}`);
    }
  }
};

// Send real-time notification to an entire role group (e.g. students, wardens, admins)
const notifyRole = (role, notification) => {
  if (io) {
    io.to(role).emit('notification', notification);
    console.log(`Notification broadcasted to role room: ${role}`);
  }
};

// Send system-wide emergency alert
const broadcastEmergency = (alert) => {
  if (io) {
    io.emit('emergency_alert', alert);
    console.log(`Emergency alert broadcasted globally!`);
  }
};

module.exports = {
  initSocket,
  notifyUser,
  notifyRole,
  broadcastEmergency
};
