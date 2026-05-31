import { ClipboardList } from "lucide-react";
import { formatDate } from "../../../shared/lib/date";
import { statusText } from "../../../shared/lib/status";

export function StudentSubmissions({ submissions }) {
  return (
    <section className="history-panel">
      <div className="section-title">
        <ClipboardList size={20} />
        <h2>제출 상태</h2>
      </div>
      {submissions.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>날짜</th>
                <th>비고</th>
                <th>상태</th>
              </tr>
            </thead>
            <tbody>
              {submissions.slice(0, 10).map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.note || "-"}</td>
                  <td>{statusText(item.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p>제출한 기록이 없습니다.</p>
        </div>
      )}
    </section>
  );
}
