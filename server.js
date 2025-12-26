const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

const PASSWORD = "1234";
const OWNER = "Khursid";   // 👈 CHANGE THIS TO YOUR NAME

let users = {};
let messages = []; // 🔹 message history

app.use(express.static("public"));
app.use(express.json());

app.post("/login", (req, res) => {
  res.json({ success: req.body.password === PASSWORD });
});

io.on("connection", socket => {

  socket.on("join", username => {

    // allow only owner + 1 user
    const onlineUsers = Object.keys(users);

    if (
      username !== OWNER &&
      onlineUsers.length >= 2
    ) {
      socket.emit("blocked");
      socket.disconnect();
      return;
    }

    socket.username = username;
    users[socket.id] = username;

    io.emit("status", {
      type: "online",
      name: username
    });

    // send old messages
    socket.emit("history", messages);
  });

  socket.on("sendMessage", data => {
    messages.push(data);          // ✅ save message
    io.emit("receiveMessage", data);
  });

  socket.on("disconnect", () => {
    const name = users[socket.id];
    delete users[socket.id];

    if (name) {
      io.emit("status", {
        type: "offline",
        name
      });
    }
  });
});

const PORT = process.env.PORT || 3000;

http.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});

