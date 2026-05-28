// ===== CHECK AUTH =====
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user') || '{}');

if (!token) window.location.href = 'index.html';

// Set user name in navbar
document.getElementById('navUser').textContent = '👤 ' + (user.name || 'User');

let allTasks = [];
let currentFilter = 'all';

// ===== LOGOUT =====
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

// ===== FETCH ALL TASKS =====
async function fetchTasks() {
  const res = await fetch('/api/tasks', {
    headers: { 'Authorization': token }
  });
  const data = await res.json();
  if (data.success) {
    allTasks = data.tasks;
    updateStats();
    renderTasks();
  }
}

// ===== UPDATE STATS =====
function updateStats() {
  document.getElementById('totalTasks').textContent = allTasks.length;
  document.getElementById('pendingTasks').textContent = allTasks.filter(t => t.status === 'pending').length;
  document.getElementById('completedTasks').textContent = allTasks.filter(t => t.status === 'completed').length;
  document.getElementById('highPriority').textContent = allTasks.filter(t => t.priority === 'high').length;
}

// ===== RENDER TASKS =====
function renderTasks() {
  const grid = document.getElementById('tasksGrid');

  let filtered = allTasks;
  if (currentFilter === 'pending') filtered = allTasks.filter(t => t.status === 'pending');
  if (currentFilter === 'completed') filtered = allTasks.filter(t => t.status === 'completed');
  if (currentFilter === 'high') filtered = allTasks.filter(t => t.priority === 'high');

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state"><p>🎯 No tasks found!</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map(task => `
    <div class="task-card ${task.status === 'completed' ? 'completed' : ''}" id="task-${task.id}">
      <div class="task-header">
        <h3 class="task-title">${task.title}</h3>
        <span class="priority-badge priority-${task.priority}">
          ${task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'} ${task.priority}
        </span>
      </div>
      ${task.description ? `<p class="task-desc">${task.description}</p>` : ''}
      <div class="task-meta">
        <span class="task-date">📅 ${task.dueDate || 'No due date'}</span>
        <span class="status-badge status-${task.status}">
          ${task.status === 'completed' ? '✅ Completed' : '⏳ Pending'}
        </span>
      </div>
      <div class="task-actions">
        ${task.status === 'pending' ? `
          <button class="btn-complete" onclick="markComplete(${task.id})">✅ Complete</button>
        ` : ''}
        <button class="btn-edit" onclick="openEdit(${task.id})">✏️ Edit</button>
        <button class="btn-danger" onclick="deleteTask(${task.id})">🗑️ Delete</button>
      </div>
    </div>
  `).join('');
}

// ===== FILTER TASKS =====
function filterTasks(filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
  renderTasks();
}

// ===== ADD TASK =====
async function addTask() {
  const title = document.getElementById('taskTitle').value;
  const description = document.getElementById('taskDesc').value;
  const priority = document.getElementById('taskPriority').value;
  const dueDate = document.getElementById('taskDueDate').value;
  const msg = document.getElementById('taskMsg');

  if (!title) {
    msg.textContent = '⚠️ Task title is required!';
    msg.className = 'auth-msg error';
    return;
  }

  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify({ title, description, priority, dueDate })
  });

  const data = await res.json();
  if (data.success) {
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
    document.getElementById('taskDueDate').value = '';
    msg.textContent = '✅ Task added!';
    msg.className = 'auth-msg success';
    setTimeout(() => { msg.textContent = ''; }, 2000);
    fetchTasks();
  }
}

// ===== MARK COMPLETE =====
async function markComplete(id) {
  await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify({ status: 'completed' })
  });
  fetchTasks();
}

// ===== DELETE TASK =====
async function deleteTask(id) {
  if (!confirm('Are you sure you want to delete this task?')) return;
  await fetch(`/api/tasks/${id}`, {
    method: 'DELETE',
    headers: { 'Authorization': token }
  });
  fetchTasks();
}

// ===== OPEN EDIT MODAL =====
function openEdit(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;

  document.getElementById('editTaskId').value = task.id;
  document.getElementById('editTitle').value = task.title;
  document.getElementById('editDesc').value = task.description;
  document.getElementById('editPriority').value = task.priority;
  document.getElementById('editStatus').value = task.status;
  document.getElementById('editDueDate').value = task.dueDate;

  document.getElementById('editModal').classList.remove('hidden');
}

// ===== CLOSE MODAL =====
function closeModal() {
  document.getElementById('editModal').classList.add('hidden');
}

// ===== SAVE EDIT =====
async function saveEdit() {
  const id = document.getElementById('editTaskId').value;
  const title = document.getElementById('editTitle').value;
  const description = document.getElementById('editDesc').value;
  const priority = document.getElementById('editPriority').value;
  const status = document.getElementById('editStatus').value;
  const dueDate = document.getElementById('editDueDate').value;

  await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token
    },
    body: JSON.stringify({ title, description, priority, status, dueDate })
  });

  closeModal();
  fetchTasks();
}

// Close modal on outside click
document.getElementById('editModal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// ===== LOAD TASKS ON PAGE LOAD =====
fetchTasks();