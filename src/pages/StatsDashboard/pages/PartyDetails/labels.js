const en = {
  details: "CP details", full: "View full statistics", copy: "Copy link", copied: "Link copied",
  close: "Close", rank: "DKP rank", members: "Members", leader: "Leader", clan: "Clan", type: "Party class",
  missing: "No DKP or attendance records for this CP.", noRoster: "No matching entry in the alliance roster.",
  noPlayers: "No member list available.", offline: "Data unavailable", retry: "Retry",
  attendance: "Attendance", online: "Average online", efficiency: "Full Party", missed: "Missed events",
  attended: "Attended", players: "players", total: "Total events", points: "pp", compared: "Compared with",
  baseline: "Insufficient history for the previous period.", all: "All events", byType: "Attendance by event",
  noActivity: "This CP has no linked member attendance records.",
  noAttendingMembers: "No members attended events in this period.",
  source: "Events in the CP sheet", average: "Alliance average", daily: "Online per attended event",
  weekdays: "Attendance by weekday", history: "Event history", fullParty: "9+ players",
  legend: "Recorded / total events · UTC", loot: "Epic loot", date: "Received", value: "Value",
  absent: "Missed", unknown: "Undated", undated: "Undated items appear only in All Time",
  noLoot: "No epic items recorded for this period.", items: "items", previous: "Previous", next: "Next",
  explanation: "Attendance counts all alliance events. Online and Full Party use only events the CP attended.",
  warning: "A missing entry counts as a missed event. The sheet has no CP join dates.",
  compareNote: "The alliance average includes all participating CPs. Gaps indicate no attendance.",
  stale: "Cached data", unavailable: "No dated records for this period.",
};

const ua = {
  details: "Статистика КП", full: "Повна статистика", copy: "Копіювати посилання", copied: "Посилання скопійовано",
  close: "Закрити", rank: "Місце за DKP", members: "Склад КП", leader: "Лідер", clan: "Клан", type: "Тип КП",
  missing: "Для цієї КП немає даних про DKP чи відвідуваність.", noRoster: "КП не знайдено в ростері альянсу.",
  noPlayers: "Список учасників відсутній.", offline: "Дані недоступні", retry: "Повторити",
  attendance: "Відвідуваність", online: "Середній онлайн", efficiency: "Повна КП", missed: "Пропущені події",
  attended: "Відвідані", players: "гравців", total: "Усього подій", points: "в. п.", compared: "Порівняно з",
  baseline: "Недостатньо даних за попередній період.", all: "Усі події", byType: "Явка за типом події",
  noActivity: "Для цієї КП немає даних про відвідуваність гравців.",
  noAttendingMembers: "За цей період жоден учасник не відвідав подій.",
  source: "Подій у таблиці КП", average: "Середнє по альянсу", daily: "Онлайн на відвіданих подіях",
  weekdays: "Явка за днями тижня", history: "Історія подій", fullParty: "9+ гравців",
  legend: "Відвідано / усього подій · UTC", loot: "Отриманий епік", date: "Отримано", value: "Вартість",
  absent: "Пропуск", unknown: "Без дати", undated: "Видачі без дати видно лише за весь час",
  noLoot: "За цей період немає записів про отриманий епік.", items: "шт.", previous: "Назад", next: "Далі",
  explanation: "Явка враховує всі події альянсу. Середній онлайн і повна КП — лише відвідані події.",
  warning: "Відсутність запису вважається пропуском. У таблиці немає дат приєднання КП.",
  compareNote: "Середнє по альянсу враховує всі присутні КП. Розриви лінії означають відсутність КП.",
  stale: "Дані з кешу", unavailable: "За цей період немає записів із датами.",
};

export const labels = (language) => language === "ua" ? ua : en;

export function dateLabel(day, language, options = { day: "numeric", month: "short" }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return day || "—";
  return new Date(day).toLocaleDateString(language === "ua" ? "uk-UA" : "en-GB", { ...options, timeZone: "UTC" });
}
