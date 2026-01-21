// Todo App - Main JavaScript

// State Management
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let lists = JSON.parse(localStorage.getItem('lists')) || [
    { id: 'default', name: 'All Tasks', color: '#6366f1', isDefault: true }
];
let currentListId = 'default';
let currentFilter = 'all';
let editingTaskId = null;

// DOM Elements
const addTaskForm = document.getElementById('addTaskForm');
const taskInput = document.getElementById('taskInput');
const taskDateTime = document.getElementById('taskDateTime');
const tasksContainer = document.getElementById('tasksContainer');
const emptyState = document.getElementById('emptyState');
const listsContainer = document.getElementById('listsContainer');
const currentListTitle = document.getElementById('currentListTitle');
const filterBtns = document.querySelectorAll('.filter-btn');

// Edit Modal Elements
const editModal = document.getElementById('editModal');
const editTaskForm = document.getElementById('editTaskForm');
const editTaskTitle = document.getElementById('editTaskTitle');
const editTaskDateTime = document.getElementById('editTaskDateTime');
const editTaskList = document.getElementById('editTaskList');
const closeEditModal = document.getElementById('closeEditModal');
const cancelEdit = document.getElementById('cancelEdit');

// Add List Modal Elements
const addListModal = document.getElementById('addListModal');
const addListForm = document.getElementById('addListForm');
const listNameInput = document.getElementById('listName');
const colorOptions = document.querySelectorAll('.color-option');
const addListBtn = document.getElementById('addListBtn');
const closeListModal = document.getElementById('closeListModal');
const cancelList = document.getElementById('cancelList');

let selectedColor = '#6366f1';

// Initialize App
function init() {
    renderLists();
    renderTasks();
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    // Add Task Form
    addTaskForm.addEventListener('submit', handleAddTask);
    
    // Filter Buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
    
    // Edit Modal
    closeEditModal.addEventListener('click', closeEditTaskModal);
    cancelEdit.addEventListener('click', closeEditTaskModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditTaskModal();
    });
    editTaskForm.addEventListener('submit', handleEditTask);
    
    // Add List Modal
    addListBtn.addEventListener('click', openAddListModal);
    closeListModal.addEventListener('click', closeAddListModal);
    cancelList.addEventListener('click', closeAddListModal);
    addListModal.addEventListener('click', (e) => {
        if (e.target === addListModal) closeAddListModal();
    });
    addListForm.addEventListener('submit', handleAddList);
    
    // Color Options
    colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            colorOptions.forEach(o => o.classList.remove('selected'));
            option.classList.add('selected');
            selectedColor = option.dataset.color;
        });
    });
}

// Task Functions
function handleAddTask(e) {
    e.preventDefault();
    
    const title = taskInput.value.trim();
    if (!title) return;
    
    const newTask = {
        id: Date.now().toString(),
        title,
        completed: false,
        dateTime: taskDateTime.value || null,
        listId: currentListId === 'default' ? 'default' : currentListId,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
    renderLists();
    
    // Reset form
    taskInput.value = '';
    taskDateTime.value = '';
    taskInput.focus();
}

function toggleTaskComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        renderLists();
    }
}

function deleteTask(taskId) {
    tasks = tasks.filter(t => t.id !== taskId);
    saveTasks();
    renderTasks();
    renderLists();
}

function openEditTaskModal(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    editingTaskId = taskId;
    editTaskTitle.value = task.title;
    editTaskDateTime.value = task.dateTime || '';
    
    // Populate list options
    editTaskList.innerHTML = lists.map(list => `
        <option value="${list.id}" ${task.listId === list.id ? 'selected' : ''}>
            ${list.name}
        </option>
    `).join('');
    
    editModal.classList.add('active');
}

function closeEditTaskModal() {
    editModal.classList.remove('active');
    editingTaskId = null;
}

function handleEditTask(e) {
    e.preventDefault();
    
    const task = tasks.find(t => t.id === editingTaskId);
    if (!task) return;
    
    task.title = editTaskTitle.value.trim();
    task.dateTime = editTaskDateTime.value || null;
    task.listId = editTaskList.value;
    
    saveTasks();
    renderTasks();
    renderLists();
    closeEditTaskModal();
}

// List Functions
function handleAddList(e) {
    e.preventDefault();
    
    const name = listNameInput.value.trim();
    if (!name) return;
    
    const newList = {
        id: Date.now().toString(),
        name,
        color: selectedColor,
        isDefault: false
    };
    
    lists.push(newList);
    saveLists();
    renderLists();
    closeAddListModal();
    
    // Reset form
    listNameInput.value = '';
    colorOptions.forEach(o => o.classList.remove('selected'));
    colorOptions[0].classList.add('selected');
    selectedColor = '#6366f1';
}

function deleteList(listId) {
    const list = lists.find(l => l.id === listId);
    if (!list || list.isDefault) return;
    
    // Move tasks from deleted list to default
    tasks.forEach(task => {
        if (task.listId === listId) {
            task.listId = 'default';
        }
    });
    
    lists = lists.filter(l => l.id !== listId);
    saveLists();
    saveTasks();
    
    if (currentListId === listId) {
        currentListId = 'default';
    }
    
    renderLists();
    renderTasks();
}

function selectList(listId) {
    currentListId = listId;
    const list = lists.find(l => l.id === listId);
    currentListTitle.textContent = list ? list.name : 'All Tasks';
    renderLists();
    renderTasks();
}

function openAddListModal() {
    addListModal.classList.add('active');
    listNameInput.focus();
}

function closeAddListModal() {
    addListModal.classList.remove('active');
}

// Render Functions
function renderTasks() {
    let filteredTasks = tasks;
    
    // Filter by list
    if (currentListId !== 'default') {
        filteredTasks = filteredTasks.filter(t => t.listId === currentListId);
    }
    
    // Filter by status
    if (currentFilter === 'active') {
        filteredTasks = filteredTasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = filteredTasks.filter(t => t.completed);
    }
    
    // Show/hide empty state
    if (filteredTasks.length === 0) {
        emptyState.classList.add('visible');
        tasksContainer.innerHTML = '';
    } else {
        emptyState.classList.remove('visible');
        tasksContainer.innerHTML = filteredTasks.map(task => createTaskHTML(task)).join('');
    }
}

function createTaskHTML(task) {
    const list = lists.find(l => l.id === task.listId);
    const listColor = list ? list.color : '#6366f1';
    const listName = list ? list.name : 'All Tasks';
    
    let dateClass = '';
    let dateText = '';
    
    if (task.dateTime) {
        const dueDate = new Date(task.dateTime);
        const now = new Date();
        const diffHours = (dueDate - now) / (1000 * 60 * 60);
        
        if (!task.completed) {
            if (diffHours < 0) {
                dateClass = 'overdue';
            } else if (diffHours < 24) {
                dateClass = 'due-soon';
            }
        }
        
        dateText = formatDateTime(dueDate);
    }
    
    return `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                 onclick="toggleTaskComplete('${task.id}')"></div>
            <div class="task-content">
                <div class="task-title">${escapeHTML(task.title)}</div>
                <div class="task-meta">
                    ${task.dateTime ? `
                        <span class="task-date ${dateClass}">
                            📅 ${dateText}
                        </span>
                    ` : ''}
                    ${!list?.isDefault ? `
                        <span class="task-list-tag" style="background: ${listColor}">
                            ${escapeHTML(listName)}
                        </span>
                    ` : ''}
                </div>
            </div>
            <div class="task-actions">
                <button class="task-action-btn edit" onclick="openEditTaskModal('${task.id}')" title="Edit">
                    ✏️
                </button>
                <button class="task-action-btn delete" onclick="deleteTask('${task.id}')" title="Delete">
                    🗑️
                </button>
            </div>
        </div>
    `;
}

function renderLists() {
    listsContainer.innerHTML = lists.map(list => {
        const taskCount = list.isDefault 
            ? tasks.length 
            : tasks.filter(t => t.listId === list.id).length;
        
        return `
            <li class="list-item ${currentListId === list.id ? 'active' : ''}" 
                onclick="selectList('${list.id}')">
                <span class="list-color" style="background: ${list.color}"></span>
                <span class="list-name">${escapeHTML(list.name)}</span>
                <span class="list-count">${taskCount}</span>
                ${!list.isDefault ? `
                    <button class="delete-list-btn" 
                            onclick="event.stopPropagation(); deleteList('${list.id}')" 
                            title="Delete list">
                        ×
                    </button>
                ` : ''}
            </li>
        `;
    }).join('');
}

// Utility Functions
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function saveLists() {
    localStorage.setItem('lists', JSON.stringify(lists));
}

function formatDateTime(date) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const isToday = date.toDateString() === now.toDateString();
    const isTomorrow = date.toDateString() === tomorrow.toDateString();
    
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    if (isToday) {
        return `Today at ${timeStr}`;
    } else if (isTomorrow) {
        return `Tomorrow at ${timeStr}`;
    } else {
        const dateStr = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        return `${dateStr} at ${timeStr}`;
    }
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Initialize the app
init();
