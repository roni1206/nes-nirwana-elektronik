<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Portal Internal Teknisi — NES Nirwana Elektronik Servis</title>
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="googlebot" content="noindex, nofollow" />
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" />
  <style>
    :root {
      --primary: #0f172a;
      --accent: #0284c7;
      --bg: #f1f5f9;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #1e293b;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .top-bar {
      background: var(--primary);
      color: #ffffff;
      padding: 10px 14px;
      flex-shrink: 0;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
      z-index: 10;
    }
    .main-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 12px 14px 20px;
    }
    .bottom-bar {
      background: #ffffff;
      border-top: 1px solid #cbd5e1;
      padding: 10px 14px;
      flex-shrink: 0;
      display: flex;
      gap: 8px;
      z-index: 10;
    }
    .stat-card {
      background: #ffffff;
      border-radius: 10px;
      padding: 10px 8px;
      border: 1px solid #e2e8f0;
    }
    .ticket-card {
      background: #ffffff;
      border-radius: 10px;
      padding: 12px;
      margin-bottom: 10px;
      border-left: 4px solid var(--accent);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    }
    .ticket-card.status-menunggu { border-left-color: #f59e0b; }
    .ticket-card.status-proses { border-left-color: #0284c7; }
    .ticket-card.status-selesai { border-left-color: #16a34a; }
    .ticket-card.status-diambil { border-left-color: #64748b; }

    #loginOverlay {
      position: fixed;
      inset: 0;
      background: var(--primary);
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 9999;
    }
    #loginOverlay.is-hidden {
      display: none !important;
    }
  </style>
</head>
<body>

  <!-- Overlay Login Firebase Authentication -->
  <div id="loginOverlay" role="dialog" aria-modal="true" aria-labelledby="loginTitle">
    <div class="card text-dark p-4 shadow border-0" style="max-width: 380px; width: 100%; border-radius: 14px;">
      <h5 id="loginTitle" class="fw-bold mb-1">Login Teknisi NES</h5>
      <p class="text-muted small mb-3">Masuk dengan akun Firebase Authentication teknisi.</p>
      <form id="authLoginForm">
        <div class="mb-2">
          <label for="techEmail" class="form-label small fw-semibold">Email Teknisi</label>
          <input type="email" id="techEmail" class="form-control" placeholder="teknisi@domain.com" required autocomplete="username" />
        </div>
        <div class="mb-3">
          <label for="techPassword" class="form-label small fw-semibold">Kata Sandi</label>
          <input type="password" id="techPassword" class="form-control" placeholder="••••••••" required autocomplete="current-password" />
          <div id="loginError" class="text-danger small mt-1 d-none"></div>
        </div>
        <button type="submit" id="btnLoginSubmit" class="btn btn-primary w-100 fw-semibold">Masuk Dashboard</button>
      </form>
      <div class="mt-3 pt-2 border-top text-center">
        <a href="index.html" class="small text-decoration-none">Kembali ke Halaman Publik</a>
      </div>
    </div>
  </div>

  <!-- 1. Top Header & Filter -->
  <header class="top-bar">
    <div class="d-flex justify-content-between align-items-center mb-2">
      <div>
        <div class="fw-bold" style="font-size: 15px;">NES — Dashboard Teknisi</div>
        <div id="syncStatus" class="text-info" style="font-size: 11px;">Memeriksa sesi login...</div>
      </div>
      <div class="d-flex gap-1">
        <button type="button" id="btnExportCsv" class="btn btn-outline-light btn-sm" style="font-size: 12px;">Export CSV</button>
        <button type="button" id="btnLogout" class="btn btn-danger btn-sm" style="font-size: 12px;">Keluar</button>
      </div>
    </div>
    <div class="row g-2">
      <div class="col-7">
        <input type="search" id="searchInput" class="form-control form-control-sm" placeholder="Cari tiket, nama, HP, unit..." />
      </div>
      <div class="col-5">
        <select id="filterStatus" class="form-select form-select-sm" aria-label="Filter status servis">
          <option value="ALL">Semua Status</option>
          <option value="Menunggu Cek">Menunggu Cek</option>
          <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
          <option value="Menunggu Sparepart">Menunggu Sparepart</option>
          <option value="Selesai">Selesai</option>
          <option value="Sudah Diambil">Sudah Diambil</option>
        </select>
      </div>
    </div>
  </header>

  <!-- 2. Main Scrollable Content -->
  <main class="main-scroll" id="mainScroll">
    <div class="row g-2 mb-3 text-center">
      <div class="col-4">
        <div class="stat-card">
          <div class="small text-muted">Antrean</div>
          <div class="fw-bold fs-5 text-warning" id="countPending">0</div>
        </div>
      </div>
      <div class="col-4">
        <div class="stat-card">
          <div class="small text-muted">Proses</div>
          <div class="fw-bold fs-5 text-primary" id="countProcess">0</div>
        </div>
      </div>
      <div class="col-4">
        <div class="stat-card">
          <div class="small text-muted">Selesai</div>
          <div class="fw-bold fs-5 text-success" id="countDone">0</div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm mb-3" style="border-radius: 12px;">
      <div class="card-body p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h6 class="fw-bold mb-0" id="formTitle">Input Unit Masuk / Edit Tiket</h6>
          <span class="badge bg-secondary" id="ticketBadge">Tiket Baru</span>
        </div>

        <form id="serviceForm">
          <div class="row g-2">
            <div class="col-6">
              <label for="ticketCode" class="form-label small mb-1">No. Tiket</label>
              <input type="text" id="ticketCode" class="form-control form-control-sm fw-bold bg-light" readonly />
            </div>
            <div class="col-6">
              <label for="tanggalMasuk" class="form-label small mb-1">Tanggal Masuk</label>
              <input type="date" id="tanggalMasuk" class="form-control form-control-sm" required />
            </div>
            <div class="col-6">
              <label for="customerName" class="form-label small mb-1">Nama Pelanggan</label>
              <input type="text" id="customerName" class="form-control form-control-sm" placeholder="Nama pelanggan" required />
            </div>
            <div class="col-6">
              <label for="customerWa" class="form-label small mb-1">No. WhatsApp</label>
              <input type="tel" id="customerWa" class="form-control form-control-sm" placeholder="08xxxxxxxxxx" required />
            </div>
            <div class="col-6">
              <label for="deviceUnit" class="form-label small mb-1">Jenis &amp; Merk Unit</label>
              <input type="text" id="deviceUnit" class="form-control form-control-sm" placeholder="TV LED LG 43 Inch" required />
            </div>
            <div class="col-6">
              <label for="serviceStatus" class="form-label small mb-1">Status Servis</label>
              <select id="serviceStatus" class="form-select form-select-sm">
                <option value="Menunggu Cek">Menunggu Cek</option>
                <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
                <option value="Menunggu Sparepart">Menunggu Sparepart</option>
                <option value="Selesai">Selesai</option>
                <option value="Sudah Diambil">Sudah Diambil</option>
              </select>
            </div>
            <div class="col-12">
              <label for="complaint" class="form-label small mb-1">Keluhan / Diagnosa Teknisi</label>
              <textarea id="complaint" class="form-control form-control-sm" rows="2" placeholder="Diagnosa kerusakan, tindakan perbaikan, dan hasil uji..." required></textarea>
            </div>
            <div class="col-6">
              <label for="serviceCost" class="form-label small mb-1">Estimasi / Total Biaya (Rp)</label>
              <input type="number" id="serviceCost" class="form-control form-control-sm" placeholder="0" min="0" />
            </div>
            <div class="col-6">
              <label for="warrantyDays" class="form-label small mb-1">Garansi (Hari)</label>
              <input type="number" id="warrantyDays" class="form-control form-control-sm" value="30" min="0" />
            </div>
          </div>
        </form>
      </div>
    </div>

    <div class="d-flex justify-content-between align-items-center mb-2">
      <h6 class="fw-bold mb-0">Daftar Antrean &amp; Riwayat Unit</h6>
      <span class="small text-muted" id="totalShown">0 unit</span>
    </div>
    <div id="ticketList">
      <div class="text-center text-muted small py-4 bg-white rounded-3 border">Menunggu login teknisi...</div>
    </div>
  </main>

  <!-- 3. Bottom Action Bar -->
  <footer class="bottom-bar">
    <button type="button" id="btnResetForm" class="btn btn-outline-secondary w-50 fw-semibold">Reset Form</button>
    <button type="button" id="btnSaveTicket" class="btn btn-primary w-50 fw-semibold">Simpan Data</button>
  </footer>

  <script type="module">
    import {
      getLocalTodayDate,
      generateTicketCode,
      loginTechnician,
      logoutTechnician,
      subscribeAuthState,
      saveTicketCloud,
      deleteTicketCloud,
      subscribeTickets
    } from "./firebase-tickets.js";

    let allTickets = [];
    let unsubscribeTicketsFn = null;

    const loginOverlay = document.getElementById("loginOverlay");
    const authLoginForm = document.getElementById("authLoginForm");
    const techEmail = document.getElementById("techEmail");
    const techPassword = document.getElementById("techPassword");
    const loginError = document.getElementById("loginError");
    const btnLoginSubmit = document.getElementById("btnLoginSubmit");
    const btnLogout = document.getElementById("btnLogout");
    const syncStatus = document.getElementById("syncStatus");
    const mainScroll = document.getElementById("mainScroll");
    const btnSaveTicket = document.getElementById("btnSaveTicket");

    function escapeHtml(text) {
      return String(text || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    function formatRupiah(amount) {
      return "Rp " + (Number(amount) || 0).toLocaleString("id-ID");
    }

    function normalizeWaNumber(phone) {
      let digits = String(phone || "").replace(/\D/g, "");
      if (digits.startsWith("0")) digits = "62" + digits.slice(1);
      return digits;
    }

    function buildWhatsAppLink(item) {
      const wa = normalizeWaNumber(item.customerWa);
      const msg =
        `Halo *${item.customerName}*,\n` +
        `Update servis dari *NES Nirwana Elektronik Servis* (Bogor):\n\n` +
        `• No. Tiket: *${item.ticketCode}*\n` +
        `• Tanggal Masuk: ${item.tanggalMasuk}\n` +
        `• Unit: ${item.deviceUnit}\n` +
        `• Status: *${item.serviceStatus}*\n` +
        `• Diagnosa / Catatan: ${item.complaint}\n` +
        `• Biaya: *${formatRupiah(item.serviceCost)}*\n` +
        `• Garansi: ${Number(item.warrantyDays) || 0} hari`;
      return `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
    }

    function getStatusCardClass(status) {
      if (status === "Menunggu Cek") return "status-menunggu";
      if (status === "Sedang Dikerjakan" || status === "Menunggu Sparepart") return "status-proses";
      if (status === "Selesai") return "status-selesai";
      return "status-diambil";
    }

    function getStatusBadgeClass(status) {
      if (status === "Menunggu Cek") return "bg-warning text-dark";
      if (status === "Sedang Dikerjakan") return "bg-primary";
      if (status === "Menunggu Sparepart") return "bg-info text-dark";
      if (status === "Selesai") return "bg-success";
      return "bg-secondary";
    }

    function resetServiceForm() {
      document.getElementById("serviceForm").reset();
      document.getElementById("ticketCode").value = generateTicketCode();
      document.getElementById("tanggalMasuk").value = getLocalTodayDate();
      document.getElementById("serviceStatus").value = "Menunggu Cek";
      document.getElementById("warrantyDays").value = "30";
      document.getElementById("formTitle").textContent = "Input Unit Masuk / Edit Tiket";
      const badge = document.getElementById("ticketBadge");
      badge.textContent = "Tiket Baru";
      badge.className = "badge bg-secondary";
    }

    function renderTickets() {
      const keyword = String(document.getElementById("searchInput").value || "").trim().toLowerCase();
      const statusFilter = document.getElementById("filterStatus").value;

      document.getElementById("countPending").textContent =
        allTickets.filter((t) => t.serviceStatus === "Menunggu Cek").length;
      document.getElementById("countProcess").textContent =
        allTickets.filter((t) => t.serviceStatus === "Sedang Dikerjakan" || t.serviceStatus === "Menunggu Sparepart").length;
      document.getElementById("countDone").textContent =
        allTickets.filter((t) => t.serviceStatus === "Selesai" || t.serviceStatus === "Sudah Diambil").length;

      const filtered = allTickets.filter((item) => {
        const matchStatus = statusFilter === "ALL" || item.serviceStatus === statusFilter;
        const matchKeyword =
          !keyword ||
          String(item.ticketCode || "").toLowerCase().includes(keyword) ||
          String(item.customerName || "").toLowerCase().includes(keyword) ||
          String(item.customerWa || "").toLowerCase().includes(keyword) ||
          String(item.deviceUnit || "").toLowerCase().includes(keyword) ||
          String(item.complaint || "").toLowerCase().includes(keyword);
        return matchStatus && matchKeyword;
      });

      document.getElementById("totalShown").textContent = `${filtered.length} unit`;
      const container = document.getElementById("ticketList");

      if (!filtered.length) {
        container.innerHTML =
          '<div class="text-center text-muted small py-4 bg-white rounded-3 border">Belum ada data servis yang cocok.</div>';
        return;
      }

      container.innerHTML = filtered.map((item) => `
        <div class="ticket-card ${getStatusCardClass(item.serviceStatus)}">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <div>
              <span class="fw-bold small text-primary">${escapeHtml(item.ticketCode)}</span>
              <span class="text-muted small"> • ${escapeHtml(item.tanggalMasuk)}</span>
            </div>
            <span class="badge ${getStatusBadgeClass(item.serviceStatus)}">${escapeHtml(item.serviceStatus)}</span>
          </div>
          <div class="fw-bold">${escapeHtml(item.customerName)}
            <span class="fw-normal text-muted small">(${escapeHtml(item.customerWa)})</span>
          </div>
          <div class="small fw-semibold text-dark mt-1">${escapeHtml(item.deviceUnit)}</div>
          <div class="small text-muted mt-1">${escapeHtml(item.complaint)}</div>
          <div class="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
            <div class="fw-bold small">${formatRupiah(item.serviceCost)}</div>
            <div class="d-flex gap-1">
              <a href="${buildWhatsAppLink(item)}" target="_blank" rel="noopener noreferrer" class="btn btn-success btn-sm py-0 px-2" style="font-size: 12px;">Kirim WA</a>
              <button type="button" class="btn btn-outline-primary btn-sm py-0 px-2 btn-edit" data-code="${escapeHtml(item.ticketCode)}" style="font-size: 12px;">Edit</button>
              <button type="button" class="btn btn-outline-danger btn-sm py-0 px-2 btn-delete" data-code="${escapeHtml(item.ticketCode)}" style="font-size: 12px;">Hapus</button>
            </div>
          </div>
        </div>
      `).join("");
    }

    authLoginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      loginError.classList.add("d-none");
      btnLoginSubmit.disabled = true;
      btnLoginSubmit.textContent = "Memeriksa akun...";
      try {
        await loginTechnician(techEmail.value, techPassword.value);
        techPassword.value = "";
      } catch (err) {
        loginError.textContent = "Login gagal: " + (err.message || "Periksa email & kata sandi.");
        loginError.classList.remove("d-none");
      } finally {
        btnLoginSubmit.disabled = false;
        btnLoginSubmit.textContent = "Masuk Dashboard";
      }
    });

    btnLogout.addEventListener("click", async () => {
      if (typeof unsubscribeTicketsFn === "function") {
        unsubscribeTicketsFn();
        unsubscribeTicketsFn = null;
      }
      allTickets = [];
      await logoutTechnician();
    });

    btnSaveTicket.addEventListener("click", async () => {
      const customerName = document.getElementById("customerName").value.trim();
      const customerWa = document.getElementById("customerWa").value.trim();
      const deviceUnit = document.getElementById("deviceUnit").value.trim();
      const complaint = document.getElementById("complaint").value.trim();

      if (!customerName || !customerWa || !deviceUnit || !complaint) {
        alert("Lengkapi Nama Pelanggan, No. WhatsApp, Unit, dan Keluhan/Diagnosa.");
        return;
      }

      const record = {
        ticketCode: document.getElementById("ticketCode").value.trim() || generateTicketCode(),
        tanggalMasuk: document.getElementById("tanggalMasuk").value || getLocalTodayDate(),
        customerName,
        customerWa,
        deviceUnit,
        serviceStatus: document.getElementById("serviceStatus").value,
        complaint,
        serviceCost: Number(document.getElementById("serviceCost").value) || 0,
        warrantyDays: Number(document.getElementById("warrantyDays").value) || 0
      };

      btnSaveTicket.disabled = true;
      btnSaveTicket.textContent = "Menyimpan...";
      try {
        await saveTicketCloud(record);
        resetServiceForm();
      } catch (err) {
        alert("Gagal menyimpan: " + (err.message || err));
      } finally {
        btnSaveTicket.disabled = false;
        btnSaveTicket.textContent = "Simpan Data";
      }
    });

    document.getElementById("ticketList").addEventListener("click", async (event) => {
      const editBtn = event.target.closest(".btn-edit");
      if (editBtn) {
        const code = editBtn.getAttribute("data-code");
        const item = allTickets.find((t) => String(t.ticketCode) === String(code));
        if (!item) return;

        document.getElementById("ticketCode").value = item.ticketCode;
        document.getElementById("tanggalMasuk").value = item.tanggalMasuk || getLocalTodayDate();
        document.getElementById("customerName").value = item.customerName;
        document.getElementById("customerWa").value = item.customerWa;
        document.getElementById("deviceUnit").value = item.deviceUnit;
        document.getElementById("serviceStatus").value = item.serviceStatus;
        document.getElementById("complaint").value = item.complaint;
        document.getElementById("serviceCost").value = item.serviceCost;
        document.getElementById("warrantyDays").value = item.warrantyDays != null ? item.warrantyDays : 30;
        document.getElementById("formTitle").textContent = "Edit Data Tiket";
        const badge = document.getElementById("ticketBadge");
        badge.textContent = item.ticketCode;
        badge.className = "badge bg-primary";
        mainScroll.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const deleteBtn = event.target.closest(".btn-delete");
      if (deleteBtn) {
        const code = deleteBtn.getAttribute("data-code");
        if (!confirm(`Hapus tiket ${code} secara permanen?`)) return;
        try {
          await deleteTicketCloud(code);
        } catch (err) {
          alert("Gagal menghapus: " + (err.message || err));
        }
      }
    });

    document.getElementById("btnExportCsv").addEventListener("click", () => {
      if (!allTickets.length) {
        alert("Belum ada data untuk diexport.");
        return;
      }
      const headers = ["No Tiket", "Tanggal Masuk", "Pelanggan", "WhatsApp", "Unit", "Status", "Keluhan/Diagnosa", "Biaya", "Garansi (Hari)"];
      const rows = allTickets.map((t) => [
        t.ticketCode,
        t.tanggalMasuk,
        t.customerName,
        t.customerWa,
        t.deviceUnit,
        t.serviceStatus,
        '"' + String(t.complaint || "").replace(/"/g, '""') + '"',
        t.serviceCost,
        t.warrantyDays
      ]);
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `NES-Servis-${getLocalTodayDate()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("btnResetForm").addEventListener("click", resetServiceForm);
    document.getElementById("searchInput").addEventListener("input", renderTickets);
    document.getElementById("filterStatus").addEventListener("change", renderTickets);

    resetServiceForm();

    subscribeAuthState((user) => {
      if (typeof unsubscribeTicketsFn === "function") {
        unsubscribeTicketsFn();
        unsubscribeTicketsFn = null;
      }

      if (user) {
        loginOverlay.classList.add("is-hidden");
        syncStatus.textContent = `Login: ${user.email || "Teknisi"} • Sinkronisasi aktif`;
        syncStatus.className = "text-success fw-semibold";
        unsubscribeTicketsFn = subscribeTickets(
          (list) => {
            allTickets = list;
            renderTickets();
          },
          (err) => {
            syncStatus.textContent = "Error database: " + (err.code || err.message);
            syncStatus.className = "text-danger fw-semibold";
          }
        );
      } else {
        allTickets = [];
        renderTickets();
        syncStatus.textContent = "Belum login teknisi";
        syncStatus.className = "text-warning fw-semibold";
        loginOverlay.classList.remove("is-hidden");
      }
    });
  </script>
</body>
</html>
