import { Server } from "socket.io";

export const initSockets = (io: Server) => {
  io.on("connection", (socket) => {
    socket.on("subscribe", ({ coinId }) => {
      if (!coinId) return;
      socket.join(`coin:${coinId}`);
    });
    socket.on("user-room", ({ userId }) => {
      if (!userId) return;
      socket.join(`user:${userId}`);
    });
  });
};
