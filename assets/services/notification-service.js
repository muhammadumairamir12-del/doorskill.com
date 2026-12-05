import { collection, doc, getDocs, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { db } from "./firebase-client.js";

export async function fetchNotifications(uid) {
  try {
    const snap = await getDocs(collection(db, 'notifications', uid, 'items'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch {
    return [];
  }
}

export async function markAllNotificationsRead(uid, items = []) {
  await Promise.all(
    items.filter(n => !n.read).map(n =>
      updateDoc(doc(db, 'notifications', uid, 'items', n.id), { read: true }).catch(() => {})
    )
  );
}
