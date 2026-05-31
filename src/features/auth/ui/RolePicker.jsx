import { useState } from "react";
import { GraduationCap, School } from "lucide-react";
import { emailKey } from "../../../shared/lib/email";
import { withTimeout } from "../../../shared/lib/async";
import { setDocument } from "../../../shared/infrastructure/firestoreRepository";
import { writeStoredRole } from "../../users/data/userRepository";

export function RolePicker({ user, onRoleSelected }) {
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");

  async function chooseRole(role) {
    setSaving(role);
    setError("");
    writeStoredRole(user.uid, role);
    onRoleSelected(role);

    try {
      await withTimeout(
        setDocument(`users/${user.uid}`, {
          role,
          displayName: user.displayName || user.email || "사용자",
          email: user.email || "",
          emailKey: emailKey(user.email),
          updatedAt: new Date().toISOString()
        })
      );
    } catch {
      setError("역할은 이 브라우저에 저장됐지만 서버 저장에 실패했습니다. 다시 로그인하면 자동 재시도합니다.");
    } finally {
      setSaving("");
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel role-panel">
        <div>
          <p className="eyebrow">계정 유형</p>
          <h1>어떻게 사용할까요?</h1>
        </div>
        <button className="role-card" onClick={() => chooseRole("student")} disabled={Boolean(saving)}>
          <GraduationCap size={28} />
          <span>{saving === "student" ? "저장 중" : "학생 계정"}</span>
        </button>
        <button className="role-card" onClick={() => chooseRole("teacher")} disabled={Boolean(saving)}>
          <School size={28} />
          <span>{saving === "teacher" ? "저장 중" : "선생님 계정"}</span>
        </button>
        {error && <p className="form-error">{error}</p>}
      </section>
    </main>
  );
}
