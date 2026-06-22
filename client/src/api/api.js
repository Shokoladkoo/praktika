// Простые функции для общения с backend.
// Никаких сложных библиотек, обычный fetch.

const API_URL = "http://localhost:3001/api";

// Поиск ссылок по ключевому слову
export async function searchKeyword(keyword) {
  const response = await fetch(API_URL + "/search?keyword=" + encodeURIComponent(keyword));

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Ошибка при поиске");
  }

  const data = await response.json();
  return data;
}

// Скачивание содержимого страницы по url
export async function downloadPage(url) {
  const response = await fetch(API_URL + "/download", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ url: url })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Ошибка при скачивании");
  }

  const data = await response.json();
  return data;
}
