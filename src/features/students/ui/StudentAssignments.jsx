import { useState } from "react";
import { Send } from "lucide-react";
import { formatDate } from "../../../shared/lib/date";

export function StudentAssignments({ assignments, onDone, onUndoDone }) {
  const [notes, setNotes] = useState({});
  const [expanded, setExpanded] = useState(false);
  const updateNote = (assignmentId, value) => setNotes((current) => ({ ...current, [assignmentId]: value }));
  const doneCount = assignments.filter((item) => item.status === "done").length;
  const assignedCount = assignments.length - doneCount;
  const doneRate = assignments.length ? Math.round((doneCount / assignments.length) * 100) : 0;
  const visibleAssignments = expanded ? assignments : assignments.slice(0, 4);
  const canToggle = assignments.length > 4;

  return (
    <section className="history-panel">
      <div className="section-title">
        <Send size={20} />
        <h2>받은 숙제</h2>
      </div>
      <div className="assignment-stats">
        <span>전체 {assignments.length}개</span>
        <span>완료 {doneCount}개</span>
        <span>진행 중 {assignedCount}개</span>
        <span>완료율 {doneRate}%</span>
      </div>
      {assignments.length ? (
        <>
          <div className="assignment-grid">
            {visibleAssignments.map((item) => (
              <article className="assignment-card" key={item.id}>
                <strong>{item.title}</strong>
                <span>{formatDate(item.dueDate)} 마감 · {item.status === "done" ? "완료" : "진행 중"}</span>
                <p>{item.detail || "상세 내용 없음"}</p>
                {item.status === "done" && item.completionNote && (
                  <p className="assignment-note">완료 비고: {item.completionNote}</p>
                )}
                {item.status === "done" && (
                  <div className="approval-actions">
                    <button className="secondary-button" onClick={() => onUndoDone(item)} type="button">
                      완료 취소
                    </button>
                  </div>
                )}
                {item.status !== "done" && (
                  <>
                    <label>
                      완료 비고
                      <textarea
                        className="compact-textarea"
                        value={notes[item.id] || ""}
                        onChange={(event) => updateNote(item.id, event.target.value)}
                        placeholder="숙제를 마치며 남길 비고"
                      />
                    </label>
                    <button className="secondary-button" onClick={() => onDone(item, notes[item.id] || "")} type="button">
                      완료 표시
                    </button>
                  </>
                )}
              </article>
            ))}
          </div>
          {canToggle && (
            <button className="text-button list-toggle" onClick={() => setExpanded((current) => !current)} type="button">
              {expanded ? "접기" : `전체 ${assignments.length}개 보기`}
            </button>
          )}
        </>
      ) : (
        <div className="empty-state">
          <p>부과된 숙제가 없습니다.</p>
        </div>
      )}
    </section>
  );
}
