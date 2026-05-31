import { Plus, UserRound } from "lucide-react";
import { formatDate } from "../../../shared/lib/date";

export function HistoryPanel({ logs }) {
  return (
    <section className="history-panel">
      <div className="section-title">
        <UserRound size={20} />
        <h2>최근 기록</h2>
      </div>
      {logs.length === 0 ? (
        <div className="empty-state">
          <Plus size={24} />
          <p>아직 기록이 없습니다.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>날짜</th>
                <th>수업</th>
                <th>비고</th>
              </tr>
            </thead>
            <tbody>
              {logs.slice(0, 30).map((log) => (
                <tr key={log.id}>
                  <td>{formatDate(log.date)}</td>
                  <td>{log.classDay ? (log.attended ? "출석" : "결석") : "비수업"}</td>
                  <td>{log.note || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
