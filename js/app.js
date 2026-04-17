// /js/app.js (Fixed - No infinite reload)

let currentUserId = null;
let unsubscribeListener = null;
let todosArray = [];
let currentFilter = 'all';
let currentSearch = '';

const todoContainer = document.getElementById('todoListContainer');
const addForm = document.getElementById('addTodoForm');
const todoInput = document.getElementById('todoTitleInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');
const logoutBtn = document.getElementById('logoutBtn');
const darkToggle = document.getElementById('darkModeToggle');

function refreshUI() {
  if (window.renderTodoList) {
    window.renderTodoList(todosArray, currentFilter, currentSearch, {
      onToggle: handleToggleComplete,
      onEdit: handleEditTodo,
      onDelete: handleDeleteTodo
    });
  }
}

async function handleToggleComplete(todoId, completed) {
  try {
    await window.updateTodoCompleted(currentUserId, todoId, completed);
    window.showToast(`Task marked as ${completed ? 'completed' : 'pending'}`, 'success');
  } catch (err) {
    window.showToast('Error updating task', 'error');
  }
}

async function handleDeleteTodo(todoId) {
  const confirmDel = confirm('Are you sure you want to delete this task?');
  if (!confirmDel) return;
  try {
    await window.deleteTodo(currentUserId, todoId);
    window.showToast('Task deleted', 'success');
  } catch (err) {
    window.showToast('Failed to delete', 'error');
  }
}

function handleEditTodo(todoId, oldTitle, todoDiv) {
  window.setupInlineEdit(todoDiv, oldTitle, async (newTitle) => {
    try {
      await window.updateTodoTitle(currentUserId, todoId, newTitle);
      window.showToast('Task updated', 'success');
    } catch (err) {
      window.showToast('Update failed', 'error');
      refreshUI();
    }
  });
}

async function onAddTodo(e) {
  e.preventDefault();
  const title = todoInput.value.trim();
  if (!title) {
    window.showToast('Please enter a task', 'error');
    return;
  }
  try {
    await window.addTodo(currentUserId, title);
    todoInput.value = '';
    window.showToast('Task added!', 'success');
  } catch (err) {
    window.showToast('Error adding task', 'error');
  }
}

function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => {
    if (btn.dataset.filter === filter) btn.classList.add('active');
    else btn.classList.remove('active');
  });
  refreshUI();
}

function onSearch(e) {
  currentSearch = e.target.value;
  refreshUI();
}

function initDarkMode() {
  const saved = localStorage.getItem('darkMode');
  const isDark = saved === 'true';
  if (isDark) document.body.classList.add('dark-mode');
  if (darkToggle) {
    darkToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
    });
  }
}

async function handleLogout() {
  try {
    await firebase.auth().signOut();
    window.location.href = 'login.html';
  } catch (err) {
    window.showToast('Logout error', 'error');
  }
}

function startRealtimeListener(userId) {
  if (unsubscribeListener) unsubscribeListener();
  if (todoContainer) {
    todoContainer.innerHTML = '<div class="loading-placeholder"><i class="fas fa-spinner fa-pulse"></i> Loading tasks...</div>';
  }
  unsubscribeListener = window.listenTodos(userId, (todos) => {
    todosArray = todos;
    refreshUI();
  });
}

// ========== AUTH STATE HANDLER (NO EXTRA FALLBACK) ==========
firebase.auth().onAuthStateChanged((user) => {
  const path = window.location.pathname;
  
  // If not logged in and trying to access main app -> go to login
  if (!user && (path.includes('index.html') || path === '/' || path === '')) {
    window.location.href = 'login.html';
    return;
  }
  
  // If logged in and trying to access login/signup -> go to index
  if (user && (path.includes('login.html') || path.includes('signup.html'))) {
    window.location.href = 'index.html';
    return;
  }
  
  // If logged in and on index.html -> setup app
  if (user && path.includes('index.html')) {
    currentUserId = user.uid;
    startRealtimeListener(currentUserId);
    if (addForm) addForm.addEventListener('submit', onAddTodo);
    filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));
    if (searchInput) searchInput.addEventListener('input', onSearch);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    initDarkMode();
  }
});