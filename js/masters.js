import { showToast } from './utils.js';

let currentMaster = null;

function escapeHtml(text) {
  if (typeof text !== 'string') return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

async function loadMasters() {
  const grid = document.getElementById('mastersGrid');
  if (!grid) return;

  try {
    const snapshot = await db.collection('masters').get();
    if (snapshot.empty) {
      grid.innerHTML = '<p>Мастеров пока нет.</p>';
      return;
    }

    let html = '';
    snapshot.forEach(doc => {
      const m = doc.data();
      const masterId = doc.id;
      const name = escapeHtml(m.name || '—');
      const specialty = escapeHtml(m.specialty || '—');
      const experience = m.experience || 0;
      const photoUrl = m.photoUrl || '';

      let avatarHtml;
      if (photoUrl) {
        avatarHtml = `<img src="${escapeHtml(photoUrl)}" alt="${name}" class="master-avatar">`;
      } else {
        const initials = name.split(' ').map(n => n[0]).join('').toUpperCase() || '—';
        avatarHtml = `<div class="master-avatar">${initials}</div>`;
      }

      const safeNameAttr = name.replace(/"/g, '&quot;');
      html += `
        <div class="master-card">
          ${avatarHtml}
          <h3>${name}</h3>
          <p class="specialty">${specialty}</p>
          <p class="experience">Стаж: ${experience} лет</p>
          <button class="book-btn" data-id="${masterId}" data-name="${safeNameAttr}">Записаться</button>
        </div>
      `;
    });
    grid.innerHTML = html;

    document.querySelectorAll('.book-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const user = auth.currentUser;
        if (!user) {
          alert('Пожалуйста, войдите, чтобы записаться.');
          window.location.href = 'login.html';
          return;
        }

        const masterId = e.target.dataset.id;
        const masterName = e.target.dataset.name.replace(/&quot;/g, '"');
        openBookingModal(masterId, masterName);
      });
    });

  } catch (err) {
    console.error('❌ Ошибка загрузки мастеров:', err);
    grid.innerHTML = '<p class="error">Не удалось загрузить мастеров.</p>';
  }
}

async function openBookingModal(masterId, masterName) {
  currentMaster = { id: masterId, name: masterName };
  
  document.getElementById('selectedMasterId').value = masterId;
  document.getElementById('selectedMasterName').textContent = masterName;
  
  const serviceSelect = document.getElementById('bookingService');
  serviceSelect.innerHTML = '<option value="">Загрузка...</option>';
  
  try {
    const servicesSnapshot = await db.collection('services').get();
    serviceSelect.innerHTML = '';
    if (servicesSnapshot.empty) {
      serviceSelect.innerHTML = '<option value="">Нет доступных услуг</option>';
      return;
    }
    servicesSnapshot.forEach(doc => {
      const s = doc.data();
      const option = document.createElement('option');
      option.value = doc.id;
      option.textContent = `${s.name} — ${s.price} ₽ (${s.duration || 0} мин)`;
      serviceSelect.appendChild(option);
    });
  } catch (err) {
    console.error('❌ Ошибка загрузки услуг:', err);
    serviceSelect.innerHTML = '<option value="">Ошибка загрузки</option>';
  }

  const today = new Date().toISOString().split('T')[0];
  document.getElementById('bookingDate').min = today;
  document.getElementById('bookingModal').style.display = 'flex';
}

document.addEventListener('click', (e) => {
  if (e.target.matches('.close')) {
    document.getElementById('bookingModal').style.display = 'none';
  }
});

document.addEventListener('submit', async (e) => {
  if (e.target.id === 'bookingForm') {
    e.preventDefault();
    
    const masterId = document.getElementById('selectedMasterId').value;
    const serviceId = document.getElementById('bookingService').value;
    const date = document.getElementById('bookingDate').value;
    const time = document.getElementById('bookingTime').value;

    if (!masterId || !serviceId || !date || !time) {
      showToast('Пожалуйста, заполните все поля', 'error');
      return;
    }

    const datetime = `${date}T${time}:00`;

    try {
      const existingSnapshot = await db.collection('appointments')
        .where('masterId', '==', masterId)
        .where('datetime', '==', datetime)
        .limit(1)
        .get();

      if (!existingSnapshot.empty) {
        showToast('Это время уже занято. Выберите другое.', 'error');
        return;
      }

      await db.collection('appointments').add({
        clientId: auth.currentUser.uid,
        masterId: masterId,
        serviceId: serviceId,
        datetime: datetime,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });

      showToast('Вы успешно записаны!');
      document.getElementById('bookingModal').style.display = 'none';
      e.target.reset();

    } catch (err) {
      console.error('❌ Ошибка при создании записи:', err);
      showToast('Не удалось записаться. Попробуйте позже.', 'error');
    }
  }
});

loadMasters();