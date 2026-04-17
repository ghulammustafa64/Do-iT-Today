// UI Helpers: Toast, Render, Inline Edit

// Show toast message
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  let icon = 'fa-info-circle';
  if (type === 'success') icon = 'fa-check-circle';
  if (type === 'error') icon = 'fa-exclamation-circle';
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Render todo list based on filter & search
function renderTodoList(todos, filter = 'all', searchTerm = '', callbacks) {
  const container = document.getElementById('todoListContainer');
  if (!container) return;

  let filtered = [...todos];
  if (filter === 'completed') filtered = filtered.filter(t => t.completed === true);
  else if (filter === 'pending') filtered = filtered.filter(t => t.completed === false);

  if (searchTerm.trim() !== '') {
    const term = searchTerm.trim().toLowerCase();
    filtered = filtered.filter(t => t.title.toLowerCase().includes(term));
  }

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">
      <i class="far fa-smile-wink"></i>
      <p>No tasks found. Add a new one!</p>
    </div>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.forEach(todo => {
    const todoDiv = document.createElement('div');
    todoDiv.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    todoDiv.dataset.id = todo.id;
    const dateStr = todo.createdAt ? new Date(todo.createdAt).toLocaleString() : 'Just now';
    todoDiv.innerHTML = `
      <input type="checkbox" class="todo-check" ${todo.completed ? 'checked' : ''}>
      <div class="todo-content">
        <span class="todo-title">${escapeHtml(todo.title)}</span>
        <span class="todo-date"><i class="far fa-calendar-alt"></i> ${dateStr}</span>
      </div>
      <div class="todo-actions">
        <button class="action-btn edit" title="Edit"><i class="fas fa-edit"></i></button>
        <button class="action-btn delete" title="Delete"><i class="fas fa-trash-alt"></i></button>
      </div>
    `;
    const checkBox = todoDiv.querySelector('.todo-check');
    const editBtn = todoDiv.querySelector('.edit');
    const deleteBtn = todoDiv.querySelector('.delete');

    checkBox.addEventListener('change', (e) => {
      e.stopPropagation();
      callbacks.onToggle(todo.id, checkBox.checked);
    });
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onEdit(todo.id, todo.title, todoDiv);
    });
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onDelete(todo.id);
    });
    fragment.appendChild(todoDiv);
  });
  container.innerHTML = '';
  container.appendChild(fragment);
}

// Helper to escape HTML
function escapeHtml(str) {
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

// Inline edit setup
function setupInlineEdit(todoDiv, currentTitle, onSave) {
  const contentDiv = todoDiv.querySelector('.todo-content');
  const titleSpan = contentDiv.querySelector('.todo-title');
  const originalText = titleSpan.innerText;
  const input = document.createElement('input');
  input.type = 'text';
  input.value = currentTitle;
  input.className = 'edit-input';
  titleSpan.replaceWith(input);
  input.focus();

  const saveEdit = () => {
    const newVal = input.value.trim();
    if (newVal && newVal !== currentTitle) {
      onSave(newVal);
    } else if (!newVal) {
      showToast('Title cannot be empty', 'error');
    }
    input.replaceWith(titleSpan);
    titleSpan.innerText = originalText;
  };

  input.addEventListener('blur', saveEdit);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveEdit();
  });
}

// Expose globally
window.showToast = showToast;
window.renderTodoList = renderTodoList;
window.setupInlineEdit = setupInlineEdit;