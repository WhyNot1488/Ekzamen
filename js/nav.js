import { loadUserProfile, isAdmin } from './user.js';

let navigationInitialized = false;

export async function updateNavigation() {
  if (navigationInitialized) return;

  const user = auth.currentUser;
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  if (user) {
    await loadUserProfile();
  }

  if (!user) {
    nav.innerHTML = `
      <a href="index.html">Главная</a>
      <a href="login.html">Вход</a>
      <a href="register.html">Регистрация</a>
    `;
  } else if (isAdmin()) {
    nav.innerHTML = `
      <a href="index.html">Главная</a>
      <a href="dashboard.html">Панель</a>
      <a href="records.html">Записи</a>
      <button id="logoutBtn" class="nav-logout">Выйти</button>
    `;
  } else {
    nav.innerHTML = `
      <a href="index.html">Главная</a>
      <a href="records.html">Мои записи</a>
      <button id="logoutBtn" class="nav-logout">Выйти</button>
    `;
  }

  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    auth.signOut().then(() => {
      window.location.href = 'index.html';
    });
  });

  navigationInitialized = true;
}

auth.onAuthStateChanged(() => {
  navigationInitialized = false;
});