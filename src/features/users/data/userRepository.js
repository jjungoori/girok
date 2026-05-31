import { emailKey } from "../../../shared/lib/email";
import { listDocuments, setDocument } from "../../../shared/infrastructure/firestoreRepository";

export function roleStorageKey(uid) {
  return `girok-role-${uid}`;
}

export function readStoredRole(uid) {
  try {
    return window.localStorage.getItem(roleStorageKey(uid));
  } catch {
    return "";
  }
}

export function writeStoredRole(uid, role) {
  try {
    window.localStorage.setItem(roleStorageKey(uid), role);
  } catch {
    // Local storage is a convenience cache; Firestore remains the source of truth.
  }
}

export async function ensureProfile(user) {
  if (!user?.email) return;
  const updatedAt = new Date().toISOString();
  const storedRole = readStoredRole(user.uid);
  await setDocument(`users/${user.uid}`, {
    displayName: user.displayName || user.email,
    email: user.email,
    emailKey: emailKey(user.email),
    ...(storedRole ? { role: storedRole } : {}),
    updatedAt
  });
  await setDocument(`emailIndex/${emailKey(user.email)}`, {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || user.email,
    updatedAt
  });
}

export async function claimTeacherInvites(user) {
  if (!user?.email) return;
  const userEmailKey = emailKey(user.email);
  const invites = await listDocuments(`teacherInvites/${userEmailKey}/teachers`);
  await Promise.all(
    invites.map(async (teacher) => {
      await setDocument(`teacherStudents/${teacher.id}/students/${user.uid}`, {
        email: user.email,
        displayName: user.displayName || user.email,
        teacherId: teacher.id,
        invitedStudentEmail: userEmailKey,
        addedAt: new Date().toISOString()
      });
      await setDocument(`studentTeachers/${user.uid}/teachers/${teacher.id}`, {
        email: teacher.email || "",
        displayName: teacher.displayName || teacher.email || "선생님",
        teacherId: teacher.id,
        invitedStudentEmail: userEmailKey,
        addedAt: new Date().toISOString()
      });
    })
  );
}
