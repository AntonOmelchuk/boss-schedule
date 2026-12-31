// Calendar columns are local dates, not recurring weekday buckets.
export function calendarWeek(events, now) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));

  const days = Array.from({ length: 7 }, (_, index) => {
    const start = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
    const end = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index + 1);
    return {
      id: start.getDay(),
      dateNumber: start.getDate(),
      start: start.getTime(),
      end: end.getTime(),
      isToday: start.getTime() === today.getTime(),
      isPast: start < today,
      events: [],
    };
  });

  for (const event of events || []) {
    if (!Number.isFinite(event.ts)) continue;
    const day = days.find(({ start, end }) => event.ts >= start && event.ts < end);
    if (day) day.events.push(event);
  }
  for (const day of days) day.events.sort((a, b) => a.ts - b.ts);
  return days;
}
