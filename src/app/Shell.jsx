import { LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../shared/infrastructure/firebase";

export function Shell({ title, role, children }) {
  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">{role}</p>
          <h1>{title}</h1>
        </div>
        <button className="icon-button" onClick={() => signOut(auth)} aria-label="로그아웃">
          <LogOut size={20} />
        </button>
      </header>
      {children}
    </main>
  );
}
