import { useState } from "react";
import { Send } from "lucide-react";
import { formatDate } from "../../../shared/lib/date";

export function TeacherAssignments({ assignments, teacherId, onRejectCompletion, onDeleteAssignment }) {
  const [expanded, setExpanded] = useState(false);
  const ownAssignments = assignments.filter((item) => item.teacherId === teacherId);
  const doneCount = ownAssignments.filter((item) => item.status === "done").length;
  const assignedCount = ownAssignments.length - doneCount;
  const doneRate = ownAssignments.length ? Math.round((doneCount / ownAssignments.length) * 100) : 0;
  const visibleAssignments = expanded ? ownAssignments : ownAssignments.slice(0, 4);
  const canToggle = ownAssignments.length > 4;

  return (
    <section className="history-panel">
      <div className="section-title">
        <Send size={20} />
        <h2>부여한 숙제</h2>
      </div>
      <div className="assignment-stats">
        <span>전체 {ownAssignments.length}개</span>
        <span>완료 {doneCount}개</span>
        <span>진행 중 {assignedCount}개</span>
        <span>완료율 {doneRate}%</span>
      </div>
      {ownAssignments.length ? (
        <>
          <div className="assignment-grid">
            {visibleAssignments.map((item) => (
              <article className="assignment-card" key={item.id}>
                <strong>{item.title}</strong>
                <span>{formatDate(item.dueDate)} 마감 · {item.status === "done" ? "완료" : "진행 중"}</span>
                <p>{item.detail || "상세 내용 없음"}</p>
                {item.status === "done" && (
                  <p className="assignment-note">완료 비고: {item.completionNote || "비고 없음"}</p>
                )}
                <div className="approval-actions">
                  {item.status === "done" && (
                    <button className="secondary-button" onClick={() => onRejectCompletion(item)} type="button">
                      완료 반려
                    </button>
                  )}
                  <button className="secondary-button danger-button" onClick={() => onDeleteAssignment(item)} type="button">
                    숙제 삭제
                  </button>
                </div>
              </article>
            ))}
          </div>
          {canToggle && (
            <button className="text-button list-toggle" onClick={() => setExpanded((current) => !current)} type="button">
              {expanded ? "접기" : `전체 ${ownAssignments.length}개 보기`}
            </button>
          )}
        </>
      ) : (
        <div className="empty-state">
          <p>이 학생에게 부여한 숙제가 없습니다.</p>
        </div>
      )}
    </section>
  );
}
