import { addDoc, collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export async function getDocument(path) {
  const snapshot = await getDoc(doc(db, ...path.split("/")));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}

export async function setDocument(path, data) {
  return setDoc(doc(db, ...path.split("/")), data, { merge: true });
}

export async function addDocument(path, data) {
  return addDoc(collection(db, ...path.split("/")), data);
}

export async function listDocuments(path) {
  const snapshot = await getDocs(collection(db, ...path.split("/")));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}
