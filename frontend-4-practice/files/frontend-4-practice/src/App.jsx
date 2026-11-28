import { useEffect, useState } from 'react';
import Header from './components/layout/Header.jsx';
import Steps from './components/layout/Steps.jsx';
import Footer from './components/layout/Footer.jsx';
import Calendar from './components/booking/Calendar.jsx';
import TimeSlots from './components/booking/TimeSlots.jsx';
import BookingBottomBar from './components/booking/BookingBottomBar.jsx';
import { compareDates, formatFullDate, getFirstSelectableDate } from './data/date.js';
import { fetchSlots, fetchToday } from './api.js';

export default function App() {
  // ---- «Сегодня» (приходит с сервера) ----
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState(null);

  // ---- Выбор пользователя ----
  const [currentMonth, setCurrentMonth] = useState(0);
  const [currentYear, setCurrentYear] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);

  // ---- Слоты выбранного дня (приходят с сервера) ----
  const [slots, setSlots] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [slotsError, setSlotsError] = useState(null);
  const [slotsAttempt, setSlotsAttempt] = useState(0); // растёт по кнопке «Повторить»

  // Запрос 1: «сегодня». Один раз при открытии страницы ([]).
  useEffect(() => {
    let ignore = false; // станет true, если компонент размонтировали (или эффект перезапущен)

    fetchToday()
      .then((date) => {
        if (ignore) return;
        // День по умолчанию: сегодня, а если выходной — ближайший рабочий
        const firstDay = getFirstSelectableDate(date);
        setToday(date);
        setCurrentMonth(firstDay.getMonth());
        setCurrentYear(firstDay.getFullYear());
        setSelectedDay(firstDay);
        setTodayLoading(false);
      })
      .catch((error) => {
        if (ignore) return;
        setTodayError(error.message);
        setTodayLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Запрос 2: слоты. Срабатывает, когда стал известен день и при каждой смене дня.
  useEffect(() => {
    if (selectedDay === null) return;

    let ignore = false;

    fetchSlots(selectedDay)
      .then((data) => {
        // Защита от гонок: игнорируем ответ, если он не на тот день, который выбран сейчас
        if (ignore || compareDates(data.date, selectedDay) !== 0) return;
        setSlots(data.slots);
        setSlotsLoading(false);
      })
      .catch((error) => {
        if (ignore) return;
        setSlotsError(error.message);
        setSlotsLoading(false);
      });

    // Cleanup: при смене дня ответ на прошлый запрос уже не нужен
    return () => {
      ignore = true;
    };
  }, [selectedDay, slotsAttempt]);

  // В прошлое листать нельзя: на текущем месяце «назад» отключено
  const canGoPrev =
    today !== null &&
    currentYear * 12 + currentMonth > today.getFullYear() * 12 + today.getMonth();

  // Начинаем загрузку слотов: сбрасываем прошлые слоты и ошибку
  function startSlotsLoading() {
    setSlots(null);
    setSlotsError(null);
    setSlotsLoading(true);
  }

  // Клик по дню: меняем дату, СБРАСЫВАЕМ время, показываем «Загрузка слотов...»
  function handleDayClick(date) {
    if (compareDates(date, selectedDay) === 0) return; // тот же день — повторный запрос не нужен
    setSelectedDay(date);
    setSelectedTime(null);
    startSlotsLoading();
  }

  function handleTimeClick(time) {
    setSelectedTime(time);
  }

  function handleRetry() {
    startSlotsLoading();
    setSlotsAttempt((attempt) => attempt + 1);
  }

  function changeMonth(step) {
    // new Date сам перенесёт год: месяц 12 → январь следующего года, -1 → декабрь прошлого
    const date = new Date(currentYear, currentMonth + step, 1);
    setCurrentMonth(date.getMonth());
    setCurrentYear(date.getFullYear());
  }

  function handleNext() {
    if (selectedDay === null || selectedTime === null) return;
    // Следующей страницы («Контакты») пока нет — показываем итог выбора
    alert(`Вы выбрали: ${formatFullDate(selectedDay)} • ${selectedTime}`);
  }

  // Что показывать, пока не пришло «сегодня»
  let content;
  if (todayLoading) {
    content = <p className="status">Загрузка...</p>;
  } else if (todayError) {
    content = (
      <p className="status status--error" role="alert">
        {todayError} Обновите страницу.
      </p>
    );
  } else {
    content = (
      <>
        <div className="booking">
          <Calendar
            year={currentYear}
            month={currentMonth}
            today={today}
            selectedDay={selectedDay}
            canGoPrev={canGoPrev}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onDayClick={handleDayClick}
          />
          <TimeSlots
            selectedDay={selectedDay}
            slots={slots}
            loading={slotsLoading}
            error={slotsError}
            selectedTime={selectedTime}
            onTimeClick={handleTimeClick}
            onRetry={handleRetry}
          />
        </div>

        <BookingBottomBar
          selectedDay={selectedDay}
          selectedTime={selectedTime}
          slots={slots}
          onNext={handleNext}
        />
      </>
    );
  }

  return (
    <>
      <Header />
      <Steps currentStep={3} />

      <main className="main">
        <div className="container">
          <a className="back-link" href="#">← Назад</a>
          <h1 className="title">Выберите дату и время</h1>
          <p className="subtitle">Мастер: Дмитрий · 100 мин</p>

          {content}
        </div>
      </main>

      <Footer />
    </>
  );
}
