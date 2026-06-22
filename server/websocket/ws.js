// Модуль для работы с WebSocket.
// Тут просто храним список подключенных клиентов
// и даем функцию для отправки прогресса всем клиентам.

const WebSocket = require("ws");

let wss = null;

// Инициализация WebSocket сервера. Вызывается один раз из server.js
function initWebSocket(server) {
  wss = new WebSocket.Server({ server });

  wss.on("connection", (ws) => {
    console.log("Новый клиент подключился по WebSocket");

    ws.on("close", () => {
      console.log("Клиент отключился от WebSocket");
    });
  });

  console.log("WebSocket сервер запущен");
}

// Отправка прогресса всем подключенным клиентам.
// progress - число от 0 до 100
function sendProgress(progress, message) {
  if (!wss) {
    console.log("WebSocket сервер еще не инициализирован");
    return;
  }

  const data = JSON.stringify({
    type: "progress",
    progress: progress,
    message: message || ""
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

module.exports = {
  initWebSocket,
  sendProgress
};
