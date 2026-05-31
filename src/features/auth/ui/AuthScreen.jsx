import { useState } from "react";
import { ChevronRight, Mail } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { auth, googleProvider } from "../../../shared/infrastructure/firebase";
import { claimTeacherInvites, ensureProfile } from "../../users/data/userRepository";

function toAuthMessage(code) {
  const messages = {
    "auth/email-already-in-use": "이미 사용 중인 이메일입니다.",
    "auth/invalid-credential": "이메일 또는 비밀번호를 확인해 주세요.",
    "auth/popup-closed-by-user": "로그인 창이 닫혔습니다.",
    "auth/weak-password": "비밀번호는 6자 이상이어야 합니다."
  };
  return messages[code] || "로그인 처리 중 오류가 발생했습니다.";
}

export function AuthScreen() {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleEmailAuth(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "signup") {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        if (name.trim()) await updateProfile(result.user, { displayName: name.trim() });
        await ensureProfile(result.user);
        await claimTeacherInvites(result.user).catch(() => {});
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(toAuthMessage(err.code));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(toAuthMessage(err.code));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Girok</p>
          <h1>과외 학습 관리</h1>
          <p className="auth-copy">학생 기록, 선생님 승인, 숙제 부과를 한 곳에서 관리합니다.</p>
        </div>

        <button className="google-button" onClick={handleGoogleLogin} disabled={busy}>
          <span>G</span>
          Google로 로그인
        </button>

        <div className="divider">또는</div>

        <form className="auth-form" onSubmit={handleEmailAuth}>
          {mode === "signup" && (
            <label>
              이름
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="이름" />
            </label>
          )}
          <label>
            이메일
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            비밀번호
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" type="submit" disabled={busy}>
            <Mail size={18} />
            {mode === "signup" ? "계정 만들기" : "이메일 로그인"}
          </button>
        </form>

        <button className="text-button" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>
          {mode === "signup" ? "이미 계정이 있어요" : "새 계정 만들기"}
          <ChevronRight size={16} />
        </button>
      </section>
    </main>
  );
}
