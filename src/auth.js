import { loginUser } from './api.js';

export function setupAuth(router) {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      const user = await loginUser(email, password);
      if (user) {
        localStorage.setItem('riwiflow_user', JSON.stringify(user));
        router.navigate('#/board');
      } else {
        alert('Credenciales incorrectas.');
      }
    });
  }
}

export function getCurrentUser() {
  const user = localStorage.getItem('riwiflow_user');
  return user ? JSON.parse(user) : null;
}

export function logout(router) {
  localStorage.removeItem('riwiflow_user');
  router.navigate('#/login');
}
