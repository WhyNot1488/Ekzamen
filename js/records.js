import { isAdmin } from './user.js';

let cachedMasters = null;
let cachedServices = null;

async function loadReferenceData() {
  if (!cachedMasters) {
    const masters = {};
    const mastersSnap = await db.collection('masters').get();
    mastersSnap.forEach(doc => {
      masters[doc.id] = doc.data().name;
    });
    cachedMasters = masters;
  }
  if (!cachedServices) {
    const services = {};
    const servicesSnap = await db.collection('services').get();
    servicesSnap.forEach(doc => {
      services[doc.id] = doc.data().name;
    });
    cachedServices = services;
  }
}

export async function displayRecords() {
  const user = auth.currentUser;
  if (!user) {
    document.getElementById('recordsLoading').textContent = 'Требуется вход';
    return;
  }

  const loadingEl = document.getElementById('recordsLoading');
  const tableEl = document.getElementById('recordsTable');
  const emptyEl = document.getElementById('recordsEmpty');
  const tbody = tableEl?.querySelector('tbody');

  if (!tbody) return;

  try {
    await loadReferenceData();
    const isCurrentUserAdmin = isAdmin();
    let query = db.collection('appointments');
    if (!isCurrentUserAdmin) {
      query = query.where('clientId', '==', user.uid);
    }

    const snapshot = await query.orderBy('datetime', 'desc').limit(30).get();

    if (snapshot.empty) {
      loadingEl.style.display = 'none';
      emptyEl.style.display = 'block';
      return;
    }

    tbody.innerHTML = '';
    snapshot.forEach(doc => {
      const d = doc.data();
      const masterName = cachedMasters[d.masterId] || '—';
      const serviceName = cachedServices[d.serviceId] || '—';
      const dt = d.datetime
        ? new Date(d.datetime).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        : '—';

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${masterName}</td>
        <td>${serviceName}</td>
        <td>${dt}</td>
        <td><span class="status-badge">Активна</span></td>
      `;
      tbody.appendChild(row);
    });

    loadingEl.style.display = 'none';
    tableEl.style.display = 'table';

  } catch (err) {
    console.error('Ошибка загрузки записей:', err);
    loadingEl.innerHTML = 'Ошибка загрузки записей<br><small>' + err.message + '</small>';
    loadingEl.style.color = '#e74c3c';
  }
}