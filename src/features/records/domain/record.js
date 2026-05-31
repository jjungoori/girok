import { todayKey } from "../../../shared/lib/date";

export const emptyRecord = {
  date: todayKey(),
  classDay: true,
  attended: true,
  note: ""
};

export const emptyHomework = {
  title: "",
  dueDate: todayKey(),
  detail: ""
};

export function recordPayload(form, extra = {}) {
  return {
    date: form.date,
    classDay: Boolean(form.classDay),
    attended: Boolean(form.classDay && form.attended),
    note: form.note.trim(),
    ...extra
  };
}

function activityLevel(log) {
  if (!log) return 0;
  let points = 0;
  if (log.classDay) points += 1;
  if (log.attended) points += 1;
  if (log.note) points += 1;
  return Math.min(points, 4);
}

export function buildHeatmap(logs) {
  const byDate = new Map(logs.map((log) => [log.date, log]));
  const days = [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 111);

  for (let i = 0; i < 112; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;
    days.push({ date: key, level: activityLevel(byDate.get(key)) });
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return weeks;
}
