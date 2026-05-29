const API_URL = 'http://localhost:3000';

export async function loginUser(email, password) {
  const res = await fetch(`${API_URL}/users?email=${email}&password=${password}`, { cache: 'no-store' });
  const users = await res.json();
  return users.length > 0 ? users[0] : null;
}

export async function getTasks() {
  const res = await fetch(`${API_URL}/tasks`, { cache: 'no-store' });
  return res.json();
}

export async function getUsers() {
  const res = await fetch(`${API_URL}/users`, { cache: 'no-store' });
  return res.json();
}

export async function createUser(user) {
  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user)
  });
  return res.json();
}

export async function createTask(task) {
  const res = await fetch(`${API_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task)
  });
  return res.json();
}

export async function updateTask(id, updates) {
  const res = await fetch(`${API_URL}/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return res.json();
}

export async function updateUser(id, updates) {
  const res = await fetch(`${API_URL}/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return res.json();
}

export async function deleteUser(id) {
  const res = await fetch(`${API_URL}/users/${id}`, {
    method: 'DELETE'
  });
  return res.ok;
}
