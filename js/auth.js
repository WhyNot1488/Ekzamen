import { isValidEmail, showToast } from './utils.js';

document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!isValidEmail(email)) return showToast('Неверный email', 'error');
  if (password.length < 6) return showToast('Пароль ≥6 символов', 'error');
  try {
    await auth.createUserWithEmailAndPassword(email, password);
    showToast('Регистрация успешна!');
  } catch (err) {
    console.error('Ошибка регистрации:', err);
    showToast(err.message, 'error');
  }
});

document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  try {
    await auth.signInWithEmailAndPassword(email, password);
  } catch (err) {
    console.error('Ошибка входа:', err);
    showToast(err.message, 'error');
  }
});