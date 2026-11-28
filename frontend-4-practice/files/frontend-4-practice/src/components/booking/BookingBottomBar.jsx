import { MONTHS_GENITIVE, formatFullDate } from '../../data/date.js';
import { hasFreeSlots } from '../../data/slots.js';

// Собирает подпись нижней панели
function getSummaryText(selectedDay, selectedTime, slots) {
  if (selectedDay === null) return 'Выберите день';

  if (selectedTime !== null) {
    return `${formatFullDate(selectedDay)} • ${selectedTime}`;
  }
  // slots === null: слоты ещё грузятся или не загрузились
  if (slots !== null && !hasFreeSlots(slots)) {
    return `${selectedDay.getDate()} ${MONTHS_GENITIVE[selectedDay.getMonth()]} • нет свободного времени`;
  }
  return `${formatFullDate(selectedDay)} • выберите время`;
}

export default function BookingBottomBar({ selectedDay, selectedTime, slots, onNext }) {
  return (
    <div className="summary">
      <div className="summary__info">
        <span className="summary__label">Вы выбрали</span>
        <strong className="summary__value">{getSummaryText(selectedDay, selectedTime, slots)}</strong>
      </div>
      <div className="summary__actions">
        <a className="btn btn--secondary" href="#">Назад</a>
        <button
          className="btn btn--primary"
          type="button"
          disabled={selectedTime === null}
          onClick={onNext}
        >
          Далее →
        </button>
      </div>
    </div>
  );
}
