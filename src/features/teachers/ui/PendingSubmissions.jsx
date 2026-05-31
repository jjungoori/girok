import { Check } from "lucide-react";
import { formatDate } from "../../../shared/lib/date";

export function PendingSubmissions({ submissions, onApprove, onReject }) {
  const pending = submissions.filter((item) => item.status === "pending");
  if (!pending.length) {
    return (
      <div className="empty-state">
        <p>승인 대기 기록이 없습니다.</p>
      </div>
    );
  }
  return (
    <div className="approval-list">
      {pending.map((item) => (
        <article className="approval-item" key={item.id}>
          <strong>{formatDate(item.date)} 학습 기록</strong>
          <p>{item.note || "비고 없음"}</p>
          <div className="approval-actions">
            <button className="primary-button" onClick={() => onApprove(item)} type="button">
              <Check size={18} />
              수락
            </button>
            <button className="secondary-button" onClick={() => onReject(item)} type="button">
              반려
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
