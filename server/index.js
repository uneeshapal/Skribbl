import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const rooms = {};

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("create_room", (data) => {
    const roomCode = Math.floor(
      1000 + Math.random() * 9000
    ).toString();

    socket.join(roomCode);

    rooms[roomCode] = [
      {
        playerName: data.playerName,
      },
    ];

    socket.emit("room_created", {
      roomCode,
      players: rooms[roomCode],
    });
  });

  socket.on("join_room", (data) => {
    if (!rooms[data.roomCode]) {
      socket.emit("error_message", "Room not found");
      return;
    }

    socket.join(data.roomCode);

    rooms[data.roomCode].push({
      playerName: data.playerName,
    });

    io.to(data.roomCode).emit(
      "player_joined",
      rooms[data.roomCode]
    );
  });

  socket.on("start_game", (data) => {
    console.log("START GAME:", data.roomCode);

    io.to(data.roomCode).emit("game_started");
  });

  // Drawing
  socket.on("draw_move", (data) => {
    socket
      .to(data.roomCode)
      .emit("draw_data", data);
  });

  // Chat / Guess
  socket.on("guess", (data) => {
    io.to(data.roomCode).emit(
      "chat_message",
      data.guess
    );
  });

  socket.on("disconnect", () => {
    console.log(
      "Disconnected:",
      socket.id
    );
  });
});

server.listen(5000, () => {
  console.log("Server running on 5000");
});