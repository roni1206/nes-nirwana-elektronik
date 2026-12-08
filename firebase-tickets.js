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
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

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
const auth = getAuth(app);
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

export function sanitizeTicketCode(code) {
  return String(code || "").trim().toUpperCase();
}

export async function loginTechnician(email, password) {
  const cleanEmail = String(email || "").trim();
  const cleanPass = String(password || "");
  if (!cleanEmail || !cleanPass) {
    throw new Error("Email dan kata sandi wajib diisi.");
  }
  const cred = await signInWithEmailAndPassword(auth, cleanEmail, cleanPass);
  return cred.user;
}

export async function logoutTechnician() {
  await signOut(auth);
}

export function subscribeAuthState(callback) {
  return onAuthStateChanged(auth, callback);
}

export function getCurrentUser() {
  return auth.currentUser;
}

export async function createPublicBooking(bookingData) {
  const code = generateTicketCode();
  const payload = {
    ticketCode: code,
    tanggalMasuk: getLocalTodayDate(),
    customerName: String(bookingData.customerName || "").trim(),
    customerWa: String(bookingData.customerWa || "").trim(),
    deviceUnit: String(bookingData.deviceUnit || "").trim(),
    serviceStatus: "Menunggu Cek",
    complaint: String(bookingData.complaint || "").trim(),
    serviceCost: 0,
    warrantyDays: 30,
    source: "web-booking",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  await set(ref(db, `tickets/${code}`), payload);
  return payload;
}

export async function saveTicketCloud(ticketData) {
  if (!auth.currentUser) {
    throw new Error("Sesi teknisi belum login. Silakan login terlebih dahulu.");
  }
  const code = sanitizeTicketCode(ticketData.ticketCode);
  if (!code) {
    throw new Error("Nomor tiket wajib ada.");
  }
  const payload = {
    ticketCode: code,
    tanggalMasuk: ticketData.tanggalMasuk || getLocalTodayDate(),
    customerName: String(ticketData.customerName || "").trim(),
    customerWa: String(ticketData.customerWa || "").trim(),
    deviceUnit: String(ticketData.deviceUnit || "").trim(),
    serviceStatus: String(ticketData.serviceStatus || "Menunggu Cek").trim(),
    complaint: String(ticketData.complaint || "").trim(),
    serviceCost: Math.max(0, Number(ticketData.serviceCost) || 0),
    warrantyDays: Math.max(0, Number(ticketData.warrantyDays) || 0),
    source: ticketData.source || "technician-dashboard",
    updatedAt: new Date().toISOString()
  };
  await set(ref(db, `tickets/${code}`), payload);
  return payload;
}

export async function getTicketByCode(ticketCode) {
  const cleanCode = sanitizeTicketCode(ticketCode);
  if (!cleanCode) return null;
  const snapshot = await get(child(ref(db), `tickets/${cleanCode}`));
  return snapshot.exists() ? snapshot.val() : null;
}

export async function deleteTicketCloud(ticketCode) {
  if (!auth.currentUser) {
    throw new Error("Sesi teknisi belum login.");
  }
  const cleanCode = sanitizeTicketCode(ticketCode);
  if (!cleanCode) return;
  await remove(ref(db, `tickets/${cleanCode}`));
}

export function subscribeTickets(onData, onError) {
  return onValue(
    ticketsRef,
    (snapshot) => {
      const raw = snapshot.val() || {};
      const list = Object.values(raw).sort((a, b) =>
        String(b.updatedAt || "").localeCompare(String(a.updatedAt || ""))
      );
      onData(list);
    },
    (error) => {
      if (typeof onError === "function") onError(error);
    }
  );
}
