// Главный файл сервера.
// Тут собираем express приложение, подключаем роуты и WebSocket.

const express = require("express");
const cors = require("cors");
const http = require("http");

const apiRoutes = require("./routes/api");
const { initWebSocket } = require("./websocket/ws");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use("/api", apiRoutes);

// Создаем обычный http сервер, чтобы на него же можно было
// "повесить" WebSocket сервер
const server = http.createServer(app);

initWebSocket(server);

server.listen(PORT, () => {
  console.log("Сервер запущен на http://localhost:" + PORT);
});
