import { useEffect, useMemo, useState } from "react";
import { collection, deleteField, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { Shell } from "../../../app/Shell";
import { addDocument, setDocument } from "../../../shared/infrastructure/firestoreRepository";
import { db } from "../../../shared/infrastructure/firebase";
import { todayKey } from "../../../shared/lib/date";
import { buildHeatmap, emptyRecord, recordPayload } from "../../records/domain/record";
import { HistoryPanel } from "../../records/ui/HistoryPanel";
import { RecordForm } from "../../records/ui/RecordForm";
import { Summary } from "../../records/ui/Summary";
import { useChartData, useStats } from "../../records/ui/useRecordStats";
import { VisualPanel } from "../../records/ui/VisualPanel";
import { StudentAssignments } from "./StudentAssignments";
import { StudentSubmissions } from "./StudentSubmissions";

export function StudentDashboard({ user, profile }) {
  const [logs, setLogs] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(emptyRecord);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const unsubLogs = onSnapshot(
      query(collection(db, "users", user.uid, "logs"), orderBy("date", "desc")),
      (snapshot) => {
        const rows = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        setLogs(rows);
        const today = rows.find((row) => row.date === todayKey());
        if (today) setForm((current) => ({ ...current, ...today }));
      },
      () => setLogs([])
    );
    const unsubSubmissions = onSnapshot(
      query(collection(db, "users", user.uid, "submissions"), orderBy("createdAt", "desc")),
      (snapshot) => setSubmissions(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => setSubmissions([])
    );
    const unsubAssignments = onSnapshot(
      query(collection(db, "users", user.uid, "assignments"), orderBy("dueDate", "desc")),
      (snapshot) => setAssignments(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => setAssignments([])
    );
    const unsubTeachers = onSnapshot(
      collection(db, "studentTeachers", user.uid, "teachers"),
      (snapshot) => setTeachers(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
      () => setTeachers([])
    );
    return () => {
      unsubLogs();
      unsubSubmissions();
      unsubAssignments();
      unsubTeachers();
    };
  }, [user.uid]);

  const stats = useStats(logs);
  const chartData = useChartData(logs);
  const heatmap = useMemo(() => buildHeatmap(logs), [logs]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const payload = recordPayload(form, {
        studentId: user.uid,
        studentName: profile.displayName || user.email
      });
      const savedAt = new Date().toISOString();
      if (teachers.length) {
        await addDocument(`users/${user.uid}/submissions`, {
          ...payload,
          updatedAt: savedAt,
          status: "pending",
          targetTeacherId: teachers[0].id,
          createdAt: savedAt
        });
        setMessage("선생님에게 승인 요청을 보냈습니다.");
      } else {
        await setDocument(`users/${user.uid}/logs/${form.date}`, {
          ...payload,
          updatedAt: savedAt,
          source: "student-direct"
        });
        setMessage("저장되었습니다.");
      }
    } catch (error) {
      setMessage(
        error.message === "timeout"
          ? "저장 요청이 지연되고 있습니다. 네트워크를 확인해 주세요."
          : `저장 실패: ${error.message}`
      );
    } finally {
      setSaving(false);
    }
  }

  async function markAssignmentDone(assignment, completionNote) {
    await updateDoc(doc(db, "users", user.uid, "assignments", assignment.id), {
      status: "done",
      completionNote: completionNote.trim(),
      completedAt: serverTimestamp()
    });
  }

  async function undoAssignmentDone(assignment) {
    await updateDoc(doc(db, "users", user.uid, "assignments", assignment.id), {
      status: "assigned",
      completionNote: deleteField(),
      completedAt: deleteField(),
      reopenedAt: serverTimestamp()
    });
  }

  return (
    <Shell title={`${profile.displayName || user.email} 학습 기록`} role="학생">
      <StudentAssignments assignments={assignments} onDone={markAssignmentDone} onUndoDone={undoAssignmentDone} />

      <Summary stats={stats} />
      <section className="main-grid">
        <VisualPanel heatmap={heatmap} chartData={chartData} />
        <StudentSubmissions submissions={submissions} />
      </section>

      <section className="main-grid">
        <RecordForm
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          saving={saving}
          message={message}
          submitLabel={teachers.length ? "승인 요청" : "기록 저장"}
        />
        <HistoryPanel logs={logs} />
      </section>
    </Shell>
  );
}
