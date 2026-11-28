import { MONTHS_GENITIVE, formatShortDate } from '../../data/date.js';
import { hasFreeSlots } from '../../data/slots.js';

// Пустое состояние: на выбранный день свободных слотов нет
function EmptyState({ selectedDay }) {
  const label = `${selectedDay.getDate()} ${MONTHS_GENITIVE[selectedDay.getMonth()]}`;

  return (
    <div className="times__empty">
      <div className="times__empty-icon" aria-hidden="true">×</div>
      <p className="times__empty-title">На {label} свободных слотов нет</p>
      <p className="times__empty-text">Всё время в этот день занято. Выберите другой день.</p>
    </div>
  );
}

export default function TimeSlots({
  selectedDay,
  slots,
  loading,
  error,
  selectedTime,
  onTimeClick,
  onRetry,
}) {
  let content;

  if (loading) {
    content = <p className="times__status">Загрузка слотов...</p>;
  } else if (error) {
    content = (
      <div className="times__status times__status--error" role="alert">
        <p>{error}</p>
        <button className="btn btn--secondary times__retry" type="button" onClick={onRetry}>
          Повторить
        </button>
      </div>
    );
  } else if (!hasFreeSlots(slots)) {
    content = <EmptyState selectedDay={selectedDay} />;
  } else {
    content = (
      <div className="times__grid">
        {slots.map((slot) => {
          if (!slot.available) {
            return (
              <button key={slot.time} className="slot slot--busy" type="button" disabled>
                <span className="slot__time">{slot.time}</span>
                <span className="slot__note">Занято</span>
              </button>
            );
          }

          const isSelected = slot.time === selectedTime;
          return (
            <button
              key={slot.time}
              className={isSelected ? 'slot slot--free slot--selected' : 'slot slot--free'}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onTimeClick(slot.time)}
            >
              {slot.time}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <section className="card times" aria-labelledby="times-title">
      <h2 className="times__title" id="times-title">Доступное время</h2>
      <p className="times__date">{formatShortDate(selectedDay)}</p>
      {content}
    </section>
  );
}
