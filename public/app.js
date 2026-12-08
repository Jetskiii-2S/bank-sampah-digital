const state = {
  token: localStorage.getItem('bs_token') || null,
  user: null,
  currentTab: 'dashboard',
  locations: [],
};

const $ = (id) => document.getElementById(id);

const esc = (val) =>
  String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const formatRp = (num) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
    Number(num || 0)
  );

const formatDate = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
};

const statusBadge = (status) => {
  const map = {
    completed: 'badge-green',
    approved: 'badge-green',
    pending: 'badge-yellow',
    rejected: 'badge-red',
    cancelled: 'badge-red',
  };
  return `<span class="badge ${map[status] || 'badge-yellow'}">${esc(status)}</span>`;
};

function showToast(message, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  $('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3600);
}

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg =
      data.errors && data.errors.length
        ? `${data.message}: ${data.errors.map((e) => e.message).join(', ')}`
        : data.message || `Request gagal (${res.status})`;
    throw new Error(errMsg);
  }
  return data;
}

// ---------- AUTH ----------
async function loadPublicLocations() {
  try {
    const res = await api('/bank-sampah?is_active=true');
    state.locations = res.data || [];
    const sel = $('reg-bank');
    if (sel) {
      sel.innerHTML =
        '<option value="">-- Pilih Lokasi --</option>' +
        state.locations.map((l) => `<option value="${l.id}">${esc(l.name)}</option>`).join('');
    }
  } catch {
    state.locations = [];
  }
}

function switchAuthTab(mode) {
  const isLogin = mode === 'login';
  $('tab-login').classList.toggle('active', isLogin);
  $('tab-register').classList.toggle('active', !isLogin);
  $('login-form').classList.toggle('hidden', !isLogin);
  $('register-form').classList.toggle('hidden', isLogin);
}

async function handleLogin(e) {
  e.preventDefault();
  try {
    const res = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: $('login-email').value.trim(),
        password: $('login-password').value,
      }),
    });
    state.token = res.data.token;
    localStorage.setItem('bs_token', state.token);
    showToast('Login berhasil');
    await bootApp();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  try {
    const bankVal = $('reg-bank').value;
    const res = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: $('reg-name').value.trim(),
        email: $('reg-email').value.trim(),
        password: $('reg-password').value,
        phone: $('reg-phone').value.trim() || null,
        address: $('reg-address').value.trim() || null,
        bank_sampah_id: bankVal ? Number(bankVal) : null,
      }),
    });
    state.token = res.data.token;
    localStorage.setItem('bs_token', state.token);
    showToast('Registrasi berhasil! Selamat datang.');
    await bootApp();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function logout() {
  state.token = null;
  state.user = null;
  localStorage.removeItem('bs_token');
  $('app-view').classList.add('hidden');
  $('auth-view').classList.remove('hidden');
}

// ---------- NAVIGATION ----------
function getNavItems(role) {
  if (role === 'nasabah') {
    return [
      { id: 'dashboard', label: 'Dompet & Ringkasan', subtitle: 'Saldo, poin, dan riwayat mutasi' },
      { id: 'deposits', label: 'Riwayat Setoran', subtitle: 'Daftar setoran sampah Anda' },
      { id: 'withdrawals', label: 'Tarik Saldo', subtitle: 'Ajukan dan pantau penarikan saldo' },
      { id: 'rewards', label: 'Tukar Poin', subtitle: 'Katalog hadiah & sembako' },
    ];
  }
  if (role === 'petugas') {
    return [
      { id: 'dashboard', label: 'Catat Setoran', subtitle: 'Input setoran sampah nasabah' },
      { id: 'deposits', label: 'Daftar Setoran', subtitle: 'Riwayat setoran masuk' },
      { id: 'withdrawals', label: 'Proses Penarikan', subtitle: 'Validasi pencairan saldo nasabah' },
      { id: 'redemptions', label: 'Proses Penukaran', subtitle: 'Validasi penukaran hadiah poin' },
      { id: 'reports', label: 'Laporan', subtitle: 'Ringkasan setoran & jenis sampah' },
    ];
  }
  // admin
  return [
    { id: 'dashboard', label: 'Laporan & Ringkasan', subtitle: 'Statistik operasional Bank Sampah' },
    { id: 'deposits', label: 'Setoran Sampah', subtitle: 'Catat & pantau setoran nasabah' },
    { id: 'withdrawals', label: 'Penarikan Saldo', subtitle: 'Proses pengajuan penarikan' },
    { id: 'redemptions', label: 'Penukaran Poin', subtitle: 'Proses penukaran hadiah' },
    { id: 'waste-types', label: 'Jenis & Harga Sampah', subtitle: 'Kelola kategori, jenis, dan tarif' },
    { id: 'rewards', label: 'Katalog Hadiah', subtitle: 'Kelola hadiah & stok sembako' },
    { id: 'locations', label: 'Lokasi Bank Sampah', subtitle: 'Kelola unit bank sampah' },
    { id: 'users', label: 'Pengguna', subtitle: 'Kelola admin, petugas, dan nasabah' },
  ];
}

function renderNav() {
  const role = state.user.role.name;
  const items = getNavItems(role);
  if (!items.some((i) => i.id === state.currentTab)) {
    state.currentTab = items[0].id;
  }

  $('sidebar-nav').innerHTML = items
    .map(
      (item) =>
        `<button class="nav-item ${item.id === state.currentTab ? 'active' : ''}" data-tab="${
          item.id
        }" type="button">${esc(item.label)}</button>`
    )
    .join('');

  $('sidebar-nav').querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.currentTab = btn.dataset.tab;
      renderNav();
      renderCurrentTab();
    });
  });

  const activeItem = items.find((i) => i.id === state.currentTab);
  $('page-title').textContent = activeItem.label;
  $('page-subtitle').textContent = activeItem.subtitle;
}

// ---------- RENDER TABS ----------
async function renderCurrentTab() {
  const container = $('view-content');
  container.innerHTML = '<div class="card muted">Memuat data...</div>';
  const role = state.user.role.name;

  try {
    if (role === 'nasabah') {
      if (state.currentTab === 'dashboard') await renderNasabahDashboard(container);
      else if (state.currentTab === 'deposits') await renderDepositsList(container);
      else if (state.currentTab === 'withdrawals') await renderNasabahWithdrawals(container);
      else if (state.currentTab === 'rewards') await renderNasabahRewards(container);
    } else if (role === 'petugas') {
      if (state.currentTab === 'dashboard') await renderRecordDeposit(container);
      else if (state.currentTab === 'deposits') await renderDepositsList(container);
      else if (state.currentTab === 'withdrawals') await renderProcessWithdrawals(container);
      else if (state.currentTab === 'redemptions') await renderProcessRedemptions(container);
      else if (state.currentTab === 'reports') await renderReports(container);
    } else {
      if (state.currentTab === 'dashboard') await renderReports(container);
      else if (state.currentTab === 'deposits') await renderRecordDeposit(container, true);
      else if (state.currentTab === 'withdrawals') await renderProcessWithdrawals(container);
      else if (state.currentTab === 'redemptions') await renderProcessRedemptions(container);
      else if (state.currentTab === 'waste-types') await renderAdminWasteTypes(container);
      else if (state.currentTab === 'rewards') await renderAdminRewards(container);
      else if (state.currentTab === 'locations') await renderAdminLocations(container);
      else if (state.currentTab === 'users') await renderAdminUsers(container);
    }
  } catch (err) {
    container.innerHTML = `<div class="card"><strong>Gagal memuat:</strong> ${esc(err.message)}</div>`;
    showToast(err.message, 'error');
  }
}

async function renderNasabahDashboard(container) {
  const walletRes = await api('/wallets/me');
  const wallet = walletRes.data;
  const txs = wallet.transactions || [];

  container.innerHTML = `
    <div class="stats-grid">
      <div class="card">
        <div class="stat-label">Saldo Uang Aktif</div>
        <div class="stat-value green">${formatRp(wallet.balance)}</div>
      </div>
      <div class="card">
        <div class="stat-label">Poin Tersedia</div>
        <div class="stat-value">${esc(wallet.points_balance)} Poin</div>
      </div>
      <div class="card">
        <div class="stat-label">Unit Terdaftar</div>
        <div class="stat-value" style="font-size:17px">${esc(state.user.bankSampah?.name || 'Belum dipilih')}</div>
      </div>
    </div>
    <div class="card">
      <h3>Riwayat Mutasi Dompet</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Waktu</th><th>Jenis</th><th>Saldo (+/-)</th><th>Poin (+/-)</th><th>Saldo Akhir</th><th>Keterangan</th></tr>
          </thead>
          <tbody>
            ${
              txs.length
                ? txs
                    .map(
                      (t) => `<tr>
                        <td>${formatDate(t.created_at)}</td>
                        <td>${esc(t.transaction_type)}</td>
                        <td>${formatRp(t.amount_delta)}</td>
                        <td>${t.points_delta > 0 ? `+${t.points_delta}` : t.points_delta}</td>
                        <td>${formatRp(t.balance_after)} (${t.points_after} pts)</td>
                        <td>${esc(t.description || '-')}</td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="6" class="muted">Belum ada mutasi.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderDepositsList(container) {
  const res = await api('/deposits');
  const deposits = res.data || [];

  container.innerHTML = `
    <div class="card">
      <h3>Daftar Transaksi Setoran</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Kode</th><th>Tanggal</th><th>Nasabah</th><th>Lokasi</th><th>Berat</th><th>Nilai</th><th>Poin</th><th>Item</th></tr>
          </thead>
          <tbody>
            ${
              deposits.length
                ? deposits
                    .map(
                      (d) => `<tr>
                        <td><code>${esc(d.deposit_code)}</code></td>
                        <td>${formatDate(d.deposited_at)}</td>
                        <td>${esc(d.nasabah?.name)}</td>
                        <td>${esc(d.bankSampah?.name)}</td>
                        <td>${esc(d.total_weight_kg)} kg</td>
                        <td>${formatRp(d.total_amount)}</td>
                        <td>+${esc(d.total_points)}</td>
                        <td>${(d.details || [])
                          .map((dt) => `${esc(dt.wasteType?.name)} (${dt.weight_kg} kg)`)
                          .join(', ')}</td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="8" class="muted">Belum ada data setoran.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderNasabahWithdrawals(container) {
  const [wdRes, locRes] = await Promise.all([
    api('/wallets/withdrawals'),
    api('/bank-sampah?is_active=true'),
  ]);
  const withdrawals = wdRes.data || [];
  const locs = locRes.data || [];

  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <h3>Ajukan Penarikan Saldo</h3>
        <form id="wd-form" class="form-stack">
          <div class="field">
            <label>Nominal Penarikan (Rp)</label>
            <input id="wd-amount" type="number" min="1000" step="500" required placeholder="10000" />
          </div>
          <div class="field">
            <label>Lokasi Pencairan</label>
            <select id="wd-bank" required>
              ${locs
                .map(
                  (l) =>
                    `<option value="${l.id}" ${
                      l.id === state.user.bank_sampah_id ? 'selected' : ''
                    }>${esc(l.name)}</option>`
                )
                .join('')}
            </select>
          </div>
          <button class="btn btn-primary" type="submit">Ajukan Penarikan</button>
        </form>
      </div>
      <div class="card">
        <h3>Riwayat Pengajuan Penarikan</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Tanggal</th><th>Lokasi</th><th>Nominal</th><th>Status</th></tr></thead>
            <tbody>
              ${
                withdrawals.length
                  ? withdrawals
                      .map(
                        (w) => `<tr>
                          <td>${formatDate(w.requested_at)}</td>
                          <td>${esc(w.bankSampah?.name)}</td>
                          <td>${formatRp(w.amount)}</td>
                          <td>${statusBadge(w.status)}</td>
                        </tr>`
                      )
                      .join('')
                  : '<tr><td colspan="4" class="muted">Belum ada pengajuan penarikan.</td></tr>'
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  $('wd-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/wallets/withdrawals', {
        method: 'POST',
        body: JSON.stringify({
          amount: Number($('wd-amount').value),
          bank_sampah_id: Number($('wd-bank').value),
        }),
      });
      showToast('Pengajuan penarikan saldo berhasil dikirim');
      renderCurrentTab();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderNasabahRewards(container) {
  const [rwRes, rdRes, locRes] = await Promise.all([
    api('/rewards?is_active=true'),
    api('/redemptions'),
    api('/bank-sampah?is_active=true'),
  ]);
  const rewards = rwRes.data || [];
  const redemptions = rdRes.data || [];
  const locs = locRes.data || [];

  container.innerHTML = `
    <div class="card">
      <h3>Katalog Hadiah & Sembako</h3>
      <div class="field" style="max-width:340px; margin-bottom:14px;">
        <label>Lokasi Pengambilan Hadiah</label>
        <select id="redeem-bank">
          ${locs
            .map(
              (l) =>
                `<option value="${l.id}" ${
                  l.id === state.user.bank_sampah_id ? 'selected' : ''
                }>${esc(l.name)}</option>`
            )
            .join('')}
        </select>
      </div>
      <div class="stats-grid">
        ${rewards
          .map(
            (r) => `
          <div class="card" style="background:var(--surface-alt);">
            <strong>${esc(r.name)}</strong>
            <p class="muted" style="margin:6px 0;">${esc(r.description || '')}</p>
            <div style="margin:8px 0; font-weight:700; color:var(--primary);">${r.points_required} Poin</div>
            <div class="muted" style="margin-bottom:10px;">Stok: ${r.stock}</div>
            <button class="btn btn-primary btn-sm redeem-btn" data-reward-id="${r.id}" ${
              r.stock < 1 ? 'disabled' : ''
            }>Tukar 1 Unit</button>
          </div>`
          )
          .join('')}
      </div>
    </div>
    <div class="card">
      <h3>Riwayat Penukaran Poin</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tanggal</th><th>Hadiah</th><th>Jumlah</th><th>Poin</th><th>Lokasi</th><th>Status</th></tr></thead>
          <tbody>
            ${
              redemptions.length
                ? redemptions
                    .map(
                      (rd) => `<tr>
                        <td>${formatDate(rd.redeemed_at)}</td>
                        <td>${esc(rd.reward?.name)}</td>
                        <td>${rd.quantity}</td>
                        <td>${rd.points_spent} pts</td>
                        <td>${esc(rd.bankSampah?.name)}</td>
                        <td>${statusBadge(rd.status)}</td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="6" class="muted">Belum ada penukaran poin.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('.redeem-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api('/redemptions', {
          method: 'POST',
          body: JSON.stringify({
            reward_id: Number(btn.dataset.rewardId),
            quantity: 1,
            bank_sampah_id: Number($('redeem-bank').value),
          }),
        });
        showToast('Penukaran poin berhasil diajukan!');
        renderCurrentTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function renderRecordDeposit(container, includeList = false) {
  const [nasabahRes, wtRes, locRes] = await Promise.all([
    api('/users?role=nasabah&is_active=true'),
    api('/waste-types?is_active=true'),
    api('/bank-sampah?is_active=true'),
  ]);
  const nasabahList = nasabahRes.data || [];
  const wasteTypes = wtRes.data || [];
  const locs = locRes.data || [];

  const rowTemplate = () => `
    <div class="deposit-item-row">
      <select class="dep-wt" required>
        ${wasteTypes
          .map(
            (w) =>
              `<option value="${w.id}">${esc(w.name)} (${formatRp(w.price_per_kg)}/kg, ${
                w.points_per_kg
              } pts/kg)</option>`
          )
          .join('')}
      </select>
      <input class="dep-weight" type="number" min="0.1" step="0.1" value="1" required placeholder="Berat (kg)" />
      <button type="button" class="btn btn-outline btn-sm remove-row-btn">Hapus</button>
    </div>
  `;

  container.innerHTML = `
    <div class="card">
      <h3>Catat Setoran Sampah Nasabah</h3>
      <form id="deposit-form" class="form-stack">
        <div class="field-row">
          <div class="field">
            <label>Nasabah</label>
            <select id="dep-nasabah" required>
              ${nasabahList.map((n) => `<option value="${n.id}">${esc(n.name)} (${esc(n.email)})</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Lokasi Bank Sampah</label>
            <select id="dep-bank" required>
              ${locs
                .map(
                  (l) =>
                    `<option value="${l.id}" ${
                      l.id === state.user.bank_sampah_id ? 'selected' : ''
                    }>${esc(l.name)}</option>`
                )
                .join('')}
            </select>
          </div>
        </div>
        <div class="field">
          <label>Item Sampah</label>
          <div id="dep-items-wrap" class="form-stack">${rowTemplate()}</div>
          <button id="add-dep-row" type="button" class="btn btn-outline btn-sm" style="width:fit-content; margin-top:6px;">+ Tambah Item</button>
        </div>
        <div class="field">
          <label>Catatan (opsional)</label>
          <input id="dep-notes" type="text" placeholder="Contoh: Setoran mingguan" />
        </div>
        <button class="btn btn-primary" type="submit">Simpan Setoran & Tambah Saldo</button>
      </form>
    </div>
    <div id="dep-list-slot"></div>
  `;

  const bindRemove = () => {
    container.querySelectorAll('.remove-row-btn').forEach((btn) => {
      btn.onclick = () => {
        if ($('dep-items-wrap').children.length > 1) btn.parentElement.remove();
      };
    });
  };
  bindRemove();

  $('add-dep-row').addEventListener('click', () => {
    $('dep-items-wrap').insertAdjacentHTML('beforeend', rowTemplate());
    bindRemove();
  });

  $('deposit-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const items = [...$('dep-items-wrap').querySelectorAll('.deposit-item-row')].map((row) => ({
      waste_type_id: Number(row.querySelector('.dep-wt').value),
      weight_kg: Number(row.querySelector('.dep-weight').value),
    }));

    try {
      const res = await api('/deposits', {
        method: 'POST',
        body: JSON.stringify({
          nasabah_id: Number($('dep-nasabah').value),
          bank_sampah_id: Number($('dep-bank').value),
          notes: $('dep-notes').value.trim() || null,
          items,
        }),
      });
      showToast(
        `Setoran ${res.data.deposit.deposit_code} tersimpan! Saldo baru: ${formatRp(res.data.wallet.balance)}`
      );
      renderCurrentTab();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  if (includeList) {
    await renderDepositsList($('dep-list-slot'));
  }
}

async function renderProcessWithdrawals(container) {
  const res = await api('/wallets/withdrawals');
  const rows = res.data || [];

  container.innerHTML = `
    <div class="card">
      <h3>Daftar Pengajuan Penarikan Saldo</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Tanggal</th><th>Nasabah</th><th>Lokasi</th><th>Nominal</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map(
                      (w) => `<tr>
                        <td>#${w.id}</td>
                        <td>${formatDate(w.requested_at)}</td>
                        <td>${esc(w.nasabah?.name)}</td>
                        <td>${esc(w.bankSampah?.name)}</td>
                        <td>${formatRp(w.amount)}</td>
                        <td>${statusBadge(w.status)}</td>
                        <td class="actions-inline">
                          ${
                            w.status === 'pending' || w.status === 'approved'
                              ? `<button class="btn btn-primary btn-sm wd-act" data-id="${w.id}" data-status="completed">Cairkan</button>
                                 <button class="btn btn-danger btn-sm wd-act" data-id="${w.id}" data-status="rejected">Tolak</button>`
                              : '<span class="muted">Selesai</span>'
                          }
                        </td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="7" class="muted">Tidak ada pengajuan penarikan.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('.wd-act').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/wallets/withdrawals/${btn.dataset.id}/process`, {
          method: 'PATCH',
          body: JSON.stringify({ status: btn.dataset.status }),
        });
        showToast(`Penarikan #${btn.dataset.id} diperbarui menjadi ${btn.dataset.status}`);
        renderCurrentTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function renderProcessRedemptions(container) {
  const res = await api('/redemptions');
  const rows = res.data || [];

  container.innerHTML = `
    <div class="card">
      <h3>Daftar Penukaran Poin Hadiah</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>ID</th><th>Tanggal</th><th>Nasabah</th><th>Hadiah</th><th>Poin</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>
            ${
              rows.length
                ? rows
                    .map(
                      (r) => `<tr>
                        <td>#${r.id}</td>
                        <td>${formatDate(r.redeemed_at)}</td>
                        <td>${esc(r.nasabah?.name)}</td>
                        <td>${esc(r.reward?.name)} (x${r.quantity})</td>
                        <td>${r.points_spent} pts</td>
                        <td>${statusBadge(r.status)}</td>
                        <td class="actions-inline">
                          ${
                            r.status === 'pending' || r.status === 'approved'
                              ? `<button class="btn btn-primary btn-sm rd-act" data-id="${r.id}" data-status="completed">Serahkan</button>
                                 <button class="btn btn-danger btn-sm rd-act" data-id="${r.id}" data-status="cancelled">Batalkan</button>`
                              : '<span class="muted">Selesai</span>'
                          }
                        </td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="7" class="muted">Tidak ada data penukaran.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;

  container.querySelectorAll('.rd-act').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/redemptions/${btn.dataset.id}/process`, {
          method: 'PATCH',
          body: JSON.stringify({ status: btn.dataset.status }),
        });
        showToast(`Penukaran #${btn.dataset.id} diperbarui menjadi ${btn.dataset.status}`);
        renderCurrentTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function renderReports(container) {
  const [sumRes, brkRes, lbRes] = await Promise.all([
    api('/reports/summary'),
    api('/reports/waste-breakdown'),
    api('/reports/nasabah-leaderboard'),
  ]);
  const s = sumRes.data;
  const breakdown = brkRes.data || [];
  const leaderboard = lbRes.data || [];

  container.innerHTML = `
    <div class="stats-grid">
      <div class="card">
        <div class="stat-label">Total Setoran</div>
        <div class="stat-value">${s.deposits.count} Transaksi</div>
      </div>
      <div class="card">
        <div class="stat-label">Total Berat Sampah</div>
        <div class="stat-value green">${s.deposits.total_weight_kg} kg</div>
      </div>
      <div class="card">
        <div class="stat-label">Total Nilai Setoran</div>
        <div class="stat-value">${formatRp(s.deposits.total_amount)}</div>
      </div>
      <div class="card">
        <div class="stat-label">Total Penarikan Cair</div>
        <div class="stat-value">${formatRp(s.withdrawals.total_amount)}</div>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Rekap per Jenis Sampah</h3>
        <table>
          <thead><tr><th>Jenis Sampah</th><th>Kategori</th><th>Berat</th><th>Nilai</th></tr></thead>
          <tbody>
            ${
              breakdown.length
                ? breakdown
                    .map(
                      (b) => `<tr>
                        <td>${esc(b.wasteType?.name)}</td>
                        <td>${esc(b.wasteType?.category?.name)}</td>
                        <td>${b.total_weight_kg} kg</td>
                        <td>${formatRp(b.total_amount)}</td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="4" class="muted">Belum ada data.</td></tr>'
            }
          </tbody>
        </table>
      </div>
      <div class="card">
        <h3>Top Nasabah Penyetor</h3>
        <table>
          <thead><tr><th>Nasabah</th><th>Setoran</th><th>Total Berat</th><th>Poin</th></tr></thead>
          <tbody>
            ${
              leaderboard.length
                ? leaderboard
                    .map(
                      (l) => `<tr>
                        <td>${esc(l.nasabah?.name)}</td>
                        <td>${l.total_deposits}x</td>
                        <td>${l.total_weight_kg} kg</td>
                        <td>${l.total_points} pts</td>
                      </tr>`
                    )
                    .join('')
                : '<tr><td colspan="4" class="muted">Belum ada data.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function renderAdminWasteTypes(container) {
  const [catRes, wtRes] = await Promise.all([api('/waste-types/categories'), api('/waste-types')]);
  const categories = catRes.data || [];
  const wasteTypes = wtRes.data || [];

  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <h3>Tambah Jenis Sampah</h3>
        <form id="wt-form" class="form-stack">
          <div class="field">
            <label>Kategori</label>
            <select id="wt-cat" required>
              ${categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>Nama Jenis Sampah</label>
            <input id="wt-name" type="text" required placeholder="Mis. Kardus Tebal" />
          </div>
          <div class="field-row">
            <div class="field">
              <label>Harga / kg (Rp)</label>
              <input id="wt-price" type="number" min="0" required placeholder="2500" />
            </div>
            <div class="field">
              <label>Poin / kg</label>
              <input id="wt-points" type="number" min="0" required placeholder="25" />
            </div>
          </div>
          <button class="btn btn-primary" type="submit">Simpan Jenis Sampah</button>
        </form>
      </div>
      <div class="card">
        <h3>Daftar Jenis & Harga Sampah</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Kategori</th><th>Harga/kg</th><th>Poin/kg</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              ${wasteTypes
                .map(
                  (w) => `<tr>
                    <td>${esc(w.name)}</td>
                    <td>${esc(w.category?.name)}</td>
                    <td>${formatRp(w.price_per_kg)}</td>
                    <td>${w.points_per_kg}</td>
                    <td>${w.is_active ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-red">Nonaktif</span>'}</td>
                    <td>${
                      w.is_active
                        ? `<button class="btn btn-danger btn-sm wt-del" data-id="${w.id}">Nonaktifkan</button>`
                        : '-'
                    }</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  $('wt-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/waste-types', {
        method: 'POST',
        body: JSON.stringify({
          category_id: Number($('wt-cat').value),
          name: $('wt-name').value.trim(),
          price_per_kg: Number($('wt-price').value),
          points_per_kg: Number($('wt-points').value),
        }),
      });
      showToast('Jenis sampah ditambahkan');
      renderCurrentTab();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  container.querySelectorAll('.wt-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/waste-types/${btn.dataset.id}`, { method: 'DELETE' });
        showToast('Jenis sampah dinonaktifkan');
        renderCurrentTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function renderAdminRewards(container) {
  const res = await api('/rewards');
  const rewards = res.data || [];

  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <h3>Tambah Hadiah / Sembako</h3>
        <form id="rw-form" class="form-stack">
          <div class="field"><label>Nama Hadiah</label><input id="rw-name" required /></div>
          <div class="field"><label>Deskripsi</label><input id="rw-desc" /></div>
          <div class="field-row">
            <div class="field"><label>Poin Dibutuhkan</label><input id="rw-pts" type="number" min="1" required /></div>
            <div class="field"><label>Stok</label><input id="rw-stock" type="number" min="0" value="10" required /></div>
          </div>
          <button class="btn btn-primary" type="submit">Simpan Hadiah</button>
        </form>
      </div>
      <div class="card">
        <h3>Katalog Hadiah</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Poin</th><th>Stok</th><th>Status</th><th>Aksi</th></tr></thead>
            <tbody>
              ${rewards
                .map(
                  (r) => `<tr>
                    <td>${esc(r.name)}</td>
                    <td>${r.points_required}</td>
                    <td>${r.stock}</td>
                    <td>${r.is_active ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-red">Nonaktif</span>'}</td>
                    <td>${
                      r.is_active
                        ? `<button class="btn btn-danger btn-sm rw-del" data-id="${r.id}">Nonaktifkan</button>`
                        : '-'
                    }</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  $('rw-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/rewards', {
        method: 'POST',
        body: JSON.stringify({
          name: $('rw-name').value.trim(),
          description: $('rw-desc').value.trim() || null,
          points_required: Number($('rw-pts').value),
          stock: Number($('rw-stock').value),
        }),
      });
      showToast('Hadiah berhasil ditambahkan');
      renderCurrentTab();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  container.querySelectorAll('.rw-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await api(`/rewards/${btn.dataset.id}`, { method: 'DELETE' });
        showToast('Hadiah dinonaktifkan');
        renderCurrentTab();
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

async function renderAdminLocations(container) {
  const res = await api('/bank-sampah');
  const locs = res.data || [];

  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <h3>Tambah Lokasi Bank Sampah</h3>
        <form id="loc-form" class="form-stack">
          <div class="field"><label>Nama Unit</label><input id="loc-name" required /></div>
          <div class="field"><label>Alamat</label><input id="loc-addr" required /></div>
          <div class="field"><label>No. Telepon</label><input id="loc-phone" /></div>
          <button class="btn btn-primary" type="submit">Simpan Lokasi</button>
        </form>
      </div>
      <div class="card">
        <h3>Daftar Unit Bank Sampah</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Nama</th><th>Alamat</th><th>Telepon</th><th>Status</th></tr></thead>
            <tbody>
              ${locs
                .map(
                  (l) => `<tr>
                    <td>${esc(l.name)}</td>
                    <td>${esc(l.address)}</td>
                    <td>${esc(l.phone || '-')}</td>
                    <td>${l.is_active ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-red">Nonaktif</span>'}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  $('loc-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await api('/bank-sampah', {
        method: 'POST',
        body: JSON.stringify({
          name: $('loc-name').value.trim(),
          address: $('loc-addr').value.trim(),
          phone: $('loc-phone').value.trim() || null,
        }),
      });
      showToast('Lokasi bank sampah ditambahkan');
      renderCurrentTab();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}

async function renderAdminUsers(container) {
  const res = await api('/users');
  const users = res.data || [];

  container.innerHTML = `
    <div class="card">
      <h3>Daftar Pengguna</h3>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Unit</th><th>Saldo</th><th>Poin</th><th>Status</th></tr></thead>
          <tbody>
            ${users
              .map(
                (u) => `<tr>
                  <td>${esc(u.name)}</td>
                  <td>${esc(u.email)}</td>
                  <td><span class="role-pill">${esc(u.role?.name)}</span></td>
                  <td>${esc(u.bankSampah?.name || '-')}</td>
                  <td>${u.wallet ? formatRp(u.wallet.balance) : '-'}</td>
                  <td>${u.wallet ? u.wallet.points_balance : '-'}</td>
                  <td>${u.is_active ? '<span class="badge badge-green">Aktif</span>' : '<span class="badge badge-red">Nonaktif</span>'}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ---------- BOOT ----------
async function bootApp() {
  if (!state.token) {
    await loadPublicLocations();
    return;
  }
  try {
    const meRes = await api('/auth/me');
    state.user = meRes.data;
    $('auth-view').classList.add('hidden');
    $('app-view').classList.remove('hidden');
    $('user-name').textContent = state.user.name;
    $('user-avatar').textContent = (state.user.name || 'U')[0].toUpperCase();
    $('user-role-pill').textContent = state.user.role.name;
    renderNav();
    await renderCurrentTab();
  } catch {
    logout();
    await loadPublicLocations();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  $('tab-login').addEventListener('click', () => switchAuthTab('login'));
  $('tab-register').addEventListener('click', () => switchAuthTab('register'));
  $('login-form').addEventListener('submit', handleLogin);
  $('register-form').addEventListener('submit', handleRegister);
  $('logout-btn').addEventListener('click', logout);
  $('refresh-btn').addEventListener('click', renderCurrentTab);

  document.querySelectorAll('[data-demo-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $('login-email').value = btn.dataset.demoEmail;
      $('login-password').value = 'password';
    });
  });

  bootApp();
});
