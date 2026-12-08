import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  child,
  remove,
  onValue
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAbyqGEAH5AgtydMZa6pJv86Rz3VAKst64",
  authDomain: "nes-nirwana-elektronik.firebaseapp.com",
  databaseURL: "https://nes-nirwana-elektronik-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "nes-nirwana-elektronik",
  storageBucket: "nes-nirwana-elektronik.firebasestorage.app",
  messagingSenderId: "1023683671240",
  appId: "1:1023683671240:web:366226395264c8d01661fd",
  measurementId: "G-1RL61ZYZPQ"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const ticketsRef = ref(db, "tickets");

export function getLocalTodayDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function generateTicketCode() {
  const yymmdd = getLocalTodayDate().replace(/-/g, "").slice(2);
  const rand = Math.floor(100 + Math.random() * 900);
  return `NES-${yymmdd}-${rand}`;
}

export async function saveTicketCloud(ticketData) {
  const code = String(ticketData.ticketCode || "").trim().toUpperCase();
  if (!code) throw new Error("Nomor tiket wajib ada.");
  const payload = {
    ...ticketData,
    ticketCode: code,
    tanggalMasuk: ticketData.tanggalMasuk || getLocalTodayDate(),
    serviceCost: Number(ticketData.serviceCost) || 0,
    warrantyDays: Number(ticketData.warrantyDays) || 0,
    updatedAt: new Date().toISOString()
  };
  await set(ref(db, `tickets/${code}`), payload);
  return payload;
}

export async function getTicketByCode(ticketCode) {
  const cleanCode = String(ticketCode || "").trim().toUpperCase();
  if (!cleanCode) return null;
  const snapshot = await get(child(ref(db), `tickets/${cleanCode}`));
  return snapshot.exists() ? snapshot.val() : null;
}

export async function deleteTicketCloud(ticketCode) {
  const cleanCode = String(ticketCode || "").trim().toUpperCase();
  if (!cleanCode) return;
  await remove(ref(db, `tickets/${cleanCode}`));
}

export function subscribeTickets(callback, onError) {
  return onValue(
    ticketsRef,
    (snapshot) => {
      const raw = snapshot.val() || {};
      const list = Object.values(raw).sort((a, b) =>
        String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))
      );
      callback(list);
    },
    (error) => {
      if (typeof onError === "function") onError(error);
    }
  );
}
