import { useState, useEffect, useRef } from "react";
import { searchKeyword, downloadPage } from "./api/api";

function App() {
  const [keyword, setKeyword] = useState("");
  const [urls, setUrls] = useState([]);
  const [searchError, setSearchError] = useState("");

  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  const [currentContent, setCurrentContent] = useState("");
  const [currentUrl, setCurrentUrl] = useState("");
  const [downloadError, setDownloadError] = useState("");

  const [savedPages, setSavedPages] = useState([]);

  const wsRef = useRef(null);

  // При загрузке страницы подключаемся к WebSocket
  // и подгружаем список сохраненных страниц из LocalStorage
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3001");
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket подключен");
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "progress") {
        setProgress(data.progress);
        setProgressMessage(data.message);
      }
    };

    ws.onerror = (error) => {
      console.log("Ошибка WebSocket:", error);
    };

    loadSavedPagesFromStorage();

    return () => {
      ws.close();
    };
  }, []);

  // Загружаем список сохраненных страниц из LocalStorage
  function loadSavedPagesFromStorage() {
    const saved = localStorage.getItem("savedPages");
    if (saved) {
      setSavedPages(JSON.parse(saved));
    }
  }

  // Поиск ссылок по ключевому слову
  async function handleSearch() {
    setSearchError("");
    setUrls([]);

    if (!keyword.trim()) {
      setSearchError("Введите ключевое слово");
      return;
    }

    try {
      const result = await searchKeyword(keyword);
      setUrls(result.urls);
    } catch (error) {
      setSearchError(error.message);
    }
  }

  // Скачивание страницы по выбранному url
  async function handleDownload(url) {
    setDownloadError("");
    setCurrentContent("");
    setCurrentUrl(url);
    setIsDownloading(true);
    setProgress(0);
    setProgressMessage("");

    try {
      const result = await downloadPage(url);
      setCurrentContent(result.content);
      saveToLocalStorage(url, result.content);
    } catch (error) {
      setDownloadError(error.message);
    } finally {
      setIsDownloading(false);
    }
  }

  // Сохраняем скачанный контент в LocalStorage
  function saveToLocalStorage(url, content) {
    const saved = localStorage.getItem("savedPages");
    const savedList = saved ? JSON.parse(saved) : [];

    const newEntry = {
      url: url,
      content: content,
      date: new Date().toLocaleString()
    };

    // Убираем старую запись с таким же url, если она была
    const filteredList = savedList.filter((item) => item.url !== url);
    const updatedList = [newEntry, ...filteredList];

    localStorage.setItem("savedPages", JSON.stringify(updatedList));
    setSavedPages(updatedList);
  }

  // Открыть ранее сохраненную страницу
  function openSavedPage(item) {
    setCurrentUrl(item.url);
    setCurrentContent(item.content);
    setDownloadError("");
  }

  // Удалить сохраненную страницу из списка
  function deleteSavedPage(url) {
    const updatedList = savedPages.filter((item) => item.url !== url);
    localStorage.setItem("savedPages", JSON.stringify(updatedList));
    setSavedPages(updatedList);
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>Поиск и скачивание страниц</h1>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Введите ключевое слово (например, react)"
          style={{ padding: "8px", width: "300px", marginRight: "10px" }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
        />
        <button onClick={handleSearch} style={{ padding: "8px 16px" }}>
          Найти
        </button>
      </div>

      {searchError && <p style={{ color: "red" }}>{searchError}</p>}

      {urls.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <h3>Найденные ссылки:</h3>
          <ul>
            {urls.map((url) => (
              <li key={url} style={{ marginBottom: "5px" }}>
                <span>{url}</span>
                <button
                  onClick={() => handleDownload(url)}
                  style={{ marginLeft: "10px", padding: "4px 10px" }}
                  disabled={isDownloading}
                >
                  Скачать
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isDownloading && (
        <div style={{ marginBottom: "20px" }}>
          <p>{progressMessage}</p>
          <div style={{ width: "100%", backgroundColor: "#eee", borderRadius: "4px" }}>
            <div
              style={{
                width: progress + "%",
                backgroundColor: "#4caf50",
                height: "20px",
                borderRadius: "4px",
                transition: "width 0.3s"
              }}
            ></div>
          </div>
          <p>{progress}%</p>
        </div>
      )}

      {downloadError && <p style={{ color: "red" }}>{downloadError}</p>}

      {currentContent && !isDownloading && (
        <div style={{ marginBottom: "20px" }}>
          <h3>Содержимое страницы: {currentUrl}</h3>
          <textarea
            readOnly
            value={currentContent}
            style={{ width: "100%", height: "200px" }}
          ></textarea>
        </div>
      )}

      <div>
        <h3>Сохраненные страницы</h3>
        {savedPages.length === 0 && <p>Пока нет сохраненных страниц</p>}
        <ul>
          {savedPages.map((item) => (
            <li key={item.url} style={{ marginBottom: "8px" }}>
              <span>{item.url}</span>
              <span style={{ color: "gray", marginLeft: "10px" }}>({item.date})</span>
              <button
                onClick={() => openSavedPage(item)}
                style={{ marginLeft: "10px", padding: "4px 10px" }}
              >
                Открыть
              </button>
              <button
                onClick={() => deleteSavedPage(item.url)}
                style={{ marginLeft: "5px", padding: "4px 10px" }}
              >
                Удалить
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
