import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { ClipboardList, Plus, UserPlus } from "lucide-react";
import { Shell } from "../../../app/Shell";
import { db } from "../../../shared/infrastructure/firebase";
import { todayKey } from "../../../shared/lib/date";
import { buildHeatmap, emptyHomework, emptyRecord } from "../../records/domain/record";
import { HistoryPanel } from "../../records/ui/HistoryPanel";
import { RecordForm } from "../../records/ui/RecordForm";
import { Summary } from "../../records/ui/Summary";
import { useChartData, useStats } from "../../records/ui/useRecordStats";
import { VisualPanel } from "../../records/ui/VisualPanel";
import {
  addStudentToTeacher,
  approveSubmission as approveSubmissionRequest,
  assignHomeworkToStudent,
  deleteAssignment,
  rejectCompletedAssignment,
  rejectSubmission as rejectSubmissionRequest,
  saveTeacherRecord as saveTeacherRecordRequest
} from "../data/teacherRepository";
import { HomeworkForm } from "./HomeworkForm";
import { PendingSubmissions } from "./PendingSubmissions";
import { TeacherAssignments } from "./TeacherAssignments";

export function TeacherDashboard({ user, profile }) {
  const [students, setStudents] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [selectedLogs, setSelectedLogs] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [studentEmail, setStudentEmail] = useState("");
  const [recordForm, setRecordForm] = useState(emptyRecord);
  const [homework, setHomework] = useState(emptyHomework);
  const [message, setMessage] = useState("");
  const [addingStudent, setAddingStudent] = useState(false);

  useEffect(() => {
    return onSnapshot(
      collection(db, "teacherStudents", user.uid, "students"),
      (snapshot) => {
        const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        setStudents(rows);
        setSelectedId((current) => current || rows[0]?.id || "");
      },
      () => setStudents([])
    );
  }, [user.uid]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedLogs([]);
      setSubmissions([]);
      setAssignments([]);
      return undefined;
    }
    const unsubLogs = onSnapshot(
      query(collection(db, "users", selectedId, "logs"), orderBy("date", "desc")),
      (snapshot) => setSelectedLogs(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => setSelectedLogs([])
    );
    const unsubSubmissions = onSnapshot(
      query(collection(db, "users", selectedId, "submissions"), orderBy("createdAt", "desc")),
      (snapshot) => setSubmissions(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => setSubmissions([])
    );
    const unsubAssignments = onSnapshot(
      query(collection(db, "users", selectedId, "assignments"), orderBy("dueDate", "desc")),
      (snapshot) => setAssignments(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => setAssignments([])
    );
    return () => {
      unsubLogs();
      unsubSubmissions();
      unsubAssignments();
    };
  }, [selectedId]);

  const selectedStudent = students.find((student) => student.id === selectedId);
  const stats = useStats(selectedLogs);
  const chartData = useChartData(selectedLogs);
  const heatmap = useMemo(() => buildHeatmap(selectedLogs), [selectedLogs]);

  async function addStudent(event) {
    event.preventDefault();
    if (!studentEmail.trim()) return;
    setAddingStudent(true);
    setMessage("");
    try {
      const result = await addStudentToTeacher({ teacher: user, teacherProfile: profile, studentEmail });
      setStudentEmail("");
      if (result.status === "added") {
        setSelectedId(result.studentId);
        setMessage("학생을 추가했습니다.");
      } else {
        setMessage("아직 접속하지 않은 학생입니다. 학생이 로그인하면 자동으로 연결됩니다.");
      }
    } catch (error) {
      setMessage(
        error.message === "timeout"
          ? "학생 추가 요청이 지연되고 있습니다. 잠시 후 다시 시도해 주세요."
          : `학생 추가 실패: ${error.message}`
      );
    } finally {
      setAddingStudent(false);
    }
  }

  async function approveSubmission(submission) {
    setMessage("");
    try {
      await approveSubmissionRequest({ teacherId: user.uid, studentId: selectedId, submission });
      setMessage("제출 기록을 승인했습니다.");
    } catch (error) {
      setMessage(`승인 실패: ${error.message}`);
    }
  }

  async function rejectSubmission(submission) {
    setMessage("");
    try {
      await rejectSubmissionRequest({ teacherId: user.uid, studentId: selectedId, submission });
      setMessage("제출 기록을 반려했습니다.");
    } catch (error) {
      setMessage(`반려 실패: ${error.message}`);
    }
  }

  async function saveTeacherRecord(event) {
    event.preventDefault();
    if (!selectedId) return;
    setMessage("");
    try {
      await saveTeacherRecordRequest({ teacher: user, studentId: selectedId, student: selectedStudent, form: recordForm });
      setRecordForm({ ...emptyRecord, date: todayKey() });
      setMessage("학생 기록을 추가했습니다.");
    } catch (error) {
      setMessage(`학생 기록 추가 실패: ${error.message}`);
    }
  }

  async function assignHomework(event) {
    event.preventDefault();
    if (!selectedId || !homework.title.trim()) return;
    setMessage("");
    try {
      await assignHomeworkToStudent({ teacher: user, teacherProfile: profile, studentId: selectedId, homework });
      setHomework({ ...emptyHomework, dueDate: todayKey() });
      setMessage("숙제를 부과했습니다.");
    } catch (error) {
      setMessage(`숙제 부과 실패: ${error.message}`);
    }
  }

  async function rejectAssignmentCompletion(assignment) {
    if (!selectedId) return;
    setMessage("");
    try {
      await rejectCompletedAssignment({ teacherId: user.uid, studentId: selectedId, assignmentId: assignment.id });
      setMessage("숙제 완료 표시를 반려하고 다시 부과 상태로 돌렸습니다.");
    } catch (error) {
      setMessage(`숙제 반려 실패: ${error.message}`);
    }
  }

  async function removeAssignment(assignment) {
    if (!selectedId) return;
    setMessage("");
    try {
      await deleteAssignment({ studentId: selectedId, assignmentId: assignment.id });
      setMessage("숙제를 삭제했습니다.");
    } catch (error) {
      setMessage(`숙제 삭제 실패: ${error.message}`);
    }
  }

  return (
    <Shell title={`${profile.displayName || user.email} 선생님`} role="선생님">
      <section className="teacher-layout">
        <aside className="side-panel">
          <form className="auth-form" onSubmit={addStudent}>
            <div className="section-title">
              <UserPlus size={20} />
              <h2>학생 추가</h2>
            </div>
            <label>
              학생 이메일
              <input value={studentEmail} onChange={(event) => setStudentEmail(event.target.value)} required />
            </label>
            <button className="primary-button" type="submit" disabled={addingStudent}>
              <Plus size={18} />
              {addingStudent ? "추가 중" : "추가"}
            </button>
            {message && <p className="form-note">{message}</p>}
          </form>

          <div className="student-list">
            {students.map((student) => (
              <button
                className={student.id === selectedId ? "student-item active" : "student-item"}
                key={student.id}
                onClick={() => setSelectedId(student.id)}
              >
                <strong>{student.displayName || student.email}</strong>
                <span>{student.email}</span>
              </button>
            ))}
          </div>
        </aside>

        <section className="teacher-main">
          {selectedId ? (
            <>
              <Summary stats={stats} />
              <section className="main-grid">
                <RecordForm
                  form={recordForm}
                  setForm={setRecordForm}
                  onSubmit={saveTeacherRecord}
                  saving={false}
                  message=""
                  submitLabel="학생 기록 추가"
                  title="학생 학습 기록 직접 추가"
                />
                <div className="record-panel">
                  <div className="section-title">
                    <ClipboardList size={20} />
                    <h2>승인 대기</h2>
                  </div>
                  <PendingSubmissions
                    submissions={submissions}
                    onApprove={approveSubmission}
                    onReject={rejectSubmission}
                  />
                </div>
              </section>

              <section className="main-grid">
                <VisualPanel heatmap={heatmap} chartData={chartData} />
                <HomeworkForm homework={homework} setHomework={setHomework} onSubmit={assignHomework} />
              </section>
              <TeacherAssignments
                assignments={assignments}
                teacherId={user.uid}
                onRejectCompletion={rejectAssignmentCompletion}
                onDeleteAssignment={removeAssignment}
              />
              <HistoryPanel logs={selectedLogs} />
            </>
          ) : (
            <div className="empty-state large-empty">
              <UserPlus size={28} />
              <p>학생 이메일로 학생을 먼저 추가해 주세요.</p>
            </div>
          )}
        </section>
      </section>
    </Shell>
  );
}
