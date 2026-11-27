const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');
const priorityInput = document.getElementById('priorityInput');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter');

let tasks = [];
let currentFilter = 'all';

try {
  const saved = localStorage.getItem('dayflow-tasks');
  tasks = saved ? JSON.parse(saved) : [];
  if (!Array.isArray(tasks)) tasks = [];
} catch {
  tasks = [];
}

document.getElementById('todayLabel').textContent =
  new Intl.DateTimeFormat('en', { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date());

function saveTasks() {
  localStorage.setItem('dayflow-tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  const visibleTasks = tasks.filter(task =>
    currentFilter === 'all' ||
    (currentFilter === 'active' && !task.completed) ||
    (currentFilter === 'completed' && task.completed)
  );

  visibleTasks.forEach(task => {
    const item = document.createElement('article');
    item.className = `task-item${task.completed ? ' done' : ''}`;

    const check = document.createElement('button');
    check.className = 'check';
    check.type = 'button';
    check.setAttribute('aria-label', task.completed ? 'Mark task incomplete' : 'Mark task complete');
    const checkMark = document.createElement('span');
    checkMark.textContent = task.completed ? '✓' : '';
    check.appendChild(checkMark);
    check.addEventListener('click', () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    const main = document.createElement('div');
    main.className = 'task-main';
    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.text;
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    const priority = document.createElement('span');
    priority.className = `priority ${task.priority}`;
    priority.textContent = `${task.priority.charAt(0).toUpperCase()}${task.priority.slice(1)} priority`;
    const date = document.createElement('span');
    date.textContent = task.createdAt;
    meta.append(priority, date);
    main.append(title, meta);

    const remove = document.createElement('button');
    remove.className = 'delete-btn';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Delete task');
    remove.addEventListener('click', () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(check, main, remove);
    taskList.appendChild(item);
  });

  const completed = tasks.filter(task => task.completed).length;
  const active = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  document.getElementById('taskCount').textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  document.getElementById('allCount').textContent = tasks.length;
  document.getElementById('activeCount').textContent = active;
  document.getElementById('completedCount').textContent = completed;
  document.getElementById('progressText').textContent = `${percent}%`;
  document.getElementById('progressFill').style.width = `${percent}%`;
  document.getElementById('progressDetail').textContent = `${completed} of ${tasks.length} tasks completed`;
  document.getElementById('remainingText').textContent =
    active ? `${active} ${active === 1 ? 'task' : 'tasks'} left to do` : 'You’re all caught up.';

  emptyState.hidden = visibleTasks.length > 0;
  taskList.hidden = visibleTasks.length === 0;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    priority: priorityInput.value,
    completed: false,
    createdAt: new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date())
  });

  saveTasks();
  input.value = '';
  priorityInput.value = 'normal';
  currentFilter = 'all';
  filterButtons.forEach(button => button.classList.toggle('active', button.dataset.filter === 'all'));
  renderTasks();
  input.focus();
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    renderTasks();
  });
});

document.getElementById('clearCompleted').addEventListener('click', () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
