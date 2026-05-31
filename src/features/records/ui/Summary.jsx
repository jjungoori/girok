import { CalendarCheck, ClipboardList, MessageSquareText, School } from "lucide-react";

export function Summary({ stats }) {
  return (
    <section className="summary-grid">
      <Metric icon={<ClipboardList />} label="기록일" value={`${stats.total}일`} />
      <Metric icon={<School />} label="수업일" value={`${stats.classDays}일`} />
      <Metric icon={<CalendarCheck />} label="출석률" value={`${stats.attendanceRate}%`} />
      <Metric icon={<MessageSquareText />} label="비고 기록" value={`${stats.noteDays}일`} />
    </section>
  );
}

function Metric({ icon, label, value }) {
  return (
    <article className="metric">
      <div className="metric-icon">{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </article>
  );
}
