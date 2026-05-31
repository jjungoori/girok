import { addDoc, collection, deleteDoc, deleteField, doc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../../../shared/infrastructure/firebase";
import { getDocument, setDocument } from "../../../shared/infrastructure/firestoreRepository";
import { emailKey } from "../../../shared/lib/email";
import { recordPayload } from "../../records/domain/record";

export async function addStudentToTeacher({ teacher, teacherProfile, studentEmail }) {
  const targetEmailKey = emailKey(studentEmail);
  const student = await getDocument(`emailIndex/${targetEmailKey}`);

  if (student?.uid) {
    const addedAt = new Date().toISOString();
    await Promise.all([
      setDocument(`teacherStudents/${teacher.uid}/students/${student.uid}`, {
        email: student.email,
        displayName: student.displayName || student.email,
        teacherId: teacher.uid,
        invitedStudentEmail: targetEmailKey,
        addedAt
      }),
      setDocument(`studentTeachers/${student.uid}/teachers/${teacher.uid}`, {
        email: teacher.email,
        displayName: teacherProfile.displayName || teacher.email,
        teacherId: teacher.uid,
        invitedStudentEmail: targetEmailKey,
        addedAt
      })
    ]);
    return { status: "added", studentId: student.uid };
  }

  await setDocument(`teacherInvites/${targetEmailKey}/teachers/${teacher.uid}`, {
    email: teacher.email,
    displayName: teacherProfile.displayName || teacher.email,
    teacherId: teacher.uid,
    invitedStudentEmail: targetEmailKey,
    createdAt: new Date().toISOString()
  });
  return { status: "invited" };
}

export async function approveSubmission({ teacherId, studentId, submission }) {
  await setDoc(doc(db, "users", studentId, "logs", submission.date), {
    ...submission,
    status: "approved",
    approvedBy: teacherId,
    approvedAt: serverTimestamp(),
    source: "student-approved"
  });
  await updateDoc(doc(db, "users", studentId, "submissions", submission.id), {
    status: "approved",
    approvedBy: teacherId,
    approvedAt: serverTimestamp()
  });
}

export async function rejectSubmission({ teacherId, studentId, submission }) {
  await updateDoc(doc(db, "users", studentId, "submissions", submission.id), {
    status: "rejected",
    reviewedBy: teacherId,
    reviewedAt: serverTimestamp()
  });
}

export async function saveTeacherRecord({ teacher, studentId, student, form }) {
  await setDoc(doc(db, "users", studentId, "logs", form.date), {
    ...recordPayload(form, {
      source: "teacher",
      teacherId: teacher.uid,
      studentId,
      studentName: student?.displayName || student?.email || "학생"
    }),
    updatedAt: serverTimestamp()
  });
}

export async function assignHomeworkToStudent({ teacher, teacherProfile, studentId, homework }) {
  await addDoc(collection(db, "users", studentId, "assignments"), {
    title: homework.title.trim(),
    detail: homework.detail.trim(),
    dueDate: homework.dueDate,
    status: "assigned",
    teacherId: teacher.uid,
    teacherName: teacherProfile.displayName || teacher.email,
    createdAt: serverTimestamp()
  });
}

export async function rejectCompletedAssignment({ teacherId, studentId, assignmentId }) {
  await updateDoc(doc(db, "users", studentId, "assignments", assignmentId), {
    status: "assigned",
    completionNote: deleteField(),
    completedAt: deleteField(),
    completionRejectedBy: teacherId,
    completionRejectedAt: serverTimestamp()
  });
}

export async function deleteAssignment({ studentId, assignmentId }) {
  await deleteDoc(doc(db, "users", studentId, "assignments", assignmentId));
}
