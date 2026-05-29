import { getTasks, updateTask, createTask, getUsers } from './api.js';
import { getCurrentUser, logout } from './auth.js';

export async function setupBoard(router) {
  const user = getCurrentUser();
  if (!user) return;
  
  // Setup logout button in the header
  const header = document.querySelector('header');
  if (header) {
    const actionsContainer = header.lastElementChild;
    const logoutBtn = document.createElement('button');
    logoutBtn.className = "material-symbols-outlined text-error hover:bg-error-container p-2 rounded-full transition-colors ml-2";
    logoutBtn.textContent = "logout";
    logoutBtn.title = "Cerrar sesión";
    logoutBtn.onclick = () => logout(router);
    actionsContainer.appendChild(logoutBtn);
  }

  // Configure 'New Task' button based on role
  const asideBtn = document.querySelector('aside button');
  const navUsers = document.getElementById('nav-users');
  
  if (user.role === 'admin') {
    if (asideBtn) {
      asideBtn.innerHTML = '<span class="material-symbols-outlined" data-icon="add">add</span> New Task';
      asideBtn.onclick = () => openTaskModal();
    }
    if (navUsers) {
      navUsers.classList.remove('hidden');
    }
  } else {
    if (asideBtn) asideBtn.style.display = 'none';
  }

  await renderTasks();
}

async function renderTasks() {
  const [tasks, users] = await Promise.all([getTasks(), getUsers()]);
  const user = getCurrentUser();
  
  const columns = document.querySelectorAll('.kanban-column');
  if (columns.length < 4) return;
  
  const columnMap = {
    'todo': columns[0].querySelector('.custom-scrollbar'),
    'in progress': columns[1].querySelector('.custom-scrollbar'),
    'in review': columns[2].querySelector('.custom-scrollbar'),
    'done': columns[3].querySelector('.custom-scrollbar')
  };
  
  const statuses = ['todo', 'in progress', 'in review', 'done'];
  
  Object.entries(columnMap).forEach(([status, col], index) => {
    if(col) {
      col.innerHTML = '';
      
      // Setup drop zones once
      if (!col.dataset.dropSetup) {
        col.dataset.dropSetup = "true";
        
        col.addEventListener('dragover', (e) => {
          e.preventDefault(); 
          e.dataTransfer.dropEffect = 'move';
        });
        
        col.addEventListener('drop', async (e) => {
          e.preventDefault();
          const taskId = e.dataTransfer.getData('text/plain');
          if (taskId) {
            await updateTask(taskId, { status: statuses[index] });
            renderTasks();
          }
        });
      }
    }
  });
  
  tasks.forEach(task => {
    // Manually join user - Convert both to string to avoid type mismatches
    task.user = users.find(u => u.id.toString() == task.userId.toString());
    
    const canEdit = user.role === 'admin' || (user.role === 'coder' && task.userId == user.id);
    
    const card = document.createElement('div');
    card.className = "task-card bg-surface border border-outline-variant rounded-xl p-md shadow-sm mb-md " + (canEdit ? 'cursor-pointer' : '');
    if (task.status === 'done') card.classList.add('opacity-80', 'bg-surface-container');
    
    card.innerHTML = `
      <div class="flex items-start justify-between mb-xs">
        <span class="bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded-full font-label-sm text-label-sm">
          ${task.status}
        </span>
      </div>
      <h4 class="font-label-md text-label-md text-on-surface mb-xs">${task.title}</h4>
      <p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">${task.description}</p>
      <div class="mt-md flex items-center justify-between">
        <span class="font-label-sm text-label-sm text-outline">
          Asignado a: ${task.user?.name || task.userId}
        </span>
      </div>
    `;
    
    if (canEdit) {
      card.draggable = true;
      card.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', task.id);
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => card.style.opacity = '0.5', 0);
      });
      card.addEventListener('dragend', () => {
        card.style.opacity = '1';
      });
      
      // We only open the modal if the click wasn't part of a drag.
      // But standard click works fine alongside dragstart.
      card.onclick = () => openTaskModal(task);
    }
    
    const statusKey = columnMap[task.status] ? task.status : 'todo';
    const container = columnMap[statusKey];
    if (container) container.appendChild(card);
  });
  
  updateCounts();
}

function updateCounts() {
  const columns = document.querySelectorAll('.kanban-column');
  columns.forEach(col => {
    const count = col.querySelectorAll('.task-card').length;
    const badge = col.querySelector('h3 + span');
    if (badge) badge.textContent = count;
  });
}

async function openTaskModal(task = null) {
  const user = getCurrentUser();
  const isEdit = !!task;
  const isAdmin = user.role === 'admin';
  
  const canEditTitle = isAdmin;
  const canEditAssignee = isAdmin;
  
  let users = [];
  if (canEditAssignee) {
    users = await getUsers();
  }
  
  const modal = document.createElement('div');
  modal.className = 'fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4';
  modal.innerHTML = `
    <div class="bg-surface p-xl rounded-xl w-full max-w-md space-y-md">
      <h2 class="font-headline-md text-headline-md text-primary">${isEdit ? 'Editar Tarea' : 'Nueva Tarea'}</h2>
      <form id="taskForm" class="space-y-sm">
        <div>
          <label class="block font-label-md text-on-surface">Título</label>
          <input id="t-title" required class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg" value="${task ? task.title : ''}" ${canEditTitle ? '' : 'readonly'}>
        </div>
        <div>
          <label class="block font-label-md text-on-surface">Descripción</label>
          <textarea id="t-desc" required class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg">${task ? task.description : ''}</textarea>
        </div>
        <div>
          <label class="block font-label-md text-on-surface">Estado</label>
          <select id="t-status" class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg">
            <option value="todo" ${task?.status === 'todo' ? 'selected' : ''}>To Do</option>
            <option value="in progress" ${task?.status === 'in progress' ? 'selected' : ''}>In Progress</option>
            <option value="in review" ${task?.status === 'in review' ? 'selected' : ''}>In Review</option>
            <option value="done" ${task?.status === 'done' ? 'selected' : ''}>Done</option>
          </select>
        </div>
        ${canEditAssignee ? `
        <div>
          <label class="block font-label-md text-on-surface">Asignar a</label>
          <select id="t-user" class="w-full px-md py-sm bg-white border border-outline-variant rounded-lg">
            ${users.map(u => `<option value="${u.id}" ${task?.userId == u.id ? 'selected' : ''}>${u.name} (${u.role})</option>`).join('')}
          </select>
        </div>
        ` : ''}
        <div class="flex justify-end gap-2 pt-md">
          <button type="button" id="cancelBtn" class="px-md py-sm border border-outline-variant rounded-lg">Cancelar</button>
          <button type="submit" class="px-md py-sm bg-primary text-on-primary rounded-lg">Guardar</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  
  document.getElementById('cancelBtn').onclick = () => modal.remove();
  document.getElementById('taskForm').onsubmit = async (e) => {
    e.preventDefault();
    const title = document.getElementById('t-title').value;
    const description = document.getElementById('t-desc').value;
    const status = document.getElementById('t-status').value;
    
    let userId = task ? task.userId : user.id;
    if (canEditAssignee) {
      userId = document.getElementById('t-user').value;
    }
    
    if (isEdit) {
      await updateTask(task.id, { title, description, status, userId });
    } else {
      await createTask({ title, description, status, userId });
    }
    
    modal.remove();
    renderTasks();
  };
}
