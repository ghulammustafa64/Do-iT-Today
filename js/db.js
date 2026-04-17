// Database helper functions
const db = firebase.database();

// Reference to user's todos
function getUserTodosRef(userId) {
  return db.ref(`users/${userId}/todos`);
}

// Add a new todo
async function addTodo(userId, title) {
  const todosRef = getUserTodosRef(userId);
  const newTodoRef = todosRef.push();
  await newTodoRef.set({
    title: title.trim(),
    completed: false,
    createdAt: firebase.database.ServerValue.TIMESTAMP
  });
  return newTodoRef.key;
}

// Update completed status
async function updateTodoCompleted(userId, todoId, completed) {
  const todoRef = db.ref(`users/${userId}/todos/${todoId}`);
  await todoRef.update({ completed });
}

// Update title
async function updateTodoTitle(userId, todoId, newTitle) {
  const todoRef = db.ref(`users/${userId}/todos/${todoId}`);
  await todoRef.update({ title: newTitle.trim() });
}

// Delete todo
async function deleteTodo(userId, todoId) {
  const todoRef = db.ref(`users/${userId}/todos/${todoId}`);
  await todoRef.remove();
}

// Real-time listener
function listenTodos(userId, callback) {
  const todosRef = getUserTodosRef(userId);
  const listener = todosRef.on('value', (snapshot) => {
    const data = snapshot.val();
    const todos = [];
    if (data) {
      for (const [id, todo] of Object.entries(data)) {
        todos.push({
          id: id,
          title: todo.title,
          completed: todo.completed,
          createdAt: todo.createdAt || Date.now()
        });
      }
    }
    // Sort by newest first
    todos.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    callback(todos);
  });
  // Return unsubscribe function
  return () => todosRef.off('value', listener);
}

// Expose functions globally
window.addTodo = addTodo;
window.updateTodoCompleted = updateTodoCompleted;
window.updateTodoTitle = updateTodoTitle;
window.deleteTodo = deleteTodo;
window.listenTodos = listenTodos;