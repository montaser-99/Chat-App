import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Message from "../models/Message.js";

let io;
const userSocketMap = {};

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Access token required"));

    try {
      const payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
      socket.userId = payload.id;
      next();
    } catch (err) {
      console.log("Socket auth failed:", err.message);
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    userSocketMap[userId] = socket.id;

    // Join personal room
    socket.join(userId);

    // Emit online users
    io.emit("onlineUsers", Object.keys(userSocketMap));

    // -------------------------
    // Group Rooms
    // -------------------------
    socket.on("joinGroupRoom", ({ groupId }) => {
      socket.join(groupId.toString());
    });

    socket.on("leaveGroupRoom", ({ groupId }) => {
      socket.leave(groupId.toString());
    });

    // -------------------------
    // Typing events
    // -------------------------
    socket.on("typing", ({ to }) => {
      io.to(to.toString()).emit("typing", { from: socket.userId });
    });

    socket.on("groupTyping", ({ groupId }) => {
      io.to(groupId.toString()).emit("groupTyping", {
        from: socket.userId,
        groupId: groupId.toString(),
      });
    });

    // -------------------------
    // Message Seen
    // -------------------------
    socket.on("messageSeen", async ({ messageId }) => {
      try {
        const msg = await Message.findByIdAndUpdate(
          messageId,
          { seen: true },
          { new: true }
        );
        if (msg?.senderId) {
          const senderSocketId = userSocketMap[msg.senderId.toString()];
          if (senderSocketId) io.to(senderSocketId).emit("messageSeen", msg);
        }
      } catch (err) {
        console.log("messageSeen error:", err.message);
      }
    });

    // -------------------------
    // Auto join user groups
    // -------------------------
    socket.on("joinGroups", (groupIds) => {
      groupIds.forEach((id) => socket.join(id.toString()));
    });

    // -------------------------
    // Disconnect
    // -------------------------
    socket.on("disconnect", () => {
      delete userSocketMap[userId];
      io.emit("onlineUsers", Object.keys(userSocketMap));
    });
  });

  return io;
};

export const getIO = () => io;
export const getUserSocketMap = () => userSocketMap;
