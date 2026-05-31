import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { AuthScreen } from "../features/auth/ui/AuthScreen";
import { RolePicker } from "../features/auth/ui/RolePicker";
import { StudentDashboard } from "../features/students/ui/StudentDashboard";
import { TeacherDashboard } from "../features/teachers/ui/TeacherDashboard";
import {
  claimTeacherInvites,
  ensureProfile,
  readStoredRole,
  writeStoredRole
} from "../features/users/data/userRepository";
import { auth, db } from "../shared/infrastructure/firebase";

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(undefined);
  const [cachedRole, setCachedRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [startupError, setStartupError] = useState("");

  useEffect(() => {
    return onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setProfile(undefined);
      setCachedRole(currentUser ? readStoredRole(currentUser.uid) : "");
      setStartupError("");
      if (!currentUser) {
        setLoading(false);
        return;
      }
      setLoading(false);
      ensureProfile(currentUser).catch((error) => {
        setStartupError(`계정 정보를 초기화하지 못했습니다: ${error.message}`);
      });
      claimTeacherInvites(currentUser).catch(() => {
        // Invite claiming is retried on the next login and should not block normal app usage.
      });
    });
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const fallback = window.setTimeout(() => {
      setProfile((current) => (current === undefined ? {} : current));
    }, 4000);
    const unsubscribe = onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        window.clearTimeout(fallback);
        const nextProfile = snapshot.exists() ? snapshot.data() : {};
        if (nextProfile.role) writeStoredRole(user.uid, nextProfile.role);
        setProfile(nextProfile);
      },
      () => {
        window.clearTimeout(fallback);
        setStartupError("계정 정보를 읽을 권한이 없습니다. 다시 로그인해 주세요.");
        setProfile({});
      }
    );
    return () => {
      window.clearTimeout(fallback);
      unsubscribe();
    };
  }, [user]);

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loader" />
      </main>
    );
  }

  if (!user) return <AuthScreen />;
  if (startupError) {
    return (
      <main className="auth-shell">
        <section className="auth-panel">
          <p className="form-error">{startupError}</p>
          <button className="primary-button" onClick={() => signOut(auth)}>
            다시 로그인
          </button>
        </section>
      </main>
    );
  }

  const effectiveProfile = {
    ...(profile || {}),
    role: profile?.role || cachedRole
  };

  if (!effectiveProfile.role) {
    return (
      <RolePicker
        user={user}
        onRoleSelected={(role) => {
          setCachedRole(role);
          setProfile((current) => ({ ...(current || {}), role }));
        }}
      />
    );
  }
  if (effectiveProfile.role === "teacher") return <TeacherDashboard user={user} profile={effectiveProfile} />;
  return <StudentDashboard user={user} profile={effectiveProfile} />;
}
