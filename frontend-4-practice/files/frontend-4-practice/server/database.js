// «База данных» имитационного сервера.
// Слот — это { time, available }: available === true значит время свободно.

// «Сегодня» на сервере. Месяц 0-индексный: 11 — декабрь.
export const today = { day: 1, month: 11, year: 2026 };

// Два набора слотов. Какой из них отдать, зависит от даты (см. getSlots).
export const slotsSetA = [
  { time: '10:00', available: true },
  { time: '11:00', available: false },
  { time: '12:00', available: true },
  { time: '13:00', available: false },
  { time: '14:00', available: true },
  { time: '15:00', available: true },
  { time: '16:00', available: true },
  { time: '17:00', available: true },
];

export const slotsSetB = [
  { time: '10:00', available: false },
  { time: '11:00', available: true },
  { time: '12:00', available: true },
  { time: '13:00', available: true },
  { time: '14:00', available: false },
  { time: '15:00', available: true },
  { time: '16:00', available: false },
  { time: '17:00', available: true },
];

// Для проверки сценария «ошибка сервера»:
// запрос слотов на эти даты вернёт 500.
export const FAILING_DATES = [{ day: 23, month: 11, year: 2026 }];

// Поставьте true, чтобы /api/booking/today вернул 500
// и вы увидели сообщение об ошибке при открытии страницы.
export const TODAY_FAILS = false;

export function isFailingDate(day, month, year) {
  return FAILING_DATES.some((d) => d.day === day && d.month === month && d.year === year);
}

/** Слоты на дату. Дни, где число даёт остаток 4 при делении на 9, полностью заняты. */
export function getSlots(day, month) {
  if (day % 9 === 4) {
    return slotsSetA.map((slot) => ({ time: slot.time, available: false }));
  }
  const set = (day + month) % 2 === 0 ? slotsSetA : slotsSetB;
  return set.map((slot) => ({ ...slot }));
}
