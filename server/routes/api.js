// Роуты для API.
// Тут два основных эндпоинта:
// 1. GET /api/search?keyword=react - вернуть список url по ключевому слову
// 2. POST /api/download - скачать содержимое страницы по url

const express = require("express");
const router = express.Router();
const https = require("https");
const http = require("http");
const keywords = require("../data/keywords");
const { sendProgress } = require("../websocket/ws");

// Простая функция для скачивания страницы по url.
// Используем встроенные модули http/https вместо сторонних библиотек.
function fetchPage(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith("https") ? https : http;

    const request = client.get(url, (response) => {
      // Если сервер ответил ошибкой, считаем это ошибкой скачивания
      // (для тестового задания этого достаточно, без обработки редиректов)
      if (response.statusCode >= 400) {
        reject(new Error("Сервер ответил с кодом " + response.statusCode));
        return;
      }

      let data = "";

      response.on("data", (chunk) => {
        data += chunk;
      });

      response.on("end", () => {
        resolve(data);
      });
    });

    request.on("error", (error) => {
      reject(error);
    });

    request.setTimeout(10000, () => {
      request.destroy();
      reject(new Error("Превышено время ожидания ответа от сервера"));
    });
  });
}

// Поиск ссылок по ключевому слову
router.get("/search", (req, res) => {
  const keyword = req.query.keyword;

  if (!keyword) {
    return res.status(400).json({ error: "Не передано ключевое слово" });
  }

  const lowerKeyword = keyword.toLowerCase().trim();
  const urls = keywords[lowerKeyword];

  if (!urls) {
    return res.status(404).json({ error: "По этому слову ничего не найдено" });
  }

  res.json({ keyword: lowerKeyword, urls: urls });
});

// Скачивание содержимого страницы с отправкой прогресса через WebSocket
router.post("/download", async (req, res) => {
  const url = req.body.url;

  if (!url) {
    return res.status(400).json({ error: "Не передан url" });
  }

  try {
    sendProgress(0, "Начинаем скачивание...");

    // Скачивание html страницы целиком происходит быстро,
    // поэтому просто эмулируем несколько шагов прогресса для наглядности
    sendProgress(30, "Отправляем запрос на сервер...");

    const htmlContent = await fetchPage(url);

    sendProgress(70, "Страница получена, обрабатываем...");
    sendProgress(100, "Готово");

    res.json({
      url: url,
      content: htmlContent,
      length: htmlContent.length
    });
  } catch (error) {
    console.log("Ошибка при скачивании страницы:", error.message);
    sendProgress(0, "Ошибка при скачивании");
    res.status(500).json({ error: "Не удалось скачать страницу: " + error.message });
  }
});

module.exports = router;
