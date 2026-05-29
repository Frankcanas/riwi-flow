import { getUsers, updateUser, deleteUser, createUser } from './api.js';
import { getCurrentUser, logout } from './auth.js';

export async function setupUsers(router) {
  const user = getCurrentUser();
  if (!user || user.role !== 'admin') {
    router.navigate('#/board');
    return;
  }

  // Setup logout button in the header
  const userActions = document.getElementById('user-actions');
  if (userActions) {
    const logoutBtn = document.createElement('button');
    logoutBtn.className = "material-symbols-outlined text-error hover:bg-error-container p-2 rounded-full transition-colors ml-2";
    logoutBtn.textContent = "logout";
    logoutBtn.title = "Logout";
    logoutBtn.onclick = () => logout(router);
    userActions.appendChild(logoutBtn);
  }

  // Setup Add User button
  const addUserBtn = document.getElementById('add-user-btn');
  if (addUserBtn) {
    addUserBtn.onclick = () => openUserModal();
  }

  await renderUsers();
}

async function renderUsers() {
  const users = await getUsers();
  const tableBody = document.getElementById('users-table-body');
  if (!tableBody) return;

  tableBody.innerHTML = '';

  users.forEach(user => {
    const tr = document.createElement('tr');
    tr.className = "border-b border-outline-variant hover:bg-surface-container-lowest transition-colors";
    tr.innerHTML = `
      <td class="px-md py-sm font-body-md text-body-md text-on-surface">${user.name}</td>
      <td class="px-md py-sm font-body-md text-body-md text-on-surface-variant">${user.email}</td>
      <td class="px-md py-sm font-body-md text-body-md text-on-surface">
        <span class="px-2 py-0.5 rounded-full font-label-sm text-label-sm ${user.role === 'admin' ? 'bg-primary-container text-on-primary' : 'bg-secondary-container text-on-secondary-container'}">
          ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </span>
      </td>
      <td class="px-md py-sm font-body-md text-body-md text-on-surface">
        <div class="flex gap-2">
          <button class="edit-user-btn material-symbols-outlined text-primary hover:bg-primary-container/10 p-1 rounded-full" data-id="${user.id}">edit</button>
          <button class="delete-user-btn material-symbols-outlined text-error hover:bg-error-container p-1 rounded-full" data-id="${user.id}">delete</button>
        </div>
      </td>
    `;
    tableBody.appendChild(tr);
  });

  // Add event listeners for edit and delete buttons
  document.querySelectorAll('.edit-user-btn').forEach(btn => {
    btn.onclick = () => openUserModal(users.find(u => u.id == btn.dataset.id));
  });

  document.querySelectorAll('.delete-user-btn').forEach(btn => {
    btn.onclick = async () => {
      if (confirm(`Are you sure you want to delete user ${users.find(u => u.id == btn.dataset.id).name}?`)) {
        await deleteUser(btn.dataset.id);
        renderUsers();
      }
    };
  });
}

function openUserModal(user = null) {
  const isEdit = !!user;
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-surface p-xl rounded-xl w-full max-w-md space-y-md">
      <h2 class="font-headline-md text-headline-md text-primary">${isEdit ? 'Edit User' : 'New User'}</h2>
      <form id="userForm" class="space-y-sm">
        <div>
          <label class="block font-label-md text-on-surface">Name</label>
          <input id="u-name" required class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg" value="${user ? user.name : ''}">
        </div>
        <div>
          <label class="block font-label-md text-on-surface">Email</label>
          <input id="u-email" type="email" required class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg" value="${user ? user.email : ''}">
        </div>
        ${!isEdit ? `
        <div>
          <label class="block font-label-md text-on-surface">Password</label>
          <input id="u-pass" type="password" required class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg">
        </div>
        ` : ''}
        <div>
          <label class="block font-label-md text-on-surface">Role</label>
          <select id="u-role" class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg text-on-surface">
            <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
            <option value="coder" ${user?.role === 'coder' ? 'selected' : ''}>Coder</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-md">
          <button type="button" id="cancelUserBtn" class="px-md py-sm border border-outline-variant rounded-lg">Cancel</button>
          <button type="submit" class="px-md py-sm bg-primary text-on-primary rounded-lg">Save</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('cancelUserBtn').onclick = () => modal.remove();
  document.getElementById('userForm').onsubmit = async (e) => {
    e.preventDefault();
    const name = document.getElementById('u-name').value;
    const email = document.getElementById('u-email').value;
    const role = document.getElementById('u-role').value;

    if (isEdit) {
      await updateUser(user.id, { name, email, role });
    } else {
      const password = document.getElementById('u-pass').value;
      await createUser({ name, email, role, password });
    }
    
    modal.remove();
    renderUsers();
  };
}
