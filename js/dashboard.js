import { showToast } from './utils.js';

document.getElementById('addClientForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const name = document.getElementById('clientName').value.trim();
  const phone = document.getElementById('clientPhone').value.trim();
  const email = document.getElementById('clientEmail').value.trim();

  if (!name || !phone) {
    showToast('Имя и телефон обязательны', 'error');
    return;
  }

  try {
    await db.collection('clients').add({
      name: name,
      phone: phone,
      email: email,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast('Клиент добавлен');
    e.target.reset();
  } catch (err) {
    console.error('Ошибка добавления клиента:', err);
    showToast('Не удалось добавить клиента', 'error');
  }
});

document.getElementById('addMasterForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const name = document.getElementById('masterName').value.trim();
  const specialty = document.getElementById('masterSpecialty').value.trim();
  const expInput = document.getElementById('masterExp').value;
  const photoUrl = document.getElementById('masterPhoto').value.trim();

  const exp = parseInt(expInput);
  if (!name || !specialty || isNaN(exp) || exp < 0) {
    showToast('Проверьте данные мастера', 'error');
    return;
  }

  const masterData = {
    name: name,
    specialty: specialty,
    experience: exp,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  if (photoUrl && (photoUrl.startsWith('http://') || photoUrl.startsWith('https://'))) {
    masterData.photoUrl = photoUrl;
  }

  try {
    await db.collection('masters').add(masterData);
    showToast('Мастер добавлен');
    e.target.reset();
  } catch (err) {
    console.error('Ошибка добавления мастера:', err);
    showToast('Не удалось добавить мастера', 'error');
  }
});

document.getElementById('addServiceForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const name = document.getElementById('serviceName').value.trim();
  const priceInput = document.getElementById('servicePrice').value;
  const durationInput = document.getElementById('serviceDuration').value;

  const price = parseFloat(priceInput);
  const duration = parseInt(durationInput);

  if (!name || isNaN(price) || price <= 0 || isNaN(duration) || duration <= 0) {
    showToast('Проверьте данные услуги', 'error');
    return;
  }

  try {
    await db.collection('services').add({
      name: name,
      price: price,
      duration: duration,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    showToast('Услуга добавлена');
    e.target.reset();
  } catch (err) {
    console.error('Ошибка добавления услуги:', err);
    showToast('Не удалось добавить услугу', 'error');
  }
});