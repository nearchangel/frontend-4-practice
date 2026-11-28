// Клиент запросов к серверу. Каждая функция возвращает Promise
// и бросает Error с понятным текстом, если что-то пошло не так.

async function request(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    // fetch бросает исключение, только когда до сервера вообще не достучались
    throw new Error('Не удалось связаться с сервером. Проверьте соединение.');
  }

  // 404/500 — это НЕ исключение: нужно самим проверить response.ok
  if (!response.ok) {
    throw new Error(`Ошибка сервера (${response.status}). Попробуйте позже.`);
  }

  return response.json();
}

/** «Сегодня» с сервера → объект Date */
export async function fetchToday() {
  const data = await request('/api/booking/today');
  return new Date(data.year, data.month, data.day);
}

/** Слоты на дату → { date: Date, slots: [{ time, available }] } */
export async function fetchSlots(date) {
  const params = new URLSearchParams({
    day: date.getDate(),
    month: date.getMonth(), // 0-индексный
    year: date.getFullYear(),
  });
  const data = await request(`/api/slots?${params}`);

  return {
    date: new Date(data.date.year, data.date.month, data.date.day),
    slots: data.slots,
  };
}
