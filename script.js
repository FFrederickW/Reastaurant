// ============================================
// DAPUR NUSANTARA — Restaurant Management
// script.js
// ============================================

// ======================== DATA STORE ========================
const USERS = [
  { username: "penjual", password: "penjual123", role: "penjual", name: "Admin Restoran" },
  { username: "pembeli", password: "pembeli123", role: "pembeli", name: "Derico" },
];

let products = [
  { id:"PRD001", nama:"Nasi Goreng Spesial", kategori:"Makanan Utama", harga:35000, stok:50, deskripsi:"Nasi goreng dengan telur, ayam, dan sayuran segar" },
  { id:"PRD002", nama:"Sate Ayam Madura", kategori:"Makanan Utama", harga:40000, stok:30, deskripsi:"10 tusuk sate ayam bumbu kacang" },
  { id:"PRD003", nama:"Rendang Daging", kategori:"Makanan Utama", harga:55000, stok:20, deskripsi:"Rendang daging sapi otentik Padang" },
  { id:"PRD004", nama:"Es Teh Manis", kategori:"Minuman", harga:8000, stok:100, deskripsi:"Teh manis dingin segar" },
  { id:"PRD005", nama:"Jus Alpukat", kategori:"Minuman", harga:18000, stok:40, deskripsi:"Jus alpukat segar dengan susu coklat" },
  { id:"PRD006", nama:"Sop Buntut", kategori:"Makanan Utama", harga:65000, stok:15, deskripsi:"Sop buntut sapi dengan kuah bening" },
  { id:"PRD007", nama:"Ayam Bakar Taliwang", kategori:"Makanan Utama", harga:45000, stok:25, deskripsi:"Ayam bakar bumbu Taliwang pedas" },
  { id:"PRD008", nama:"Es Jeruk Peras", kategori:"Minuman", harga:12000, stok:60, deskripsi:"Jeruk peras segar dengan es batu" },
  { id:"PRD009", nama:"Pisang Goreng Crispy", kategori:"Dessert", harga:15000, stok:35, deskripsi:"Pisang goreng renyah dengan topping coklat" },
  { id:"PRD010", nama:"Mie Goreng Jawa", kategori:"Makanan Utama", harga:30000, stok:45, deskripsi:"Mie goreng bumbu Jawa dengan telur dan sayuran" },
  { id:"PRD011", nama:"Kopi Susu Gula Aren", kategori:"Minuman", harga:22000, stok:50, deskripsi:"Kopi robusta dengan susu dan gula aren" },
  { id:"PRD012", nama:"Puding Mangga", kategori:"Dessert", harga:18000, stok:30, deskripsi:"Puding lembut rasa mangga harum manis" },
  { id:"PRD013", nama:"Gado-Gado Jakarta", kategori:"Makanan Utama", harga:28000, stok:20, deskripsi:"Gado-gado sayuran segar bumbu kacang" },
  { id:"PRD014", nama:"Es Campur", kategori:"Dessert", harga:20000, stok:40, deskripsi:"Es campur dengan buah segar dan sirup" },
  { id:"PRD015", nama:"Ikan Bakar Rica", kategori:"Makanan Utama", harga:50000, stok:18, deskripsi:"Ikan bakar bumbu rica-rica pedas Manado" },
  { id:"PRD016", nama:"Smoothie Bowl Acai", kategori:"Dessert", harga:32000, stok:15, deskripsi:"Acai bowl dengan granola dan buah segar" },
];

let session = null;
let currentPage = "dashboard";
let tableState = { search: "", searchField: "nama", page: 1, perPage: 5 };
let buyerViewMode = "grid";

const FOOD_ICONS = { "Makanan Utama": "🍛", "Minuman": "🥤", "Dessert": "🍰" };
const BADGE_CLASS = { "Makanan Utama": "badge-food", "Minuman": "badge-drink", "Dessert": "badge-dessert" };


// ======================== UTILITY ========================
function formatRupiah(n) {
  return "Rp " + Number(n).toLocaleString("id-ID");
}

function generateId() {
  const max = products.reduce(function(m, p) {
    var n = parseInt(p.id.replace("PRD", ""));
    return n > m ? n : m;
  }, 0);
  return "PRD" + String(max + 1).padStart(3, "0");
}

function showToast(msg, type) {
  type = type || "success";
  var t = document.createElement("div");
  t.className = "toast " + type;
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function() { t.style.animation = "fadeOut .3s ease forwards"; }, 2500);
  setTimeout(function() { t.remove(); }, 2900);
}

function getToday() {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
}


// ======================== SESSION & AUTH ========================
function handleLogin(e) {
  e.preventDefault();
  var u = document.getElementById("loginUsername").value.trim();
  var p = document.getElementById("loginPassword").value.trim();
  var valid = true;

  var fgu = document.getElementById("fg-username");
  var fgp = document.getElementById("fg-password");
  fgu.classList.remove("has-error");
  fgp.classList.remove("has-error");

  if (!u) { fgu.classList.add("has-error"); valid = false; }
  if (!p) { fgp.classList.add("has-error"); valid = false; }
  if (!valid) return false;

  var user = USERS.find(function(x) { return x.username === u && x.password === p; });
  if (!user) {
    var le = document.getElementById("loginError");
    le.style.display = "block";
    le.textContent = "Username atau password salah!";
    return false;
  }

  session = { username: user.username, role: user.role, name: user.name };
  sessionStorage.setItem("session", JSON.stringify(session));

  document.getElementById("loginPage").style.display = "none";
  document.getElementById("dashboardPage").style.display = "block";
  initDashboard();
  showToast("Login berhasil! Selamat datang, " + session.name);
  return false;
}

function handleLogout() {
  session = null;
  sessionStorage.removeItem("session");
  document.getElementById("dashboardPage").style.display = "none";
  document.getElementById("loginPage").style.display = "flex";
  document.getElementById("loginUsername").value = "";
  document.getElementById("loginPassword").value = "";
  document.getElementById("loginError").style.display = "none";
  document.getElementById("fg-username").classList.remove("has-error");
  document.getElementById("fg-password").classList.remove("has-error");
  showToast("Anda telah logout.", "info");
}

function checkSession() {
  var s = sessionStorage.getItem("session");
  if (s) {
    session = JSON.parse(s);
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("dashboardPage").style.display = "block";
    initDashboard();
  }
}

function protectPage() {
  if (!session || !sessionStorage.getItem("session")) {
    session = null;
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
    return false;
  }
  return true;
}


// ======================== DASHBOARD INIT ========================
function initDashboard() {
  if (!protectPage()) return;

  document.getElementById("sidebarAvatar").textContent = session.name.charAt(0).toUpperCase();
  document.getElementById("sidebarName").textContent = session.name;

  var rb = document.getElementById("sidebarRole");
  rb.textContent = session.role === "penjual" ? "Penjual" : "Pembeli";
  rb.className = "role-badge role-" + session.role;

  document.getElementById("topbarDate").textContent = getToday();

  buildNavigation();
  navigateTo("dashboard");
}

function buildNavigation() {
  var nav = document.getElementById("sidebarNav");
  var html = '<div class="nav-label">Menu Utama</div>';
  html += '<div class="nav-item" data-page="dashboard" onclick="navigateTo(\'dashboard\')"><span class="nav-icon">📊</span>Dashboard</div>';

  if (session.role === "penjual") {
    html += '<div class="nav-label">Manajemen</div>';
    html += '<div class="nav-item" data-page="kelola-produk" onclick="navigateTo(\'kelola-produk\')"><span class="nav-icon">📦</span>Kelola Produk</div>';
    html += '<div class="nav-item" data-page="laporan" onclick="navigateTo(\'laporan\')"><span class="nav-icon">📋</span>Laporan & Cetak</div>';
  } else {
    html += '<div class="nav-label">Menu Restoran</div>';
    html += '<div class="nav-item" data-page="lihat-produk" onclick="navigateTo(\'lihat-produk\')"><span class="nav-icon">🍽️</span>Lihat Menu</div>';
    html += '<div class="nav-item" data-page="cetak-pembeli" onclick="navigateTo(\'cetak-pembeli\')"><span class="nav-icon">🖨️</span>Cetak Data</div>';
  }
  nav.innerHTML = html;
}


// ======================== NAVIGATION ========================
function navigateTo(page) {
  if (!protectPage()) return;

  // Role-based access control
  if (session.role === "pembeli" && (page === "kelola-produk" || page === "laporan")) {
    showToast("Akses ditolak! Anda tidak memiliki izin.", "error");
    return;
  }
  if (session.role === "penjual" && (page === "lihat-produk" || page === "cetak-pembeli")) {
    showToast("Akses ditolak! Halaman khusus pembeli.", "error");
    return;
  }

  currentPage = page;

  document.querySelectorAll(".nav-item").forEach(function(n) { n.classList.remove("active"); });
  var activeNav = document.querySelector('.nav-item[data-page="' + page + '"]');
  if (activeNav) activeNav.classList.add("active");

  tableState = { search: "", searchField: "nama", page: 1, perPage: 5 };

  switch (page) {
    case "dashboard":     renderDashboard(); break;
    case "kelola-produk": renderKelolaProduk(); break;
    case "laporan":       renderLaporan(); break;
    case "lihat-produk":  renderLihatProduk(); break;
    case "cetak-pembeli": renderCetakPembeli(); break;
  }
}


// ======================== RENDER: DASHBOARD ========================
function renderDashboard() {
  document.getElementById("pageTitle").textContent = "Dashboard";
  var c = document.getElementById("pageContent");

  var totalProduk = products.length;
  var totalStok = products.reduce(function(s, p) { return s + p.stok; }, 0);
  var avgHarga = Math.round(products.reduce(function(s, p) { return s + p.harga; }, 0) / products.length);
  var kategoriCount = products.map(function(p) { return p.kategori; })
    .filter(function(v, i, a) { return a.indexOf(v) === i; }).length;

  if (session.role === "penjual") {
    var lowStockRows = products.filter(function(p) { return p.stok <= 20; }).map(function(p) {
      return '<tr><td>' + p.id + '</td><td>' + p.nama + '</td><td style="color:var(--red);font-weight:700">' + p.stok + '</td><td>' + formatRupiah(p.harga) + '</td></tr>';
    }).join("");

    c.innerHTML =
      '<div class="stats-grid">' +
        '<div class="stat-card"><div class="stat-icon" style="background:var(--blue-bg);color:var(--blue)">📦</div><div class="stat-value">' + totalProduk + '</div><div class="stat-label">Total Produk</div></div>' +
        '<div class="stat-card"><div class="stat-icon" style="background:var(--green-bg);color:var(--green)">📊</div><div class="stat-value">' + totalStok + '</div><div class="stat-label">Total Stok</div></div>' +
        '<div class="stat-card"><div class="stat-icon" style="background:#fef3e2;color:var(--gold-dark)">💰</div><div class="stat-value">' + formatRupiah(avgHarga) + '</div><div class="stat-label">Rata-rata Harga</div></div>' +
        '<div class="stat-card"><div class="stat-icon" style="background:#fce4ec;color:#c0392b">🏷️</div><div class="stat-value">' + kategoriCount + '</div><div class="stat-label">Kategori</div></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-header"><h3>Produk Stok Rendah (≤ 20)</h3></div>' +
        '<table><thead><tr><th>Kode</th><th>Nama</th><th>Stok</th><th>Harga</th></tr></thead>' +
        '<tbody>' + lowStockRows + '</tbody></table>' +
      '</div>';
  } else {
    c.innerHTML =
      '<div class="stats-grid">' +
        '<div class="stat-card"><div class="stat-icon" style="background:var(--blue-bg);color:var(--blue)">🍽️</div><div class="stat-value">' + totalProduk + '</div><div class="stat-label">Menu Tersedia</div></div>' +
        '<div class="stat-card"><div class="stat-icon" style="background:#fef3e2;color:var(--gold-dark)">💰</div><div class="stat-value">' + formatRupiah(avgHarga) + '</div><div class="stat-label">Rata-rata Harga</div></div>' +
        '<div class="stat-card"><div class="stat-icon" style="background:var(--green-bg);color:var(--green)">🏷️</div><div class="stat-value">' + kategoriCount + '</div><div class="stat-label">Kategori</div></div>' +
      '</div>' +
      '<div style="background:#fff;border-radius:var(--radius-lg);border:1px solid var(--cream3);padding:2rem;text-align:center">' +
        '<div style="font-size:3rem;margin-bottom:1rem">👋</div>' +
        '<h3 style="margin-bottom:.5rem">Halo, ' + session.name + '!</h3>' +
        '<p style="color:var(--text2)">Selamat datang di Dapur Nusantara. Silakan jelajahi menu kami.</p>' +
        '<button class="btn btn-primary" style="width:auto;margin-top:1.2rem;padding:12px 32px" onclick="navigateTo(\'lihat-produk\')">Lihat Menu Restoran →</button>' +
      '</div>';
  }
}


// ======================== RENDER: KELOLA PRODUK (PENJUAL CRUD) ========================
function renderKelolaProduk() {
  document.getElementById("pageTitle").textContent = "Kelola Produk";
  var c = document.getElementById("pageContent");

  c.innerHTML =
    '<div class="card">' +
      '<div class="card-header">' +
        '<h3>Daftar Produk</h3>' +
        '<div class="card-actions">' +
          '<div class="search-box">' +
            '<select id="searchField" onchange="tableState.searchField=this.value;tableState.page=1;updateTable()">' +
              '<option value="nama">Nama</option><option value="id">Kode</option><option value="kategori">Kategori</option>' +
            '</select>' +
            '<input type="text" id="searchInput" placeholder="Cari produk..." oninput="tableState.search=this.value;tableState.page=1;updateTable()">' +
          '</div>' +
          '<select id="perPageSelect" onchange="tableState.perPage=parseInt(this.value);tableState.page=1;updateTable()" style="padding:9px 12px;border:1.5px solid var(--cream3);border-radius:var(--radius);font-size:.82rem;background:#fff">' +
            '<option value="5">5/hal</option><option value="10">10/hal</option>' +
          '</select>' +
          '<button class="btn btn-sm" style="background:var(--gold);color:var(--dark);font-weight:700" onclick="openProductModal()">+ Tambah Produk</button>' +
        '</div>' +
      '</div>' +
      '<div id="productTableContainer"></div>' +
    '</div>';

  updateTable();
}

function getFilteredProducts() {
  var data = products.slice();
  var q = tableState.search.toLowerCase().trim();
  if (q) {
    data = data.filter(function(p) {
      if (tableState.searchField === "nama") return p.nama.toLowerCase().indexOf(q) >= 0;
      if (tableState.searchField === "id") return p.id.toLowerCase().indexOf(q) >= 0;
      if (tableState.searchField === "kategori") return p.kategori.toLowerCase().indexOf(q) >= 0;
      return true;
    });
  }
  return data;
}

function updateTable() {
  var filtered = getFilteredProducts();
  var total = filtered.length;
  var totalPages = Math.max(1, Math.ceil(total / tableState.perPage));
  if (tableState.page > totalPages) tableState.page = totalPages;
  var start = (tableState.page - 1) * tableState.perPage;
  var pageData = filtered.slice(start, start + tableState.perPage);

  var container = document.getElementById("productTableContainer");
  if (!container) return;

  var rows = "";
  if (pageData.length === 0) {
    rows = '<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text3)">Tidak ada data ditemukan</td></tr>';
  } else {
    rows = pageData.map(function(p) {
      return '<tr>' +
        '<td style="font-weight:600;color:var(--gold-dark)">' + p.id + '</td>' +
        '<td><strong>' + p.nama + '</strong><br><span style="font-size:.78rem;color:var(--text3)">' + p.deskripsi + '</span></td>' +
        '<td><span class="badge ' + (BADGE_CLASS[p.kategori] || '') + '">' + p.kategori + '</span></td>' +
        '<td style="font-weight:600">' + formatRupiah(p.harga) + '</td>' +
        '<td style="font-weight:700;color:' + (p.stok <= 20 ? 'var(--red)' : 'var(--green)') + '">' + p.stok + '</td>' +
        '<td><div class="actions-cell">' +
          '<button class="btn-icon" title="Edit" onclick="openProductModal(\'' + p.id + '\')">✏️</button>' +
          '<button class="btn-icon" title="Hapus" onclick="confirmDelete(\'' + p.id + '\')">🗑️</button>' +
          '<button class="btn-icon" title="Cetak" onclick="printDetail(\'' + p.id + '\')">🖨️</button>' +
        '</div></td></tr>';
    }).join("");
  }

  var pagHtml = '<button class="page-btn" ' + (tableState.page <= 1 ? 'disabled' : '') + ' onclick="tableState.page--;updateTable()">‹ Prev</button>';
  for (var i = 1; i <= totalPages; i++) {
    pagHtml += '<button class="page-btn ' + (i === tableState.page ? 'active' : '') + '" onclick="tableState.page=' + i + ';updateTable()">' + i + '</button>';
  }
  pagHtml += '<button class="page-btn" ' + (tableState.page >= totalPages ? 'disabled' : '') + ' onclick="tableState.page++;updateTable()">Next ›</button>';

  container.innerHTML =
    '<table>' +
      '<thead><tr><th>Kode</th><th>Nama Produk</th><th>Kategori</th><th>Harga</th><th>Stok</th><th style="width:140px">Aksi</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>' +
    '<div class="table-footer">' +
      '<span>Menampilkan ' + pageData.length + ' dari ' + total + ' data (Halaman ' + tableState.page + '/' + totalPages + ')</span>' +
      '<div class="pagination">' + pagHtml + '</div>' +
    '</div>';
}


// ======================== MODAL: TAMBAH / EDIT PRODUK ========================
function openProductModal(editId) {
  var isEdit = !!editId;
  var p = isEdit ? products.find(function(x) { return x.id === editId; }) : null;

  document.getElementById("modalTitle").textContent = isEdit ? "Edit Produk" : "Tambah Produk Baru";
  document.getElementById("modalBody").innerHTML =
    '<form id="productForm" onsubmit="return saveProduct(event, \'' + (editId || '') + '\')">' +
      '<div class="form-group" id="fg-pid">' +
        '<label>Kode Produk</label>' +
        '<input type="text" id="pId" value="' + (isEdit ? p.id : generateId()) + '" ' + (isEdit ? 'readonly style="background:var(--cream2)"' : '') + '>' +
        '<div class="error-msg">Kode produk wajib diisi</div>' +
      '</div>' +
      '<div class="form-group" id="fg-pnama">' +
        '<label>Nama Produk</label>' +
        '<input type="text" id="pNama" value="' + (isEdit ? p.nama : '') + '" placeholder="Contoh: Nasi Goreng Spesial">' +
        '<div class="error-msg">Nama produk wajib diisi</div>' +
      '</div>' +
      '<div class="form-group" id="fg-pkategori">' +
        '<label>Kategori</label>' +
        '<select id="pKategori">' +
          '<option value="">-- Pilih Kategori --</option>' +
          '<option value="Makanan Utama" ' + (isEdit && p.kategori === "Makanan Utama" ? "selected" : "") + '>Makanan Utama</option>' +
          '<option value="Minuman" ' + (isEdit && p.kategori === "Minuman" ? "selected" : "") + '>Minuman</option>' +
          '<option value="Dessert" ' + (isEdit && p.kategori === "Dessert" ? "selected" : "") + '>Dessert</option>' +
        '</select>' +
        '<div class="error-msg">Kategori wajib dipilih</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">' +
        '<div class="form-group" id="fg-pharga">' +
          '<label>Harga (Rp)</label>' +
          '<input type="number" id="pHarga" value="' + (isEdit ? p.harga : '') + '" placeholder="35000" min="0">' +
          '<div class="error-msg">Harga wajib diisi dan berupa angka</div>' +
        '</div>' +
        '<div class="form-group" id="fg-pstok">' +
          '<label>Stok</label>' +
          '<input type="number" id="pStok" value="' + (isEdit ? p.stok : '') + '" placeholder="50" min="0">' +
          '<div class="error-msg">Stok wajib diisi dan berupa angka</div>' +
        '</div>' +
      '</div>' +
      '<div class="form-group" id="fg-pdesc">' +
        '<label>Deskripsi</label>' +
        '<textarea id="pDesc" rows="3" placeholder="Deskripsi singkat produk...">' + (isEdit ? p.deskripsi : '') + '</textarea>' +
        '<div class="error-msg">Deskripsi wajib diisi</div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary" style="margin-top:.5rem">' + (isEdit ? "Simpan Perubahan" : "Tambah Produk") + '</button>' +
    '</form>';

  document.getElementById("modalFooter").innerHTML = "";
  openModal();
}

function saveProduct(e, editId) {
  e.preventDefault();
  var id = document.getElementById("pId").value.trim();
  var nama = document.getElementById("pNama").value.trim();
  var kategori = document.getElementById("pKategori").value;
  var harga = document.getElementById("pHarga").value;
  var stok = document.getElementById("pStok").value;
  var deskripsi = document.getElementById("pDesc").value.trim();

  // Reset errors
  var fields = ["fg-pid", "fg-pnama", "fg-pkategori", "fg-pharga", "fg-pstok", "fg-pdesc"];
  fields.forEach(function(fid) { document.getElementById(fid).classList.remove("has-error"); });

  var valid = true;
  if (!id) { document.getElementById("fg-pid").classList.add("has-error"); valid = false; }
  if (!nama) { document.getElementById("fg-pnama").classList.add("has-error"); valid = false; }
  if (!kategori) { document.getElementById("fg-pkategori").classList.add("has-error"); valid = false; }
  if (!harga || isNaN(harga) || Number(harga) < 0) { document.getElementById("fg-pharga").classList.add("has-error"); valid = false; }
  if (!stok || isNaN(stok) || Number(stok) < 0) { document.getElementById("fg-pstok").classList.add("has-error"); valid = false; }
  if (!deskripsi) { document.getElementById("fg-pdesc").classList.add("has-error"); valid = false; }

  if (!valid) { showToast("Harap lengkapi semua field dengan benar!", "error"); return false; }

  var data = { id: id, nama: nama, kategori: kategori, harga: Number(harga), stok: Number(stok), deskripsi: deskripsi };

  if (editId) {
    var idx = products.findIndex(function(p) { return p.id === editId; });
    if (idx >= 0) products[idx] = data;
    showToast("Produk berhasil diperbarui!");
  } else {
    if (products.find(function(p) { return p.id === id; })) {
      showToast("Kode produk sudah ada!", "error");
      return false;
    }
    products.push(data);
    showToast("Produk baru berhasil ditambahkan!");
  }

  closeModal();
  updateTable();
  return false;
}


// ======================== DELETE ========================
function confirmDelete(id) {
  var p = products.find(function(x) { return x.id === id; });

  document.getElementById("modalTitle").textContent = "Konfirmasi Hapus";
  document.getElementById("modalBody").innerHTML =
    '<div class="confirm-body">' +
      '<div class="icon">⚠️</div>' +
      '<h3>Hapus Produk?</h3>' +
      '<p>Produk <strong>' + p.nama + '</strong> (' + p.id + ') akan dihapus secara permanen.</p>' +
      '<div class="confirm-actions">' +
        '<button class="btn btn-secondary btn-sm" onclick="closeModal()">Batal</button>' +
        '<button class="btn btn-danger btn-sm" onclick="deleteProduct(\'' + id + '\')">Ya, Hapus</button>' +
      '</div>' +
    '</div>';
  document.getElementById("modalFooter").innerHTML = "";
  openModal();
}

function deleteProduct(id) {
  products = products.filter(function(p) { return p.id !== id; });
  closeModal();
  updateTable();
  showToast("Produk berhasil dihapus!");
}


// ======================== MODAL HELPERS ========================
function openModal() {
  document.getElementById("modalOverlay").classList.add("show");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("show");
}

document.getElementById("modalOverlay").addEventListener("click", function(e) {
  if (e.target === this) closeModal();
});


// ======================== RENDER: LAPORAN (PENJUAL) ========================
function renderLaporan() {
  document.getElementById("pageTitle").textContent = "Laporan & Cetak";
  var c = document.getElementById("pageContent");
  c.innerHTML =
    '<div class="stats-grid" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="card" style="padding:2rem;text-align:center;cursor:pointer" onclick="printDaftarProduk()">' +
        '<div style="font-size:2.5rem;margin-bottom:.8rem">📋</div>' +
        '<h3>Cetak Daftar Produk</h3>' +
        '<p style="color:var(--text2);font-size:.85rem;margin:.5rem 0 1rem">Cetak seluruh daftar produk dalam format tabel</p>' +
        '<button class="btn btn-sm" style="background:var(--gold);color:var(--dark)">🖨️ Print Sekarang</button>' +
      '</div>' +
      '<div class="card" style="padding:2rem;text-align:center;cursor:pointer" onclick="printRingkasan()">' +
        '<div style="font-size:2.5rem;margin-bottom:.8rem">📊</div>' +
        '<h3>Cetak Ringkasan Stok</h3>' +
        '<p style="color:var(--text2);font-size:.85rem;margin:.5rem 0 1rem">Cetak laporan ringkasan stok per kategori</p>' +
        '<button class="btn btn-sm" style="background:var(--gold);color:var(--dark)">🖨️ Print Sekarang</button>' +
      '</div>' +
    '</div>';
}


// ======================== RENDER: LIHAT PRODUK (PEMBELI) ========================
function renderLihatProduk() {
  document.getElementById("pageTitle").textContent = "Menu Restoran";
  var c = document.getElementById("pageContent");

  c.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:1.5rem">' +
      '<div class="search-box" style="flex:1;min-width:280px">' +
        '<select id="searchFieldBuyer" onchange="tableState.searchField=this.value;tableState.page=1;renderBuyerProducts()">' +
          '<option value="nama">Nama</option><option value="id">Kode</option><option value="kategori">Kategori</option>' +
        '</select>' +
        '<input type="text" id="searchInputBuyer" placeholder="Cari menu favorit..." oninput="tableState.search=this.value;tableState.page=1;renderBuyerProducts()" style="flex:1">' +
      '</div>' +
      '<div style="display:flex;gap:10px;align-items:center">' +
        '<div class="view-toggle">' +
          '<button class="' + (buyerViewMode === "grid" ? "active" : "") + '" onclick="buyerViewMode=\'grid\';renderBuyerProducts()">▦ Grid</button>' +
          '<button class="' + (buyerViewMode === "table" ? "active" : "") + '" onclick="buyerViewMode=\'table\';renderBuyerProducts()">☰ Tabel</button>' +
        '</div>' +
        '<select onchange="tableState.perPage=parseInt(this.value);tableState.page=1;renderBuyerProducts()" style="padding:8px 12px;border:1.5px solid var(--cream3);border-radius:var(--radius);font-size:.82rem;background:#fff">' +
          '<option value="8">8/hal</option><option value="12">12/hal</option>' +
        '</select>' +
      '</div>' +
    '</div>' +
    '<div id="buyerProductContainer"></div>';

  tableState.perPage = 8;
  renderBuyerProducts();
}

function renderBuyerProducts() {
  var filtered = getFilteredProducts();
  var total = filtered.length;
  var totalPages = Math.max(1, Math.ceil(total / tableState.perPage));
  if (tableState.page > totalPages) tableState.page = totalPages;
  var start = (tableState.page - 1) * tableState.perPage;
  var pageData = filtered.slice(start, start + tableState.perPage);

  var container = document.getElementById("buyerProductContainer");
  if (!container) return;

  var html = "";

  if (pageData.length === 0) {
    html = '<div style="text-align:center;padding:3rem;color:var(--text3)"><div style="font-size:3rem;margin-bottom:1rem">🔍</div><h3>Menu tidak ditemukan</h3><p>Coba kata kunci lain</p></div>';
  } else if (buyerViewMode === "grid") {
    html = '<div class="product-grid">' + pageData.map(function(p) {
      var bgColor = p.kategori === "Minuman" ? "#e8f4fd" : p.kategori === "Dessert" ? "#fce4ec" : "#fef3e2";
      return '<div class="product-card">' +
        '<div class="product-img" style="background:' + bgColor + '">' +
          (FOOD_ICONS[p.kategori] || '🍽️') +
          '<span class="cat-badge">' + p.kategori + '</span>' +
        '</div>' +
        '<div class="product-body">' +
          '<h4>' + p.nama + '</h4>' +
          '<p class="desc">' + p.deskripsi + '</p>' +
          '<div class="price">' + formatRupiah(p.harga) + '</div>' +
          '<div class="stock">Stok: ' + p.stok + ' tersedia</div>' +
        '</div>' +
        '<div class="product-footer">' +
          '<button class="btn btn-sm btn-secondary" onclick="printDetail(\'' + p.id + '\')">🖨️ Cetak</button>' +
        '</div></div>';
    }).join("") + '</div>';
  } else {
    html = '<div class="card"><table>' +
      '<thead><tr><th>Kode</th><th>Nama Menu</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Aksi</th></tr></thead>' +
      '<tbody>' + pageData.map(function(p) {
        return '<tr>' +
          '<td style="font-weight:600;color:var(--gold-dark)">' + p.id + '</td>' +
          '<td><strong>' + p.nama + '</strong></td>' +
          '<td><span class="badge ' + (BADGE_CLASS[p.kategori] || '') + '">' + p.kategori + '</span></td>' +
          '<td style="font-weight:600">' + formatRupiah(p.harga) + '</td>' +
          '<td>' + p.stok + '</td>' +
          '<td><button class="btn-icon" title="Cetak" onclick="printDetail(\'' + p.id + '\')">🖨️</button></td></tr>';
      }).join("") + '</tbody></table></div>';
  }

  // Pagination
  var pag = '<div class="table-footer" style="background:#fff;border-radius:0 0 var(--radius-lg) var(--radius-lg);border:1px solid var(--cream3);border-top:none;margin-top:' + (buyerViewMode === 'grid' ? '1rem' : '0') + '">' +
    '<span>Menampilkan ' + pageData.length + ' dari ' + total + ' menu (Halaman ' + tableState.page + '/' + totalPages + ')</span>' +
    '<div class="pagination">' +
      '<button class="page-btn" ' + (tableState.page <= 1 ? 'disabled' : '') + ' onclick="tableState.page--;renderBuyerProducts()">‹ Prev</button>';
  for (var i = 1; i <= totalPages; i++) {
    pag += '<button class="page-btn ' + (i === tableState.page ? 'active' : '') + '" onclick="tableState.page=' + i + ';renderBuyerProducts()">' + i + '</button>';
  }
  pag += '<button class="page-btn" ' + (tableState.page >= totalPages ? 'disabled' : '') + ' onclick="tableState.page++;renderBuyerProducts()">Next ›</button>' +
    '</div></div>';

  container.innerHTML = html + pag;
}


// ======================== RENDER: CETAK PEMBELI ========================
function renderCetakPembeli() {
  document.getElementById("pageTitle").textContent = "Cetak Data";
  var c = document.getElementById("pageContent");
  c.innerHTML =
    '<div class="stats-grid" style="grid-template-columns:repeat(2,1fr)">' +
      '<div class="card" style="padding:2rem;text-align:center;cursor:pointer" onclick="printDaftarProduk()">' +
        '<div style="font-size:2.5rem;margin-bottom:.8rem">📋</div>' +
        '<h3>Cetak Daftar Menu</h3>' +
        '<p style="color:var(--text2);font-size:.85rem;margin:.5rem 0 1rem">Cetak seluruh menu restoran</p>' +
        '<button class="btn btn-sm" style="background:var(--gold);color:var(--dark)">🖨️ Print Sekarang</button>' +
      '</div>' +
      '<div class="card" style="padding:2rem;text-align:center;cursor:pointer" onclick="printInvoice()">' +
        '<div style="font-size:2.5rem;margin-bottom:.8rem">🧾</div>' +
        '<h3>Cetak Invoice Contoh</h3>' +
        '<p style="color:var(--text2);font-size:.85rem;margin:.5rem 0 1rem">Cetak contoh invoice pembelian</p>' +
        '<button class="btn btn-sm" style="background:var(--gold);color:var(--dark)">🖨️ Print Sekarang</button>' +
      '</div>' +
    '</div>';
}


// ======================== PRINT FUNCTIONS ========================
function printDetail(id) {
  var p = products.find(function(x) { return x.id === id; });
  if (!p) return;
  var area = document.getElementById("printArea");
  area.style.display = "block";
  area.innerHTML =
    '<div style="max-width:500px;margin:0 auto;font-family:\'DM Sans\',sans-serif">' +
      '<div style="text-align:center;border-bottom:2px solid #c8a456;padding-bottom:1rem;margin-bottom:1.5rem">' +
        '<h1 style="font-family:\'Playfair Display\',serif;font-size:1.8rem;color:#1a1714">🍽️ Dapur Nusantara</h1>' +
        '<p style="color:#6b6358;font-size:.85rem">Detail Produk</p>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse">' +
        '<tr><td style="padding:8px 0;font-weight:600;width:120px;color:#6b6358">Kode</td><td style="padding:8px 0">' + p.id + '</td></tr>' +
        '<tr><td style="padding:8px 0;font-weight:600;color:#6b6358">Nama</td><td style="padding:8px 0">' + p.nama + '</td></tr>' +
        '<tr><td style="padding:8px 0;font-weight:600;color:#6b6358">Kategori</td><td style="padding:8px 0">' + p.kategori + '</td></tr>' +
        '<tr><td style="padding:8px 0;font-weight:600;color:#6b6358">Harga</td><td style="padding:8px 0;font-weight:700;color:#a07d2e">' + formatRupiah(p.harga) + '</td></tr>' +
        '<tr><td style="padding:8px 0;font-weight:600;color:#6b6358">Stok</td><td style="padding:8px 0">' + p.stok + '</td></tr>' +
        '<tr><td style="padding:8px 0;font-weight:600;color:#6b6358">Deskripsi</td><td style="padding:8px 0">' + p.deskripsi + '</td></tr>' +
      '</table>' +
      '<div style="text-align:center;margin-top:2rem;padding-top:1rem;border-top:1px solid #e6dfd2;font-size:.8rem;color:#9a9088">' +
        'Dicetak pada ' + getToday() + ' — Dapur Nusantara Restaurant Management System' +
      '</div>' +
    '</div>';
  window.print();
  setTimeout(function() { area.style.display = "none"; }, 500);
}

function printDaftarProduk() {
  var area = document.getElementById("printArea");
  area.style.display = "block";

  var rows = products.map(function(p, i) {
    return '<tr>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2">' + (i + 1) + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2">' + p.id + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2">' + p.nama + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2">' + p.kategori + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:right">' + formatRupiah(p.harga) + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:center">' + p.stok + '</td>' +
    '</tr>';
  }).join("");

  area.innerHTML =
    '<div style="font-family:\'DM Sans\',sans-serif">' +
      '<div style="text-align:center;border-bottom:2px solid #c8a456;padding-bottom:1rem;margin-bottom:1.5rem">' +
        '<h1 style="font-family:\'Playfair Display\',serif;font-size:1.8rem;color:#1a1714">🍽️ Dapur Nusantara</h1>' +
        '<p style="color:#6b6358;font-size:.85rem">Daftar Produk — ' + getToday() + '</p>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:.85rem">' +
        '<thead><tr style="background:#faf6ef">' +
          '<th style="padding:10px 12px;text-align:left;border:1px solid #e6dfd2">No</th>' +
          '<th style="padding:10px 12px;text-align:left;border:1px solid #e6dfd2">Kode</th>' +
          '<th style="padding:10px 12px;text-align:left;border:1px solid #e6dfd2">Nama Produk</th>' +
          '<th style="padding:10px 12px;text-align:left;border:1px solid #e6dfd2">Kategori</th>' +
          '<th style="padding:10px 12px;text-align:right;border:1px solid #e6dfd2">Harga</th>' +
          '<th style="padding:10px 12px;text-align:center;border:1px solid #e6dfd2">Stok</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>' +
      '<div style="margin-top:1rem;font-size:.82rem;color:#6b6358">Total: ' + products.length + ' produk</div>' +
      '<div style="text-align:center;margin-top:2rem;padding-top:1rem;border-top:1px solid #e6dfd2;font-size:.78rem;color:#9a9088">' +
        'Dapur Nusantara Restaurant Management System' +
      '</div>' +
    '</div>';

  window.print();
  setTimeout(function() { area.style.display = "none"; }, 500);
}

function printRingkasan() {
  var categories = ["Makanan Utama", "Minuman", "Dessert"];
  var summary = categories.map(function(cat) {
    var items = products.filter(function(p) { return p.kategori === cat; });
    return {
      kategori: cat,
      jumlah: items.length,
      totalStok: items.reduce(function(s, p) { return s + p.stok; }, 0),
      rataHarga: items.length ? Math.round(items.reduce(function(s, p) { return s + p.harga; }, 0) / items.length) : 0
    };
  });

  var area = document.getElementById("printArea");
  area.style.display = "block";

  var rows = summary.map(function(s) {
    return '<tr>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;font-weight:600">' + s.kategori + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:center">' + s.jumlah + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:center">' + s.totalStok + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:right">' + formatRupiah(s.rataHarga) + '</td>' +
    '</tr>';
  }).join("");

  area.innerHTML =
    '<div style="font-family:\'DM Sans\',sans-serif">' +
      '<div style="text-align:center;border-bottom:2px solid #c8a456;padding-bottom:1rem;margin-bottom:1.5rem">' +
        '<h1 style="font-family:\'Playfair Display\',serif;font-size:1.8rem;color:#1a1714">🍽️ Dapur Nusantara</h1>' +
        '<p style="color:#6b6358;font-size:.85rem">Laporan Ringkasan Stok — ' + getToday() + '</p>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:.85rem">' +
        '<thead><tr style="background:#faf6ef">' +
          '<th style="padding:10px 12px;text-align:left;border:1px solid #e6dfd2">Kategori</th>' +
          '<th style="padding:10px 12px;text-align:center;border:1px solid #e6dfd2">Jumlah Produk</th>' +
          '<th style="padding:10px 12px;text-align:center;border:1px solid #e6dfd2">Total Stok</th>' +
          '<th style="padding:10px 12px;text-align:right;border:1px solid #e6dfd2">Rata-rata Harga</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>' +
      '<div style="text-align:center;margin-top:2rem;padding-top:1rem;border-top:1px solid #e6dfd2;font-size:.78rem;color:#9a9088">' +
        'Dapur Nusantara Restaurant Management System' +
      '</div>' +
    '</div>';

  window.print();
  setTimeout(function() { area.style.display = "none"; }, 500);
}

function printInvoice() {
  var sampleItems = products.slice(0, 3);
  var total = sampleItems.reduce(function(s, p) { return s + p.harga; }, 0);
  var area = document.getElementById("printArea");
  area.style.display = "block";

  var rows = sampleItems.map(function(p) {
    return '<tr>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2">' + p.nama + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:center">1</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:right">' + formatRupiah(p.harga) + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e6dfd2;text-align:right">' + formatRupiah(p.harga) + '</td>' +
    '</tr>';
  }).join("");

  area.innerHTML =
    '<div style="max-width:500px;margin:0 auto;font-family:\'DM Sans\',sans-serif">' +
      '<div style="text-align:center;border-bottom:2px solid #c8a456;padding-bottom:1rem;margin-bottom:1.5rem">' +
        '<h1 style="font-family:\'Playfair Display\',serif;font-size:1.8rem;color:#1a1714">🍽️ Dapur Nusantara</h1>' +
        '<p style="color:#6b6358;font-size:.85rem">Invoice Pembelian</p>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;margin-bottom:1.5rem;font-size:.85rem">' +
        '<div><strong>Invoice:</strong> INV-' + Date.now().toString().slice(-6) + '<br><strong>Pelanggan:</strong> ' + (session ? session.name : 'Guest') + '</div>' +
        '<div style="text-align:right"><strong>Tanggal:</strong> ' + getToday() + '</div>' +
      '</div>' +
      '<table style="width:100%;border-collapse:collapse;font-size:.85rem">' +
        '<thead><tr style="background:#faf6ef">' +
          '<th style="padding:10px 12px;text-align:left;border:1px solid #e6dfd2">Menu</th>' +
          '<th style="padding:10px 12px;text-align:center;border:1px solid #e6dfd2">Qty</th>' +
          '<th style="padding:10px 12px;text-align:right;border:1px solid #e6dfd2">Harga</th>' +
          '<th style="padding:10px 12px;text-align:right;border:1px solid #e6dfd2">Subtotal</th>' +
        '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
        '<tfoot><tr style="font-weight:700">' +
          '<td colspan="3" style="padding:10px 12px;border:1px solid #e6dfd2;text-align:right">TOTAL</td>' +
          '<td style="padding:10px 12px;border:1px solid #e6dfd2;text-align:right;color:#a07d2e;font-size:1.1rem">' + formatRupiah(total) + '</td>' +
        '</tr></tfoot>' +
      '</table>' +
      '<div style="text-align:center;margin-top:2rem;padding-top:1rem;border-top:1px solid #e6dfd2">' +
        '<p style="font-size:.85rem;font-weight:600">Terima kasih telah berkunjung!</p>' +
        '<p style="font-size:.78rem;color:#9a9088;margin-top:4px">Dapur Nusantara — Cita Rasa Nusantara di Setiap Sajian</p>' +
      '</div>' +
    '</div>';

  window.print();
  setTimeout(function() { area.style.display = "none"; }, 500);
}


// ======================== BROWSER BACK PROTECTION ========================
history.pushState(null, null, location.href);
window.addEventListener("popstate", function() {
  history.pushState(null, null, location.href);
  if (!sessionStorage.getItem("session")) {
    session = null;
    document.getElementById("dashboardPage").style.display = "none";
    document.getElementById("loginPage").style.display = "flex";
  }
});


// ======================== INIT ON LOAD ========================
checkSession();