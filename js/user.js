// ЗАМЕНИТЕ НА СВОЙ EMAIL!
const ADMIN_EMAILS = [
  "admin@mail.ru"
];

let currentUser = null;

export async function loadUserProfile() {
  const user = auth.currentUser;
  if (!user) {
    currentUser = null;
    return null;
  }
  const role = ADMIN_EMAILS.includes(user.email) ? 'admin' : 'viewer';
  currentUser = { uid: user.uid, email: user.email, role };
  return currentUser;
}

export function getCurrentUser() {
  return currentUser;
}

export function isAdmin() {
  return currentUser?.role === 'admin';
}