// Имитационный сервер: плагин Vite, который перехватывает запросы /api/*
// и отвечает JSON из server/database.js.
import { today, getSlots, isFailingDate, TODAY_FAILS } from './database.js';

// Задержка ответа, мс. Имитирует сеть: пока она идёт, видно «Загрузка...».
// Поставьте 0, чтобы ответы приходили мгновенно.
export const DELAY_MS = 600;

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

// GET /api/booking/today → { day, month, year }
function handleToday(res) {
  if (TODAY_FAILS) {
    sendJson(res, 500, { error: 'Внутренняя ошибка сервера' });
    return;
  }
  sendJson(res, 200, today);
}

// GET /api/slots?day=&month=&year= → { date, slots }
function handleSlots(url, res) {
  const day = Number(url.searchParams.get('day'));
  const month = Number(url.searchParams.get('month'));
  const year = Number(url.searchParams.get('year'));

  const valid =
    Number.isInteger(day) && day >= 1 && day <= 31 &&
    Number.isInteger(month) && month >= 0 && month <= 11 &&
    Number.isInteger(year) && year >= 2000 && year <= 2100;

  if (!valid) {
    sendJson(res, 400, { error: 'Некорректная дата' });
    return;
  }
  if (isFailingDate(day, month, year)) {
    sendJson(res, 500, { error: 'Внутренняя ошибка сервера' });
    return;
  }

  sendJson(res, 200, { date: { day, month, year }, slots: getSlots(day, month) });
}

export function apiMiddleware(req, res, next) {
  if (!req.url || !req.url.startsWith('/api/')) {
    next();
    return;
  }

  const url = new URL(req.url, 'http://localhost');

  setTimeout(() => {
    if (req.method === 'GET' && url.pathname === '/api/booking/today') {
      handleToday(res);
    } else if (req.method === 'GET' && url.pathname === '/api/slots') {
      handleSlots(url, res);
    } else {
      sendJson(res, 404, { error: 'Не найдено' });
    }
  }, DELAY_MS);
}

export default function mockServer() {
  return {
    name: 'mock-server',
    configureServer(server) {
      server.middlewares.use(apiMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(apiMiddleware);
    },
  };
}
